import { sql } from "drizzle-orm";
import type { DB } from "./db/client";
import { addDays, todayInYangon } from "./util";

/** Dashboard filter bar selection (query-string driven; empty = no filter). */
export type DashboardFilter = {
  state: number | null;
  gender: string;
  homeCell: number | null;
  township: string;
};

export const EMPTY_DASH_FILTERS: DashboardFilter = {
  state: null,
  gender: "",
  homeCell: null,
  township: "",
};

export type DashboardData = {
  total: number;
  byStatus: Record<string, number>;
  male: number;
  female: number;
  /** Members with no gender recorded (empty string, or a blank/NULL value). */
  unknown: number;
  byState: { id: number; name: string; name_en?: string | null; n: number }[];
  recent: { id: number; name: string; state_name: string; state_name_en?: string | null; has_photo?: number | boolean; updated_at?: number }[];
  scopeAll: boolean;
  stateCount: number;
  /** Active members per admin-defined age group, split by gender. */
  ageGroups: { id: number; name: string; min_age: number; max_age: number; male: number; female: number }[];
  /** Active members with a family group assigned + distinct group count. */
  familyGroup: { members: number; groups: number };
  /** Active members still missing a detail the registry expects. */
  gaps: { members: number; familyGroup: number; homeCell: number; phone: number; dob: number };
  /** Daily activity reports over the last 7 days, by state (State filter applies). */
  reports: {
    days: number;
    totals: { submitted: number; reviewed: number; pending: number };
    byState: {
      id: number; name: string; name_en?: string | null;
      submitted: number; reviewed: number; pending: number;
    }[];
  };
  /** Current selection, echoed back so the filter bar re-renders selected options. */
  filters: DashboardFilter;
  /** Scope-visible states for the State/Region filter. */
  filterRegions: { id: number; name: string; name_en?: string | null }[];
  /** Active home cells for the Home Cell filter (region_id drives the state cascade). */
  homeCells: { id: number; label: string; region_id: number }[];
  /** Active township options for the Township filter (region_id drives the state cascade). */
  townships: { id: number; label: string; region_id: number }[];
};

export async function loadDashboard(
  db: DB,
  scope: { scopeAll: boolean; stateIds: number[] },
  f: DashboardFilter = EMPTY_DASH_FILTERS,
): Promise<DashboardData> {
  // The separator is required: without it the bind parameters run together
  // ("IN (??)"), which is a syntax error for anyone assigned two or more
  // states — a State Manager over several states got a 500 dashboard.
  const idList = () => sql.join(scope.stateIds.map((id) => sql`${id}`), sql`, `);
  // Row-level scope on members (table aliased m everywhere below).
  const scopeM = scope.scopeAll
    ? sql`1=1`
    : scope.stateIds.length > 0
      ? sql`m.region_id IN (${idList()})`
      : sql`1=0`;
  // Selected filters — applied to every aggregate so the whole page moves together.
  const mfc = () => {
    let x = sql`1=1`;
    if (f.state) x = sql`${x} AND m.region_id = ${f.state}`;
    if (f.gender) x = sql`${x} AND m.gender = ${f.gender}`;
    if (f.homeCell) x = sql`${x} AND m.home_cell_id = ${f.homeCell}`;
    if (f.township) x = sql`${x} AND m.township = ${f.township}`;
    return x;
  };

  const statusRowsP = db.all<{ status: string; n: number }>(
    sql`SELECT m.status AS status, COUNT(*) AS n FROM members m
        WHERE ${scopeM} AND ${mfc()} GROUP BY m.status`,
  );
  // Donut buckets: count every record, so the centre total matches the
  // headline total instead of male+female only. Gender has no NOT NULL
  // constraint, so blank, whitespace-only and NULL all land in 'unknown'.
  const genderRowsP = db.all<{ gender: string | null; n: number }>(
    sql`SELECT CASE
          WHEN TRIM(COALESCE(m.gender, '')) IN ('male', 'female') THEN TRIM(m.gender)
          ELSE '__unknown__' END AS gender, COUNT(*) AS n FROM members m
        WHERE ${scopeM} AND ${mfc()} GROUP BY gender`,
  );

  // Regions shown in the bar table: scope + the State filter (so picking one
  // state collapses the table to that row). Filters ride along in the JOIN so
  // a region with no matches still renders as a 0 row.
  let regionCond = scope.scopeAll
    ? sql`1=1`
    : scope.stateIds.length > 0
      ? sql`r.id IN (${idList()})`
      : sql`1=0`;
  if (f.state) regionCond = sql`${regionCond} AND r.id = ${f.state}`;
  const byStateP = db.all<{ id: number; name: string; n: number }>(sql`
    SELECT r.id, r.name, r.name_en AS name_en, COUNT(m.id) AS n FROM regions r
    LEFT JOIN members m ON m.region_id = r.id AND ${mfc()}
    WHERE ${regionCond} GROUP BY r.id ORDER BY r.id`);

  // Daily reports for the widget: last 7 days, honouring the State filter (the
  // member-only filters — gender/home cell/township — do not apply to reports).
  const reportToday = todayInYangon();
  const reportWeekStart = addDays(reportToday, -6);
  const reportRowsP = db.all<{
    id: number; name: string; name_en: string | null; submitted: number; reviewed: number;
  }>(sql`
    SELECT r.id, r.name, r.name_en AS name_en,
      COUNT(ar.id) AS submitted,
      COALESCE(SUM(CASE WHEN ar.status = 'reviewed' THEN 1 ELSE 0 END), 0) AS reviewed
    FROM regions r
    LEFT JOIN activity_reports ar
      ON ar.region_id = r.id
      AND ar.report_date >= ${reportWeekStart} AND ar.report_date <= ${reportToday}
    WHERE ${regionCond}
    GROUP BY r.id
    HAVING COUNT(ar.id) > 0
    ORDER BY submitted DESC, r.name`);

  const recentP = db.all<{ id: number; name: string; state_name: string }>(sql`
    SELECT m.id,
      COALESCE(NULLIF(m.name_myanmar, ''), NULLIF(m.name_english, ''), '—') AS name,
      (m.photo IS NOT NULL) AS has_photo, m.updated_at,
      r.name AS state_name, r.name_en AS state_name_en
    FROM members m JOIN regions r ON r.id = m.region_id
    WHERE ${scopeM} AND ${mfc()} ORDER BY m.id DESC LIMIT 5`);

  // Active members per admin-defined age group. Age is derived from DOB at query
  // time so changing a range on the Options page re-buckets instantly.
  const ageGroupRowsP = db.all<{
    id: number; name: string; min_age: number; max_age: number; male: number | null; female: number | null;
  }>(sql`
    SELECT ag.id, ag.name, ag.min_age, ag.max_age,
      COALESCE(SUM(CASE WHEN m.gender = 'male' THEN 1 ELSE 0 END), 0) AS male,
      COALESCE(SUM(CASE WHEN m.gender = 'female' THEN 1 ELSE 0 END), 0) AS female
    FROM age_groups ag
    LEFT JOIN members m
      ON m.status = 'active'
      AND m.gender IN ('male', 'female')
      AND m.date_of_birth IS NOT NULL AND m.date_of_birth <> ''
      AND CAST((julianday('now') - julianday(m.date_of_birth)) / 365.25 AS INTEGER)
        BETWEEN ag.min_age AND ag.max_age
      AND ${scopeM} AND ${mfc()}
    GROUP BY ag.id
    ORDER BY ag.sort_order, ag.min_age`);

  const familyGroupRowP = db.all<{ members: number; groups: number }>(sql`
    SELECT COUNT(*) AS members, COUNT(DISTINCT m.family_group_id) AS groups
    FROM members m
    WHERE ${scopeM} AND ${mfc()} AND m.status = 'active' AND m.family_group_id IS NOT NULL`);

  // Data-entry hygiene: how many active members are missing each detail.
  const gapRowP = db.all<{
    members: number | null; familyGroup: number | null; homeCell: number | null; phone: number | null; dob: number | null;
  }>(sql`
    SELECT
      SUM(CASE WHEN m.family_group_id IS NULL THEN 1 ELSE 0 END) AS familyGroup,
      SUM(CASE WHEN m.home_cell_id IS NULL THEN 1 ELSE 0 END) AS homeCell,
      SUM(CASE WHEN m.phone IS NULL OR m.phone = '' THEN 1 ELSE 0 END) AS phone,
      SUM(CASE WHEN m.date_of_birth IS NULL OR m.date_of_birth = '' THEN 1 ELSE 0 END) AS dob,
      SUM(CASE WHEN m.family_group_id IS NULL OR m.home_cell_id IS NULL
        OR m.phone IS NULL OR m.phone = ''
        OR m.date_of_birth IS NULL OR m.date_of_birth = '' THEN 1 ELSE 0 END) AS members
    FROM members m
    WHERE ${scopeM} AND ${mfc()} AND m.status = 'active'`);

  // Filter bar options: regions/home cells stay scope-wide and townships stay
  // distinct-once so the dropdowns never collapse while the user is picking.
  const scopeR = scope.scopeAll
    ? sql`1=1`
    : scope.stateIds.length > 0
      ? sql`id IN (${idList()})`
      : sql`1=0`;
  const filterRegionsP = db.all<{ id: number; name: string; name_en: string | null }>(
    sql`SELECT id, name, name_en FROM regions WHERE ${scopeR} ORDER BY id`,
  );
  // The Home Cell and Township pickers follow the same row scope as the page:
  // a state manager must not read the names of structures in other states.
  // Region 0 options are shared with every state and stay visible.
  const optionScope = scope.scopeAll
    ? sql`1=1`
    : scope.stateIds.length > 0
      ? sql`(region_id = 0 OR region_id IN (${idList()}))`
      : sql`region_id = 0`;
  const homeCellRowsP = db.all<{ id: number; label: string; region_id: number }>(sql`
    SELECT id, label, region_id FROM lookup_options
    WHERE type = 'home_cell' AND active = 1 AND ${optionScope}
    ORDER BY sort_order, label`);
  const townshipRowsP = db.all<{ id: number; label: string; region_id: number }>(sql`
    SELECT id, label, region_id FROM lookup_options
    WHERE type = 'township' AND active = 1 AND ${optionScope}
    ORDER BY sort_order, label`);

  // Independent reads: issued together in one wait instead of eleven (~200ms
  // each in production, so the dashboard used to take about two seconds).
  const [
    statusRows, genderRows, byState, reportRows, recent, ageGroupRows,
    familyGroupRow, gapRow, filterRegions, homeCellRows, townshipRows,
  ] = await Promise.all([
    statusRowsP, genderRowsP, byStateP, reportRowsP, recentP, ageGroupRowsP,
    familyGroupRowP, gapRowP, filterRegionsP, homeCellRowsP, townshipRowsP,
  ]);

  const byStatus: Record<string, number> = {};
  let total = 0;
  for (const row of statusRows) {
    byStatus[row.status] = row.n;
    total += row.n;
  }
  let male = 0;
  let female = 0;
  let unknown = 0;
  for (const row of genderRows) {
    if (row.gender === "male") male = row.n;
    else if (row.gender === "female") female = row.n;
    else if (row.gender === "__unknown__") unknown = row.n;
  }
  let reportsSubmitted = 0;
  let reportsReviewed = 0;
  for (const row of reportRows) {
    reportsSubmitted += Number(row.submitted);
    reportsReviewed += Number(row.reviewed);
  }

  return {
    total, byStatus, male, female, unknown,
    byState: byState as any, recent: recent as any,
    scopeAll: scope.scopeAll, stateCount: scope.stateIds.length,
    ageGroups: ageGroupRows.map((g) => ({
      id: g.id, name: g.name, min_age: Number(g.min_age), max_age: Number(g.max_age),
      male: Number(g.male ?? 0), female: Number(g.female ?? 0),
    })),
    familyGroup: {
      members: Number(familyGroupRow[0]?.members ?? 0),
      groups: Number(familyGroupRow[0]?.groups ?? 0),
    },
    gaps: {
      members: Number(gapRow[0]?.members ?? 0),
      familyGroup: Number(gapRow[0]?.familyGroup ?? 0),
      homeCell: Number(gapRow[0]?.homeCell ?? 0),
      phone: Number(gapRow[0]?.phone ?? 0),
      dob: Number(gapRow[0]?.dob ?? 0),
    },
    reports: {
      days: 7,
      totals: {
        submitted: reportsSubmitted,
        reviewed: reportsReviewed,
        pending: reportsSubmitted - reportsReviewed,
      },
      byState: reportRows.map((row) => {
        const submitted = Number(row.submitted);
        const reviewed = Number(row.reviewed);
        return {
          id: row.id, name: row.name, name_en: row.name_en,
          submitted, reviewed, pending: submitted - reviewed,
        };
      }),
    },
    filters: f,
    filterRegions: filterRegions as any,
    homeCells: homeCellRows as any,
    townships: townshipRows as any,
  };
}
