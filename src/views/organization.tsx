import { Layout, type Flash } from "./layout";
import type { SessionUser } from "../session";
import { countLabel, getDict, pluralLabel, type Lang } from "../i18n";
import { positionDefLabel, defsForScope, defsForChurch, leadDef, type PositionDefRow } from "../position-catalog";
import { clusterName, regionalChurchName, type RegionalChurchRow, type SupervisionClusterRow } from "../org-units";
import { departmentName } from "../departments";

export type OrgCell = {
  id: number;
  label: string;
  code: string | null;
  region_id: number;
  township_id: number | null;
  regional_church_id: number | null;
  state_name: string;
  state_name_en: string | null;
  township: string | null;
  supervision_cluster_id: number | null;
  member_count: number;
};

/** A Family Group with its Home Cell and the counts the tab lists. */
export type OrgFamilyGroup = {
  id: number;
  label: string;
  code: string | null;
  region_id: number;
  state_name: string;
  state_name_en: string | null;
  township: string | null;
  home_cell: string | null;
  member_count: number;
  household_count: number;
};

/** A Family Group listed inside the open Home Cell panel. */
export type OrgCellFamilyGroup = { id: number; label: string; code: string | null; member_count: number };

export type OrgDepartment = {
  id: number;
  name: string;
  name_en: string | null;
  sort_order: number;
  member_count: number;
  regional_church_id?: number | null;
  church_name?: string | null;
  church_name_en?: string | null;
  church_ids?: string | null;
};

export type OrgRegion = { id: number; name: string; nameEn: string | null };

export type OrgLeader = {
  position: string;
  scope_type: string;
  scope_id: number | null;
  department_id: number | null;
  regional_church_id: number | null;
  region_id: number | null;
  priority: number;
  supervision_cluster_id: number | null;
  member_id: number | null;
  member_name: string | null;
  has_photo: number | boolean;
  /** Ready-made avatar URL: member photo, or the pastor directory photo. */
  photo_url?: string | null;
  updated_at: number;
};

type Common = { user: SessionUser; perms: Set<string>; flash?: Flash; lang?: Lang };

/** Coverage rows for the All tab: churches that have Home Cells come first,
 * weakest coverage at the top so gaps appear before the healthy churches.
 * Churches without a single Home Cell have no percentage to compare, so they are
 * counted instead of listed as a column of 0/0 bars. */
export function splitCoverageRows<T extends { pct: number; total: number; name: string }>(
  rows: T[],
): { ranked: T[]; withoutCells: number } {
  const ranked = rows
    .filter((row) => row.total > 0)
    .sort((a, b) => a.pct - b.pct || b.total - a.total || a.name.localeCompare(b.name));
  return { ranked, withoutCells: rows.filter((row) => row.total === 0).length };
}

type TownshipGroup = { id: number | null; name: string; cells: OrgCell[] };
type SupervisionGroup = {
  kind: "cluster" | "township"; id: number | null; name: string; cells: OrgCell[];
  cluster: SupervisionClusterRow | null;
};
type StateGroup = { id: number; name: string; cells: OrgCell[]; townships: TownshipGroup[]; groups: SupervisionGroup[] };

/** Group cells by township; cells without a township keep their own unnamed
 * cluster so supervisors and their cells stay together inside a regional church. */
function groupByTownship(cells: OrgCell[], fallbackName: string): TownshipGroup[] {
  const groups = new Map<string, TownshipGroup>();
  for (const cell of cells) {
    const key = String(cell.township_id ?? "none");
    let group = groups.get(key);
    if (!group) {
      group = { id: cell.township_id, name: cell.township || fallbackName, cells: [] };
      groups.set(key, group);
    }
    group.cells.push(cell);
  }
  return [...groups.values()];
}

function groupCells(cells: OrgCell[], clusters: SupervisionClusterRow[], lang: Lang): StateGroup[] {
  const states = new Map<number, StateGroup>();
  for (const cell of cells) {
    let state = states.get(cell.region_id);
    if (!state) {
      state = {
        id: cell.region_id,
        name: lang !== "mm" && cell.state_name_en ? cell.state_name_en : cell.state_name,
        cells: [],
        townships: [],
        groups: [],
      };
      states.set(cell.region_id, state);
    }
    state.cells.push(cell);
  }
  for (const state of states.values()) {
    const towns = new Map<string, TownshipGroup>();
    for (const cell of state.cells) {
      const key = String(cell.township_id ?? `none:${cell.township ?? "-"}`);
      let group = towns.get(key);
      if (!group) {
        group = { id: cell.township_id, name: cell.township || "—", cells: [] };
        towns.set(key, group);
      }
      group.cells.push(cell);
    }
    state.townships = [...towns.values()];
    state.groups = supervisionGroups(state.cells, clusters, lang);
  }
  return [...states.values()];
}

/** Supervision clusters (or townships without one) for any cell list. */
function supervisionGroups(cells: OrgCell[], clusters: SupervisionClusterRow[], lang: Lang): SupervisionGroup[] {
  const clusterById = new Map(clusters.map((c) => [c.id, c]));
  const groups = new Map<string, SupervisionGroup>();
  for (const cell of cells) {
    const cluster = cell.supervision_cluster_id
      ? clusterById.get(cell.supervision_cluster_id) ?? null
      : null;
    const key = cluster
      ? `cluster:${cluster.id}`
      : `township:${cell.township_id ?? "none"}:${cell.township ?? "-"}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        kind: cluster ? "cluster" : "township",
        id: cluster ? cluster.id : cell.township_id,
        name: cluster ? clusterName(cluster, lang) : cell.township || "—",
        cells: [], cluster,
      };
      groups.set(key, group);
    }
    group.cells.push(cell);
  }
  // Cluster order comes from the cluster records, not from the order cells
  // happen to arrive in: a cell query sorted by Home Cell name used to make
  // the cards read 1, 3, 2. Townships without a cluster stay last by name.
  return [...groups.values()].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "cluster" ? -1 : 1;
    if (a.cluster && b.cluster && a.cluster.sortOrder !== b.cluster.sortOrder) {
      return a.cluster.sortOrder - b.cluster.sortOrder;
    }
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  });
}

function initialOf(name: string | null | undefined): string {
  return Array.from((name ?? "").trim())[0] ?? "?";
}

function LeaderAvatar(props: { leader: OrgLeader | null; size: "lg" | "md" | "sm" }) {
  const { leader, size } = props;
  if (!leader) return <span class={`org-avatar ${size} vacant`} aria-hidden="true">?</span>;
  // The query supplies photo_url so pastors (no member row) get their own photo.
  const src = leader.photo_url
    ?? (leader.has_photo && leader.member_id
      ? `/members/${leader.member_id}/photo?v=${leader.updated_at}`
      : null);
  return (
    <span class={`org-avatar ${size}`} aria-hidden="true" data-initial={initialOf(leader.member_name)}>
      {src
        ? <img src={src} alt="" loading="lazy" decoding="async" />
        : initialOf(leader.member_name)}
    </span>
  );
}

function LeaderLink(props: { leader: OrgLeader | null; empty: string; photoPreview?: boolean; link?: boolean }) {
  const { leader, empty, photoPreview, link = true } = props;
  if (!leader) return <span class="muted">{empty}</span>;
  const previewUrl = photoPreview && leader.has_photo && leader.member_id
    ? `/members/${leader.member_id}/photo?v=${leader.updated_at}`
    : undefined;
  // A pastor from the separate directory has no member record to open.
  if (!leader.member_id) return <span>{leader.member_name || "—"}</span>;
  // Inside a clickable chart card a nested link is invalid HTML: the card wins.
  if (!link) return <span>{leader.member_name || "—"}</span>;
  return (
    <a href={`/members/${leader.member_id}`} data-photo-preview={previewUrl}>
      {leader.member_name || "—"}
    </a>
  );
}

function leaderFor(
  leaders: OrgLeader[], scopeType: string, position: string,
  opts: { scopeId?: number | null; departmentId?: number | null; regionalChurchId?: number | null; regionId?: number | null; supervisionClusterId?: number | null } = {},
): OrgLeader | null {
  return leadersFor(leaders, scopeType, position, opts)[0] ?? null;
}

function leadersFor(
  leaders: OrgLeader[], scopeType: string, position: string,
  opts: { scopeId?: number | null; departmentId?: number | null; regionalChurchId?: number | null; regionId?: number | null; supervisionClusterId?: number | null } = {},
): OrgLeader[] {
  return leaders
    .filter((l) =>
      l.scope_type === scopeType && l.position === position &&
      (opts.scopeId === undefined || l.scope_id === opts.scopeId) &&
      (opts.departmentId === undefined || l.department_id === opts.departmentId) &&
      (opts.regionalChurchId === undefined || l.regional_church_id === opts.regionalChurchId) &&
      (opts.regionId === undefined || l.region_id === opts.regionId) &&
      (opts.supervisionClusterId === undefined || l.supervision_cluster_id === opts.supervisionClusterId)
    )
    .sort((a, b) => a.priority - b.priority || (a.member_name ?? "").localeCompare(b.member_name ?? ""));
}

/**
 * Role rows for a scope, lead position first. The lead is the first position that
 * is not nested under another one, so a newly added sub-role can never take the
 * top slot just because it sorts early.
 */
function positionRows(defs: PositionDefRow[], scope: Parameters<typeof defsForScope>[1], lang: Lang) {
  const rows = defsForScope(defs, scope);
  const lead = leadDef(rows);
  return { lead, rest: rows.filter((r) => r !== lead), all: rows };
}

/**
 * Groups a scope's ordered roles into a parent → children forest. A role with no
 * parent hangs under the lead role, so lead-plus-team stays intact and only an
 * explicit "Reports to" moves a role deeper.
 */
function nestRoles(rows: PositionDefRow[], lead: PositionDefRow | null) {
  const byCode = new Map(rows.map((d) => [d.code, d]));
  const leadCode = lead && byCode.has(lead.code) ? lead.code : null;
  const kids = new Map<string, PositionDefRow[]>();
  const roots: PositionDefRow[] = [];
  for (const def of rows) {
    const parent = def.code === leadCode
      ? null
      : def.parentCode && def.parentCode !== def.code && byCode.has(def.parentCode)
        ? def.parentCode
        : leadCode;
    if (parent) {
      const list = kids.get(parent) ?? [];
      list.push(def);
      kids.set(parent, list);
    } else {
      roots.push(def);
    }
  }
  return { roots, kids };
}

export function OrganizationPage(props: Common & {
  tab: "all" | "church" | "main" | "home-cells" | "regional" | "family-groups";
  cells: OrgCell[];
  familyGroups: OrgFamilyGroup[];
  /** Home Cell whose structure panel is open below the chart (query ?cell=). */
  selectedCellId?: number | null;
  /** Gap filter for the Home Cell tab (query ?gap=). */
  gap?: "leader" | "vacancy" | "members" | null;
  /** Search text for the Family Groups tab (query ?fg=). */
  fg?: string;
  /** Family Groups hanging off that Home Cell. */
  cellFamilyGroups?: OrgCellFamilyGroup[];
  departments: OrgDepartment[];
  leaders: OrgLeader[];
  regionalChurches: RegionalChurchRow[];
  regions: OrgRegion[];
  clusters: SupervisionClusterRow[];
  positionDefs: PositionDefRow[];
  canManageDepartments: boolean;
  canManageStructure: boolean;
  canManageClusters: boolean;
  canManagePositions: boolean;
  unassignedMembers: number;
  /** Church selected for the Church Leadership panel (query ?church=). */
  selectedChurchId?: number | null;
  /** State/Region filter for the Regional Churches tab (query ?region=). */
  region?: number | null;
}) {
  const {
    user, perms, flash, lang, tab, cells, familyGroups, departments, leaders,
    selectedCellId, gap, fg, cellFamilyGroups = [],
    regionalChurches, regions, clusters, positionDefs, canManageDepartments, canManageStructure,
    canManageClusters, canManagePositions, unassignedMembers, selectedChurchId, region,
  } = props;
  const L = lang ?? "en";
  const t = getDict(L);
  const mainChurches = regionalChurches.filter((c) => c.isMain === 1);
  const allRegional = regionalChurches.filter((c) => c.isMain !== 1);
  const regionalOnly = region == null ? allRegional : allRegional.filter((c) => c.regionId === region);
  const regionalStateOptions = (() => {
    const seen = new Map<number, string>();
    for (const church of allRegional) {
      if (!seen.has(church.regionId)) {
        seen.set(church.regionId, L !== "mm" && church.stateNameEn ? church.stateNameEn : church.stateName);
      }
    }
    return [...seen.entries()].map(([id, name]) => ({ id, name }));
  })();
  const selectedChurch = regionalOnly.find((c) => c.id === selectedChurchId)
    ?? regionalOnly[0] ?? null;
  const churchScoped = tab === "church" && selectedChurch != null;
  const scopedCells = churchScoped
    ? cells.filter((c) => c.regional_church_id === selectedChurch.id)
    : cells;
  const departmentsForChurch = (churchId: number) => departments.filter((d) => d.regional_church_id != null
    ? d.regional_church_id === churchId
    : (d.church_ids ?? "").split(",").includes(String(churchId)));
  const scopedDepartments = churchScoped && selectedChurch
    ? departmentsForChurch(selectedChurch.id)
    : departments;
  const states = groupCells(scopedCells, clusters, L);
  // The Family Groups tab doubles as the reporting view, so it can be searched by
  // name, code, Home Cell or township before the state grouping runs.
  const fgQuery = (fg ?? "").trim();
  const fgNeedle = fgQuery.toLowerCase();
  const visibleFamilyGroups = fgNeedle
    ? familyGroups.filter((group) => [group.label, group.code, group.home_cell, group.township]
      .some((value) => (value ?? "").toLowerCase().includes(fgNeedle)))
    : familyGroups;
  /** Family Groups grouped under their state, like the home-cell list. */
  const familyGroupStates = (() => {
    const byState = new Map<number, { id: number; name: string; groups: OrgFamilyGroup[] }>();
    for (const group of visibleFamilyGroups) {
      let state = byState.get(group.region_id);
      if (!state) {
        state = {
          id: group.region_id,
          name: L !== "mm" && group.state_name_en ? group.state_name_en : group.state_name,
          groups: [],
        };
        byState.set(group.region_id, state);
      }
      state.groups.push(group);
    }
    return [...byState.values()];
  })();
  const orderedChurches = regionalOnly;
  const regionalStates = (() => {
    const groups = new Map<number, { id: number; name: string; churches: RegionalChurchRow[] }>();
    for (const church of regionalOnly) {
      let group = groups.get(church.regionId);
      if (!group) {
        group = {
          id: church.regionId,
          name: L !== "mm" && church.stateNameEn ? church.stateNameEn : church.stateName,
          churches: [],
        };
        groups.set(church.regionId, group);
      }
      group.churches.push(church);
    }
    return [...groups.values()];
  })();
  // Regional oversight is region-wide: every church in the region, including
  // the Main Church, sits under the same Regional Pastor team. Churches are
  // listed once per region, not once per pastor.
  const regionGroups = (region == null ? regions : regions.filter((r) => r.id === region))
    .map((r) => ({
      id: r.id,
      name: L !== "mm" && r.nameEn ? r.nameEn : r.name,
      churches: regionalChurches.filter((c) => c.regionId === r.id),
      hasTeam: leaders.some((l) => l.scope_type === "region" && l.region_id === r.id),
    }))
    .filter((r) => r.churches.length > 0 || r.hasTeam);
  // The four summary tiles describe the tab in front of the user, not the whole
  // registry: Main Church counts only that church, Church Structure counts the
  // selected church, and a filtered Regions view counts that region.
  const statsCells = tab === "main"
    ? cells.filter((c) => mainChurches.some((church) => church.id === c.regional_church_id))
    : tab === "church"
      ? scopedCells
      : tab === "regional" && region != null
        ? cells.filter((c) => c.region_id === region)
        : cells;
  const members = statsCells.reduce((sum, c) => sum + c.member_count, 0);
  const leadCode = positionRows(positionDefs, "home_cell", L).lead?.code ?? "";
  const withLeader = leadCode
    ? statsCells.filter((c) => leaderFor(leaders, "home_cell", leadCode, { scopeId: c.id })).length
    : 0;

  const canEdit = perms.has("members.update");
  const canManageOptions = perms.has("options.manage");
  // Home Cell / Family Group management is reachable with the structure grant
  // alone; those pages then hide Add/Edit/Delete the caller may not use.
  const canViewStructures = canManageStructure || perms.has("structures.view");
  const cellHref = (id: number) => `/members?home_cell=${id}`;

  // Only the Church tab narrows roles to the selected church. The other tabs
  // draw every church, so filtering by one church would hide roles filed under
  // another one and show that church's roles on every cell.
  const churchDefs = churchScoped && selectedChurch
    ? defsForChurch(positionDefs, selectedChurch.id)
    : positionDefs;
  const churchRows = positionRows(churchDefs, "church", L);
  const selectedChurchCellCount = selectedChurch
    ? cells.filter((c) => c.regional_church_id === selectedChurch.id).length
    : 0;
  const selectedChurchFilled = selectedChurch
    ? churchRows.all.filter((p) =>
      leaderFor(leaders, "church", p.code, { regionalChurchId: selectedChurch.id })).length
    : 0;
  const cellRows = positionRows(churchDefs, "home_cell", L);
  /** The Home Cell named in ?cell=, if it is inside this user's scope. */
  const selectedCell = selectedCellId != null
    ? cells.find((c) => c.id === selectedCellId) ?? null
    : null;
  // The Parent Code tree is the same for every Home Cell, so it is built once and
  // drawn inside whichever cluster card holds the chosen cell. Picking another
  // cell therefore swaps the structure in place: the open card stays open and the
  // previous cell's structure is replaced rather than left behind or closed.
  const cellPanelForest = nestRoles(cellRows.all, cellRows.lead);
  /** Roles filled in one Home Cell; the cluster card sums these. */
  const cellFilled = (cell: OrgCell) =>
    cellRows.all.filter((def) => homeRole(cell.id, def.code)).length;
  const cellStructure = (cell: OrgCell) => {
    const forest = cellPanelForest;
    const filled = cellFilled(cell);
    const groups = cell.id === selectedCellId ? cellFamilyGroups : [];
    const cluster = cell.supervision_cluster_id
      ? clusters.find((c) => c.id === cell.supervision_cluster_id) ?? null
      : null;
    const church = cell.regional_church_id
      ? regionalChurches.find((c) => c.id === cell.regional_church_id) ?? null
      : null;
    const path = [
      L !== "mm" && cell.state_name_en ? cell.state_name_en : cell.state_name,
      cell.township,
      cluster ? clusterName(cluster, L) : null,
      church ? regionalChurchName(church, L) : null,
    ].filter(Boolean).join(" · ");
    const branch = (def: PositionDefRow) => {
      const children = forest.kids.get(def.code) ?? [];
      const holder = homeRole(cell.id, def.code);
      const isLead = def.code === cellRows.lead?.code;
      const roleLabel = positionDefLabel(def, L);
      const roleBody = (
        <>
          <span class="org-role-label">{roleLabel}</span>
          <LeaderLink
            leader={holder}
            empty={isLead ? t("org.noLeader") : t("org.vacant")}
            photoPreview
          />
        </>
      );
      // A vacant role is the place to act: it opens this cell's assign dialog,
      // so staffing a Home Cell never leaves the structure card.
      const assignTitle = `${t("org.assignLeader")} · ${roleLabel}`;
      return (
        <li class={`org-tree-node${holder ? "" : " is-vacant"}${isLead ? " is-lead" : ""}`}>
          {!holder && canEdit ? (
            <a class="org-tree-role org-tree-action js-edit-modal"
              href={`/organization/cell-assign?cell=${cell.id}&position=${def.code}`}
              data-modal-title={assignTitle} data-modal-size="md"
              aria-label={assignTitle}>{roleBody}</a>
          ) : (
            <span class="org-tree-role">{roleBody}</span>
          )}
          {children.length > 0 && (
            <ul class="org-tree-kids">
              {children.map((child) => branch(child))}
            </ul>
          )}
        </li>
      );
    };
    return (
      <section class="org-cell-panel" id="home-cell-panel"
        aria-label={`${t("org.cellPanelKicker")}: ${cell.label}`}>
        <div class="org-cell-panel-head">
          <div class="org-cell-panel-title">
            <span class="org-supervision-title">{t("org.cellPanelKicker")}</span>
            <h3>
              {cell.label}
              {cell.code && <span class="org-code">{cell.code}</span>}
            </h3>
            {path && <p class="org-cell-panel-path">{path}</p>}
          </div>
          <a class="org-cell-panel-close" href={cellsQuery()}>
            <span aria-hidden="true">✕</span>{t("org.cellPanelClose")}
          </a>
        </div>

        <div class="org-cell-panel-facts">
          <span class="org-cell-fact"><b>{cell.member_count}</b> {pluralLabel(t, "org.membersShort", cell.member_count)}</span>
          <span class="org-cell-fact"><b>{groups.length}</b> {pluralLabel(t, "org.fgCount", groups.length)}</span>
          <span class="org-cell-fact">
            <b>{filled}</b> / {cellRows.all.length} {t("dept.rolesFilled")}
          </span>
          <a class="org-cell-panel-members" href={cellHref(cell.id)}>
            {t("org.cellPanelMembers")} <span aria-hidden="true">→</span>
          </a>
        </div>

        <div class="org-cell-panel-body">
          <div class="org-cell-panel-roles-wrap">
            <h4>{t("org.cellPanelRoles")}</h4>
            {cellRows.all.length === 0 ? (
              <p class="muted small">{t("org.noPositions")}</p>
            ) : (
              <ul class="org-tree">
                {forest.roots.map((def) => branch(def))}
              </ul>
            )}
          </div>
          <aside class="org-cell-panel-side">
            <h4>{t("org.fgTab")}</h4>
            {groups.length === 0 ? (
              <p class="muted small">{t("org.fgEmpty")}</p>
            ) : (
              <ul class="org-family-list">
                {groups.map((group) => (
                  <li>
                    <a class="org-family-name" href={`/members?family_group=${group.id}&status=active`}>
                      {group.label}
                      {group.code && <span class="org-code">{group.code}</span>}
                    </a>
                    <a class="org-cell-count" href={`/members?family_group=${group.id}&status=active`}>
                      {countLabel(t, "org.membersShort", group.member_count)}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>
    );
  };
  const regionalRows = positionRows(positionDefs, "region", L);

  // All-tab totals. Vacancies are calculated from the same position catalog the
  // detail tabs use, so an overview can never disagree with the page it links to.
  const allVacantChurchRoles = regionalChurches.reduce((sum, church) => {
    const rows = positionRows(defsForChurch(positionDefs, church.id), "church", L);
    return sum + rows.all.filter((def) =>
      !leaderFor(leaders, "church", def.code, { regionalChurchId: church.id })).length;
  }, 0);
  const allVacantRegionRoles = regionGroups.reduce((sum, r) => sum
    + regionalRows.all.filter((def) => !leaderFor(leaders, "region", def.code, { regionId: r.id })).length, 0);
  const allVacantCellLeaders = cells.length - withLeader;
  const allVacancyTotal = allVacantChurchRoles + allVacantRegionRoles + allVacantCellLeaders;
  const allCoverage = cells.length ? Math.round((withLeader / cells.length) * 100) : 0;
  const mainChurch = mainChurches[0] ?? null;
  const mainChurchDefs = mainChurch ? defsForChurch(positionDefs, mainChurch.id) : positionDefs;
  const mainChurchRows = positionRows(mainChurchDefs, "church", L);
  const mainChurchLead = mainChurch && mainChurchRows.lead
    ? leaderFor(leaders, "church", mainChurchRows.lead.code, { regionalChurchId: mainChurch.id })
    : null;
  const mainChurchCells = mainChurch
    ? cells.filter((c) => c.regional_church_id === mainChurch.id)
    : [];
  const mainChurchMembers = mainChurchCells.reduce((sum, c) => sum + c.member_count, 0);
  const mainRegion = mainChurch ? regions.find((r) => r.id === mainChurch.regionId) ?? null : null;

  const deptRows = positionRows(positionDefs, "department", L);

  const departmentRole = (departmentId: number, position: string) =>
    leaderFor(leaders, "department", position, { departmentId });

  const renderDepartments = (depts: OrgDepartment[], churchScope: boolean, open = false) => (
          <section class="org-departments">
            <div class="org-section-head org-section-head--stack">
              <div>
                <h2>{t("org.departments")}</h2>
                <p class="muted small">{t("org.departmentsHint")}</p>
              </div>
              {canManageDepartments && (
                <a class="btn secondary sm" href="/organization/departments">{t("org.manageDepartments")}</a>
              )}
            </div>

            {depts.length === 0 ? (
              <div class="card org-empty org-empty-small">
                <p class="muted">
                  {churchScope ? t("org.noChurchDepartments") : t("org.noDepartments")}
                </p>
                {canManageDepartments && (
                  <a class="btn secondary sm" href="/organization/departments">{t("org.addDepartment")}</a>
                )}
              </div>
            ) : (
              <details class="org-collapse" open={open}>
                <summary class="org-collapse-summary">
                  <span>{countLabel(t, "org.departmentsShort", depts.length)} <span class="org-collapse-hint">· {t("org.viewDetails")}</span></span>
                  <span class="chev" aria-hidden="true">▾</span>
                </summary>
                <div class="org-collapse-body">
              <div class="org-grid org-dept-grid">
                {depts.map((d) => {
                  const head = departmentRole(d.id, deptRows.lead?.code ?? "department_head");
                  // Department roles nest exactly like church roles.
                  const deptForest = nestRoles(deptRows.all, deptRows.lead);
                  const deptLeaves = [
                    ...deptForest.roots.filter((r) => r.code !== deptRows.lead?.code),
                    ...(deptForest.kids.get(deptRows.lead?.code ?? "") ?? []),
                  ];
                  const deptRoleBranch = (def: PositionDefRow) => {
                    const leader = departmentRole(d.id, def.code);
                    const children = deptForest.kids.get(def.code) ?? [];
                    return (
                      <div class="org-role-branch">
                        <div class={`org-mini${leader ? "" : " org-vacant"}`}>
                          <LeaderAvatar leader={leader} size="sm" />
                          <div>
                            <span class="org-mini-role">{positionDefLabel(def, L)}</span>
                            <LeaderLink leader={leader} empty={t("org.vacant")} />
                          </div>
                        </div>
                        {children.length > 0 && (
                          <div class="org-role-kids">
                            {children.map((child) => deptRoleBranch(child))}
                          </div>
                        )}
                      </div>
                    );
                  };
                  return (
                    <article class="card org-dept-card">
                      <div class="org-dept-head">
                        <LeaderAvatar leader={head} size="md" />
                        <div class="org-dept-title">
                          <h3><a href={`/organization/departments/${d.id}`}>{departmentName(d, L)}</a></h3>
                          <span class="muted small">
                            {countLabel(t, "org.membersShort", d.member_count)}
                          </span>
                        </div>
                      </div>
                      <div class="org-dept-lead">
                        <span class="org-node-role">
                          {deptRows.lead ? positionDefLabel(deptRows.lead, L) : t("org.departmentHead")}
                        </span>
                        <LeaderLink leader={head} empty={t("org.vacant")} />
                      </div>
                      <div class="org-mini-list">
                        {deptLeaves.map((def) => deptRoleBranch(def))}
                      </div>
                      <div class="org-card-actions">
                        <a class="org-card-link" href={`/organization/departments/${d.id}`}>
                          {t("org.viewDepartment")} <span aria-hidden="true">→</span>
                        </a>
                        {canManageDepartments && (
                          <a class="org-card-link" href="/organization/departments">{t("org.editStructure")}</a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
                </div>
              </details>
            )}
          </section>
  );

  const homeRole = (cellId: number, position: string) =>
    leaderFor(leaders, "home_cell", position, { scopeId: cellId });
  const townshipRole = (townshipId: number | null, position: string) =>
    townshipId == null ? null : leaderFor(leaders, "township", position, { scopeId: townshipId });
  const clusterRole = (clusterId: number | null, position: string) =>
    clusterId == null ? null : leaderFor(leaders, "cluster", position, { supervisionClusterId: clusterId });
  const regionalTeam = (regionId: number, position: string) =>
    leadersFor(leaders, "region", position, { regionId });

  const coverageRows = regionalChurches.map((church) => {
    const churchCells = cells.filter((c) => c.regional_church_id === church.id);
    const filled = leadCode ? churchCells.filter((c) => homeRole(c.id, leadCode)).length : 0;
    return {
      church,
      name: regionalChurchName(church, L),
      filled,
      total: churchCells.length,
      pct: churchCells.length ? Math.round((filled / churchCells.length) * 100) : 0,
    };
  });
  const { ranked: coveredChurches, withoutCells: churchesWithoutCells } = splitCoverageRows(coverageRows);
  // Cells with no Regional Church are in the headline total but belong to no
  // church row, so they get their own line to keep the column sum honest.
  const unassignedCells = cells.filter((c) => c.regional_church_id == null);
  const unassignedFilled = leadCode ? unassignedCells.filter((c) => homeRole(c.id, leadCode)).length : 0;
  const unassignedPct = unassignedCells.length
    ? Math.round((unassignedFilled / unassignedCells.length) * 100)
    : 0;

  // Home Cell tab: ?gap= narrows the chart to the cells that need attention.
  // The cell whose structure is open is always kept, so saving the last vacancy
  // of a filtered cell never yanks its card away mid-edit.
  const matchesGap = (cell: OrgCell) => {
    if (gap === "leader") return !(cellRows.lead && homeRole(cell.id, cellRows.lead.code));
    if (gap === "vacancy") return cellRows.all.some((def) => !homeRole(cell.id, def.code));
    if (gap === "members") return cell.member_count === 0;
    return true;
  };
  const chartCells = gap ? scopedCells.filter(matchesGap) : scopedCells;
  if (gap && selectedCell && !chartCells.some((c) => c.id === selectedCell.id)) {
    chartCells.push(selectedCell);
  }
  const chartStates = gap ? groupCells(chartCells, clusters, L) : states;
  /** Home Cell tab links keep the gap filter, so picking a cell never resets it. */
  const cellsQuery = (extra = "") =>
    `/organization?tab=home-cells${gap ? `&gap=${gap}` : ""}${extra}`;

  const cellRoles = (cell: OrgCell, variant: "card" | "row") => {
    const lead = cellRows.lead ? homeRole(cell.id, cellRows.lead.code) : null;
    if (variant === "row") {
      return (
        <div class="org-cell-leader">
          {lead ? (
            <>
              <span class="org-role-label">{cellRows.lead ? positionDefLabel(cellRows.lead, L) : ""}</span>
              <LeaderLink leader={lead} empty={t("org.noLeader")} />
            </>
          ) : (
            <span class="badge inactive">{t("org.noLeader")}</span>
          )}
        </div>
      );
    }
    return (
      <>
        <div class="org-cell-lead">
          <span class="org-role-label">{cellRows.lead ? positionDefLabel(cellRows.lead, L) : ""}</span>
          <LeaderLink leader={lead} empty={t("org.noLeader")} />
        </div>
        <div class="org-mini-list">
          {cellRows.rest.map((p) => {
            const member = homeRole(cell.id, p.code);
            return (
              <div class={`org-mini${member ? "" : " org-vacant"}`}>
                <LeaderAvatar leader={member} size="sm" />
                <div>
                  <span class="org-mini-role">{positionDefLabel(p, L)}</span>
                  <LeaderLink leader={member} empty={t("org.vacant")} />
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  };

  const townshipSupervision = (township: TownshipGroup) => {
    const supervisionDefs = defsForScope(positionDefs, "township");
    if (township.id == null || supervisionDefs.length === 0) return null;
    return (
      <div class="org-supervision">
        <span class="org-supervision-title">{t("org.supervision")}</span>
        <div class="org-mini-list">
          {supervisionDefs.map((def) => {
            const member = townshipRole(township.id, def.code);
            return (
              <div class={`org-mini${member ? "" : " org-vacant"}`}>
                <LeaderAvatar leader={member} size="sm" />
                <div>
                  <span class="org-mini-role">{positionDefLabel(def, L)}</span>
                  <LeaderLink leader={member} empty={t("org.vacant")} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // A vacant supervision slot is actionable: it opens the vacancy report for its
  // scope, which lists the same gap together with the way to fill it, so the
  // tree is never a dead end. A filled slot keeps linking to the person.
  const renderPersonNode = (role: string, leader: OrgLeader | null, size: "lg" | "md" | "sm", lead = false, vacantHref?: string) => {
    const cls = `org-node${lead ? " org-node-lead" : ""}${leader ? "" : " org-node-vacant"}`;
    const body = (
      <>
        <LeaderAvatar leader={leader} size={size} />
        <span class="org-node-role">{role}</span>
        <span class="org-node-name"><LeaderLink leader={leader} empty={t("org.vacant")} /></span>
      </>
    );
    if (!leader && vacantHref) {
      return (
        <a class={`${cls} org-node-action`} href={vacantHref}
          aria-label={`${t("org.assignLeader")} · ${role}`}>{body}</a>
      );
    }
    return <div class={cls}>{body}</div>;
  };

  // defaultOpen: the first cluster is drawn open, so the page shows the
  // structure it is about instead of a row of collapsed cards.
  const renderSupervisionGroup = (group: SupervisionGroup, defaultOpen = false, listId?: string) => {
    const defs = defsForScope(positionDefs, group.kind === "cluster" ? "cluster" : "township");
    const role = (position: string) => group.kind === "cluster"
      ? clusterRole(group.id, position)
      : townshipRole(group.id, position);
    const pastor = group.kind === "cluster" ? clusterRole(group.id, "cluster_pastor") : null;
    const supervisor = leadDef(defs);
    const assistants = defs.filter((d) => d !== supervisor);
    // The chosen Home Cell has to stay where it was chosen: its card opens on
    // load and draws that cell's structure, so a second pick swaps in place.
    const openCell = selectedCell && group.cells.some((c) => c.id === selectedCell.id)
      ? selectedCell
      : null;
    // Short fill summary for the whole cluster: every role in every cell it holds.
    const rolesAll = cellRows.all.length * group.cells.length;
    const rolesFilled = group.cells.reduce((sum, cell) => sum + cellFilled(cell), 0);
    const rolesPercent = rolesAll === 0 ? 0 : Math.round((rolesFilled / rolesAll) * 100);
    // Stable card identity: the client swaps this card after a save.
    const clusterKey = group.kind === "cluster" ? `cluster:${group.id}` : `township:${group.id ?? "none"}`;
    // The vacancy report is scoped the same way the group is.
    const vacantHref = `/organization/vacancies?scope=${group.kind === "cluster" ? "cluster" : "township"}`;
    const isOpen = openCell != null || (defaultOpen && !selectedCellId);
    return (
      <details class={`org-flow-cluster${openCell ? " is-active" : ""}`}
        open={isOpen} data-cluster-key={clusterKey}>
        <summary class="org-flow-cluster-head">
          <span class="org-flow-cluster-title">
            <span class="org-supervision-title">{group.kind === "cluster" ? t("org.clusterLabel") : t("org.townshipSupervision")}</span>
            <span class="org-flow-cluster-name">{group.name}</span>
          </span>
          <span class="org-flow-cluster-meta">
            <span class="org-fill" title={`${rolesFilled} / ${rolesAll} ${t("dept.rolesFilled")}`}>
              <span class="org-fill-track" aria-hidden="true">
                <span class={`org-fill-bar${rolesAll > 0 && rolesFilled === rolesAll ? " is-full" : ""}`}
                  style={`width:${rolesPercent}%`} />
              </span>
              <span class="org-fill-text"><b>{rolesFilled}</b>/{rolesAll} {t("org.rolesShort")}</span>
            </span>
            <span class="muted small">{countLabel(t, "org.cells", group.cells.length)}</span>
            <span class="org-flow-chev" aria-hidden="true">▾</span>
          </span>
        </summary>
        <div class="org-flow-cluster-body">
          {listId && (
            <a class="org-flow-back" href={`#${listId}`}>
              <span aria-hidden="true">↑</span> {t("org.backToClusters")}
            </a>
          )}
          {/* Pastor above the team, the team on its own bus. Drawn as branches
              so every role hangs off a visible connector instead of floating
              beside the others with no line between them. */}
          <div class="org-branch org-flow-tree">
            <div class="org-flow-pastor">
              {renderPersonNode(t("org.clusterPastor"), pastor, "md", true, vacantHref)}
            </div>
            {(supervisor || assistants.length > 0) && (
              <div class="org-branch-kids org-flow-team">
                {supervisor && (
                  <div class="org-branch">
                    {renderPersonNode(positionDefLabel(supervisor, L), role(supervisor.code), "md", true, vacantHref)}
                  </div>
                )}
                {assistants.map((def) => (
                  <div class="org-branch">
                    {renderPersonNode(positionDefLabel(def, L), role(def.code), "sm", false, vacantHref)}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div class="org-flow-line" aria-hidden="true" />
          {/* Choosing a Home Cell replaces the old all-at-once list: wide screens
              get a row of buttons, phones a dropdown, and only the chosen cell's
              structure is drawn, right under this chooser. */}
          <div class="hc-cells">
            <div class="hc-cells-buttons">
              {group.cells.map((cell) => (
                <div class="hc-cell-branch">
                  <a
                    class={`hc-cell-btn${cell.id === selectedCellId ? " is-active" : ""}`}
                    href={cellsQuery(`&cell=${cell.id}#home-cell-panel`)}
                    aria-current={cell.id === selectedCellId ? "true" : undefined}
                  >
                    <span class="hc-cell-btn-name">{cell.label}</span>
                    <span class="hc-cell-btn-meta">
                      {cell.township ? `${cell.township} · ` : ""}{countLabel(t, "org.membersShort", cell.member_count)}
                    </span>
                    <span class="hc-cell-btn-fill">
                      <span class="org-fill-track" aria-hidden="true">
                        <span class="org-fill-bar"
                          style={`width:${cellRows.all.length === 0 ? 0 : Math.round((cellFilled(cell) / cellRows.all.length) * 100)}%`} />
                      </span>
                      <span class="hc-cell-btn-fill-text"><b>{cellFilled(cell)}</b>/{cellRows.all.length} {t("org.rolesShort")}</span>
                    </span>
                  </a>
                </div>
              ))}
            </div>
            {/* The fragment in the action keeps the panel in view after the jump. */}
            <form class="hc-cells-select" method="get" action="/organization#home-cell-panel" data-auto-submit="1">
              <input type="hidden" name="tab" value="home-cells" />
              {gap && <input type="hidden" name="gap" value={gap} />}
              <label class="hc-cell-select-label">
                <span class="muted small">{t("org.cellPick")}</span>
                <select name="cell" aria-label={t("org.cellPick")}>
                  <option value="">{t("org.cellPickNone")}</option>
                  {group.cells.map((cell) => (
                    <option value={String(cell.id)} selected={cell.id === selectedCellId}>
                      {cell.label} · {countLabel(t, "org.membersShort", cell.member_count)} · {cellFilled(cell)}/{cellRows.all.length}
                    </option>
                  ))}
                </select>
              </label>
            </form>
          </div>
          {openCell && cellStructure(openCell)}
        </div>
      </details>
    );
  };

  const renderChurchChart = (church: RegionalChurchRow, tab: "church" | "main") => {
    const role = (position: string) =>
      leaderFor(leaders, "church", position, { regionalChurchId: church.id });
    const roleTeam = (position: string) =>
      leadersFor(leaders, "church", position, { regionalChurchId: church.id });
    // Each chart needs the roles of the church it draws: the Main Church tab has
    // no selected regional church, and a position filed under one church must not
    // surface (or vanish) because another church happens to be selected.
    const rows = positionRows(defsForChurch(positionDefs, church.id), "church", L);
    const assignHref = (position: string) => {
      const params = new URLSearchParams({ tab, church: String(church.id), position });
      return `/organization/assign?${params.toString()}`;
    };
    const assignTitle = (p: PositionDefRow, leader: OrgLeader | null) =>
      `${leader ? t("org.changeLeader") : t("org.assignLeader")} · ${positionDefLabel(p, L)}`;

    // Every slot opens the dialog when the user may edit: vacant to assign, filled
    // to change or clear. The dialog itself decides what to offer.
    const node = (p: PositionDefRow, leader: OrgLeader | null, size: "lg" | "md", isLead = false) => {
      const cls = `org-node${isLead ? " org-node-lead" : ""}${leader ? "" : " org-node-vacant"}`;
      const body = (
        <>
          <LeaderAvatar leader={leader} size={size} />
          <span class="org-node-role">{positionDefLabel(p, L)}</span>
          <span class="org-node-name">
            <LeaderLink leader={leader} empty={t("org.vacant")} link={!canEdit} />
          </span>
        </>
      );
      if (canEdit) {
        return (
          <a class={`${cls} org-node-action js-edit-modal`} href={assignHref(p.code)}
            data-modal-title={assignTitle(p, leader)} data-modal-size="md"
            aria-label={assignTitle(p, leader)}>{body}</a>
        );
      }
      return <div class={cls}>{body}</div>;
    };

    // Positions nest by parent_code; a position with no parent sits under the lead.
    const forest = nestRoles(rows.all, rows.lead);
    const branch = (def: PositionDefRow) => {
      const children = forest.kids.get(def.code) ?? [];
      const isLead = def.code === rows.lead?.code;
      return (
        <div class="org-branch">
          {node(def, role(def.code), isLead ? "lg" : "md", isLead)}
          {def.allowMultiple === 1 && roleTeam(def.code).slice(1).length > 0 && (
            <div class="org-node-extra">
              {roleTeam(def.code).slice(1).map((person) => (
                <div class="org-node-extra-person">
                  <LeaderAvatar leader={person} size="sm" />
                  <LeaderLink leader={person} empty={t("org.vacant")} />
                  <span class="muted small">{t("org.priority")} {person.priority}</span>
                </div>
              ))}
            </div>
          )}
          {children.length > 0 && (
            <div class="org-branch-kids">{children.map((child) => branch(child))}</div>
          )}
        </div>
      );
    };

    const filled = rows.all.filter((p) => role(p.code)).length;
    // Nothing assigned: four empty cards say less than one prompt with the action.
    if (rows.all.length > 0 && filled === 0) {
      return (
        <div class="org-vacant-state">
          <div>
            <h3>{t("org.allVacant")}</h3>
            <p class="muted small">{t("org.allVacantHint")}</p>
            {/* Keep the slots themselves visible so the hierarchy still reads as a structure. */}
            <ul class="org-vacant-roles">
              {rows.all.map((p) => (
                <li>{positionDefLabel(p, L)}</li>
              ))}
            </ul>
          </div>
          <div class="org-section-actions">
            <span class="org-vacant-count">{countLabel(t, "org.positionsVacant", rows.all.length)}</span>
            {canEdit && rows.lead ? (
              <a class="btn sm js-edit-modal" href={assignHref(rows.lead.code)}
                data-modal-title={assignTitle(rows.lead, null)} data-modal-size="md">
                {t("org.assignLeader")}
              </a>
            ) : canManagePositions ? (
              <a class="btn sm secondary" href="/organization/positions?scope=church">{t("org.managePositions")}</a>
            ) : null}
          </div>
        </div>
      );
    }

    return <div class="org-forest">{forest.roots.map((root) => branch(root))}</div>;
  };

  const renderStateHierarchy = (state: StateGroup) => {
    const stateMembers = state.cells.reduce((sum, cell) => sum + cell.member_count, 0);
    // Home Cells read State/Region → Church → supervision group → cell.
    const churchGroups = new Map<string, { key: string; name: string; cells: OrgCell[] }>();
    for (const cell of state.cells) {
      const church = cell.regional_church_id
        ? regionalChurches.find((c) => c.id === cell.regional_church_id) ?? null
        : null;
      const key = church ? String(church.id) : "none";
      const group = churchGroups.get(key) ?? {
        key,
        name: church ? regionalChurchName(church, L) : t("org.noChurchGroup"),
        cells: [],
      };
      group.cells.push(cell);
      churchGroups.set(key, group);
    }
    return (
      <section class="org-flow-state">
        <div class="org-flow-state-head">
          <span class="org-flow-state-name">{state.name}</span>
          <span class="muted small">
            {countLabel(t, "org.cells", state.cells.length)} · {countLabel(t, "org.membersShort", stateMembers)}
          </span>
        </div>
        {[...churchGroups.values()].map((churchGroup, churchIndex) => {
          const listId = `org-clusters-${state.id}-${churchGroup.key}`;
          return (
            <div class="org-church-block">
              <div class="org-church-block-head">
                <h3>{churchGroup.name}</h3>
                <span class="muted small">{countLabel(t, "org.cells", churchGroup.cells.length)}</span>
              </div>
              <div class="org-flow-clusters" id={listId}>
                {supervisionGroups(churchGroup.cells, clusters, L)
                  .map((group, groupIndex) =>
                    renderSupervisionGroup(group, churchIndex === 0 && groupIndex === 0, listId))}
              </div>
            </div>
          );
        })}
      </section>
    );
  };

  /** The sentence each tab used to print as a subtitle now travels in the
   *  heading's info dot, so the tabs start higher on the page. */
  const pageIntro = tab === "main" ? t("org.mainIntro") : tab === "all" ? t("org.allIntro") : t("org.intro");

  return (
    <Layout title={t("org.title")} lang={lang} user={user} perms={perms} active="/organization" flash={flash ?? null}>
      <div class="page-head org-page-head">
        <div>
          <h1>{t("org.title")}<span class="count-pill">{countLabel(t, "org.cells", cells.length)}</span><span
            class="page-tip">
            <button type="button" class="field-tip-btn" aria-label={pageIntro}>i</button>
            <span class="page-tip-text" aria-hidden="true">{pageIntro}</span>
          </span></h1>
        </div>
      </div>

      <div class="page-toolbar">
        <nav class="tabs tabs-wrap" aria-label={t("nav.organization")}>
          <a class={`btn sm ${tab === "main" ? "" : "secondary"}`} href="/organization"
            aria-current={tab === "main" ? "page" : undefined}>{t("org.mainChurch")}</a>
          <a class={`btn sm ${tab === "all" ? "" : "secondary"}`} href="/organization?tab=all"
            aria-current={tab === "all" ? "page" : undefined}>{t("org.allTab")}</a>
          <a class={`btn sm ${tab === "church" ? "" : "secondary"}`} href="/organization?tab=church"
            aria-current={tab === "church" ? "page" : undefined}>{t("org.churchTab")}</a>
          <a class={`btn sm ${tab === "regional" ? "" : "secondary"}`} href="/organization?tab=regional"
            aria-current={tab === "regional" ? "page" : undefined}>{t("org.regionalTab")}</a>
          <a class={`btn sm ${tab === "home-cells" ? "" : "secondary"}`} href="/organization?tab=home-cells"
            aria-current={tab === "home-cells" ? "page" : undefined}>{t("org.cellsTab")}</a>
          <a class={`btn sm ${tab === "family-groups" ? "" : "secondary"}`} href="/organization?tab=family-groups"
            aria-current={tab === "family-groups" ? "page" : undefined}>{t("org.fgTab")}</a>
        </nav>
      </div>

      {tab === "all" ? (
        <div class="stat-grid org-stats org-all-stats">
          <div class="stat"><div class="n">{regions.length}</div><div class="t">{t("org.allRegions")}</div></div>
          <div class="stat"><div class="n">{regionalChurches.length}</div><div class="t">{t("org.churchesTitle")}</div></div>
          <div class="stat"><div class="n">{cells.length}</div><div class="t">{t("org.cells")}</div></div>
          <div class="stat"><div class="n">{members}</div><div class="t">{t("org.membersInCells")}</div></div>
          <div class="stat"><div class="n">{withLeader}</div><div class="t">{t("org.leadersAssigned")}</div></div>
          <div class="stat"><div class="n">{allVacancyTotal}</div><div class="t">{t("org.allVacantRoles")}</div></div>
        </div>
      ) : (
        <div class="stat-grid org-stats">
          <div class="stat"><div class="n">{statsCells.length}</div><div class="t">{t("org.cells")}</div></div>
          <div class="stat"><div class="n">{withLeader}</div><div class="t">{t("org.leadersAssigned")}</div></div>
          <div class="stat"><div class="n">{members}</div><div class="t">{t("org.membersInCells")}</div></div>
          <div class="stat"><div class="n">{unassignedMembers}</div><div class="t">{t("org.unassignedMembers")}</div></div>
        </div>
      )}

      {tab === "all" ? (
        <div class="org-all">
          <section class="card org-all-main">
            <div class="org-section-head org-section-head--stack">
              <div>
                <h2>{t("org.mainChurch")}</h2>
                <p class="muted small">{mainChurch ? t("org.allMainHint") : t("org.allNoMainChurch")}</p>
              </div>
              {mainChurch && (
                <a class="btn secondary sm" href="/organization?tab=main">{t("org.allOpenMain")}</a>
              )}
            </div>
            {mainChurch && (
              <div class="org-all-main-body">
                <div class="org-all-main-facts">
                  <span>
                    <b>{regionalChurchName(mainChurch, L)}</b>
                    {mainRegion && (
                      <span class="muted">
                        {" · "}{L !== "mm" && mainRegion.nameEn ? mainRegion.nameEn : mainRegion.name}
                      </span>
                    )}
                  </span>
                  <span><b>{mainChurchCells.length}</b> {pluralLabel(t, "org.cells", mainChurchCells.length)}</span>
                  <span><b>{mainChurchMembers}</b> {pluralLabel(t, "org.membersShort", mainChurchMembers)}</span>
                  <span><b>{departmentsForChurch(mainChurch.id).length}</b> {pluralLabel(t, "org.departmentsShort", departmentsForChurch(mainChurch.id).length)}</span>
                </div>
                {mainChurchRows.lead && (
                  <div class="org-all-main-lead">
                    <span class="org-mini-role">{positionDefLabel(mainChurchRows.lead, L)}</span>
                    <span class="org-all-main-person">
                      <LeaderAvatar leader={mainChurchLead} size="sm" />
                      <LeaderLink leader={mainChurchLead} empty={t("org.vacant")} />
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>

          <div class="org-all-grid">
            <section class="card org-all-panel">
              <div class="org-section-head org-section-head--stack">
                <div>
                  <h2>{t("org.allRegionalOversight")}</h2>
                  <p class="muted small">{t("org.allRegionalOversightHint")}</p>
                </div>
                <a class="btn secondary sm" href="/organization?tab=regional">{t("org.regionalTab")}</a>
              </div>
              <div class="org-all-list">
                {regionGroups.map((r) => {
                  const rowCells = cells.filter((c) => c.region_id === r.id);
                  const rowMembers = rowCells.reduce((sum, c) => sum + c.member_count, 0);
                  const lead = regionalRows.lead ? regionalTeam(r.id, regionalRows.lead.code)[0] ?? null : null;
                  return (
                    <div class="org-all-row">
                      <div class="org-all-row-main">
                        <a class="org-all-row-title" href={`/organization?tab=regional&region=${r.id}`}>{r.name}</a>
                        <span class="muted small">
                          {countLabel(t, "org.churchesShort", r.churches.length)} · {countLabel(t, "org.cells", rowCells.length)} · {countLabel(t, "org.membersShort", rowMembers)}
                        </span>
                      </div>
                      <div class="org-all-row-team">
                        {lead && regionalRows.lead ? (
                          <>
                            <LeaderAvatar leader={lead} size="sm" />
                            <span>
                              <span class="org-mini-role">{positionDefLabel(regionalRows.lead, L)}</span>
                              <LeaderLink leader={lead} empty={t("org.allNoRegionalLead")} />
                            </span>
                          </>
                        ) : (
                          <span class="muted small">{t("org.allNoRegionalLead")}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section class="card org-all-panel">
              <div class="org-section-head org-section-head--stack">
                <div>
                  <h2>{t("org.allCoverage")}</h2>
                  <p class="muted small">{t("org.allCoverageHint")}</p>
                </div>
                <span class="org-all-coverage-total">
                  {withLeader} / {cells.length} {pluralLabel(t, "org.cells", cells.length)}
                </span>
              </div>
              <progress class="org-all-progress" value={allCoverage} max={100}
                aria-label={`${t("org.allCoverage")}: ${withLeader} / ${cells.length}`} />
              <div class="org-all-list org-all-coverage-list">
                {coveredChurches.map((row) => (
                  <div class="org-all-coverage-row">
                    <span class="org-all-coverage-name">{row.name}</span>
                    <progress class="org-all-progress" value={row.pct} max={100} aria-label={`${row.name}: ${row.pct}%`} />
                    <span class="muted small">{row.filled}/{row.total}</span>
                  </div>
                ))}
                {unassignedCells.length > 0 && (
                  <div class="org-all-coverage-row org-all-coverage-unassigned">
                    <span class="org-all-coverage-name">{t("org.allCoverageUnassigned")}</span>
                    <progress class="org-all-progress" value={unassignedPct} max={100}
                      aria-label={`${t("org.allCoverageUnassigned")}: ${unassignedPct}%`} />
                    <span class="muted small">{unassignedFilled}/{unassignedCells.length}</span>
                  </div>
                )}
              </div>
              {churchesWithoutCells > 0 && (
                <p class="muted small org-all-coverage-none">
                  {t("org.allCoverageNoCells").replace("{n}", String(churchesWithoutCells))}
                </p>
              )}
              <a class="btn secondary sm" href="/organization?tab=home-cells">{t("org.allViewHomeCells")}</a>
            </section>
          </div>

          <section class="card org-all-panel">
            <div class="org-section-head">
              <div>
                <h2>{t("org.allVacancySummary")}</h2>
                <p class="muted small">{t("org.allVacancySummaryHint")}</p>
              </div>
            </div>
            <div class="org-all-vacancy-grid">
              <a class="org-all-vacancy" href="/organization?tab=church">
                <span class="org-all-vacancy-n">{allVacantChurchRoles}</span>
                <span>{t("org.allVacantChurchRoles")}</span>
              </a>
              <a class="org-all-vacancy" href="/organization?tab=regional">
                <span class="org-all-vacancy-n">{allVacantRegionRoles}</span>
                <span>{t("org.allVacantRegionRoles")}</span>
              </a>
              <a class="org-all-vacancy" href="/organization?tab=home-cells&gap=leader">
                <span class="org-all-vacancy-n">{allVacantCellLeaders}</span>
                <span>{t("org.allVacantCellLeaders")}</span>
              </a>
            </div>
          </section>

          <section class="card org-all-panel">
            <div class="org-section-head">
              <div>
                <h2>{t("org.allQuickLinks")}</h2>
                <p class="muted small">{t("org.allQuickLinksHint")}</p>
              </div>
            </div>
            <div class="org-all-links">
              <a class="btn secondary sm" href="/organization?tab=main">{t("org.mainChurch")}</a>
              <a class="btn secondary sm" href="/organization?tab=church">{t("org.churchTab")}</a>
              <a class="btn secondary sm" href="/organization?tab=regional">{t("org.regionalTab")}</a>
              <a class="btn secondary sm" href="/organization?tab=home-cells">{t("org.cellsTab")}</a>
              <a class="btn secondary sm" href="/organization?tab=family-groups">{t("org.fgTab")}</a>
              <a class="btn secondary sm" href="/organization/departments">{t("org.departments")}</a>
            </div>
          </section>
        </div>
      ) : tab === "church" ? (

        <>
          <section class="card org-chart">
            <div class="org-section-head org-section-head--stack">
              <div>
                <h2>{t("org.churchLeadership")}</h2>
                <p class="muted small">{t("org.churchLeadershipHint")}</p>
              </div>
              {canManagePositions && (
                <a class="btn secondary sm" href="/organization/positions?scope=church">{t("org.managePositions")}</a>
              )}
            </div>

            {orderedChurches.length > 0 && selectedChurch && (
              <div class="org-church-switcher">
                <form method="get" action="/organization" data-auto-submit="1">
                  <input type="hidden" name="tab" value="church" />
                  <div class="org-church-control">
                    <span class="org-church-kicker">{t("org.selectChurch")}</span>
                    <div class="head-picker org-church-picker" data-search-picker
                      data-no-match={t("org.churchNoMatch")}>
                      <input type="search" data-search-input value={regionalChurchName(selectedChurch, L)}
                        placeholder={t("org.churchSearch")} aria-label={t("org.selectChurch")}
                        autocomplete="off" role="combobox" aria-expanded="false" />
                      <button type="button" class="head-clear" data-search-clear
                        aria-label={t("org.churchClear")}>×</button>
                      <select name="church" data-search-select aria-label={t("org.selectChurch")}>
                        {regionalStates.map((state) => (
                          <optgroup label={state.name}>
                            {state.churches.map((church) => (
                              <option value={String(church.id)} selected={selectedChurch.id === church.id}>
                                {regionalChurchName(church, L)}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  </div>
                </form>
                <div class="org-church-facts">
                  <span class="org-church-fact org-church-state">
                    {L !== "mm" && selectedChurch.stateNameEn ? selectedChurch.stateNameEn : selectedChurch.stateName}
                  </span>
                  <span class="org-church-fact"><b>{selectedChurchCellCount}</b> {pluralLabel(t, "org.cells", selectedChurchCellCount)}</span>
                  {churchRows.all.length > 0 && (
                    <span class="org-church-fact">
                      <b>{selectedChurchFilled}</b> / {churchRows.all.length} {t("dept.rolesFilled")}
                    </span>
                  )}
                </div>
              </div>
            )}

            {!selectedChurch ? (
              <p class="muted">{t("org.noRegional")}</p>
            ) : renderChurchChart(selectedChurch, "church")}
          </section>

          {renderDepartments(scopedDepartments, churchScoped)}


          {scopedCells.length === 0 ? (
            <div class="card org-empty">
              <h2>{t("org.emptyTitle")}</h2>
              <p class="muted">{churchScoped ? t("org.noChurchCells") : t("org.emptyBody")}</p>
              {canViewStructures && <a class="btn secondary" href="/admin/options?type=home_cell">{t("org.manageCells")}</a>}
            </div>
          ) : (
            <div class="org-church">
              {states.map((state) => {
                const stateMembers = state.cells.reduce((sum, c) => sum + c.member_count, 0);
                const stateLeaders = leadCode
                  ? state.cells.filter((c) => homeRole(c.id, leadCode)).length
                  : 0;
                // Home Cells read State/Region → Church → Township → cell.
                const churchGroups = new Map<string, { key: string; name: string; cells: OrgCell[] }>();
                for (const cell of state.cells) {
                  const church = cell.regional_church_id
                    ? regionalChurches.find((c) => c.id === cell.regional_church_id) ?? null
                    : null;
                  const key = church ? String(church.id) : "none";
                  const group = churchGroups.get(key) ?? {
                    key,
                    name: church ? regionalChurchName(church, L) : t("org.noChurchGroup"),
                    cells: [],
                  };
                  group.cells.push(cell);
                  churchGroups.set(key, group);
                }
                return (
                  <section class="card org-state">
                    <div class="org-state-head">
                      <div>
                        <h2>{state.name}</h2>
                        <p class="muted small">
                          {countLabel(t, "org.cells", state.cells.length)} · {countLabel(t, "org.membersShort", stateMembers)} · {countLabel(t, "org.leadersShort", stateLeaders)}
                        </p>
                      </div>
                    </div>
                    {[...churchGroups.values()].map((churchGroup) => (
                    <div class="org-church-block">
                      <div class="org-church-block-head">
                        <h3>{churchGroup.name}</h3>
                        <span class="muted small">
                          {countLabel(t, "org.cells", churchGroup.cells.length)}
                        </span>
                      </div>
                    {groupByTownship(churchGroup.cells, churchGroup.name).map((town) => (
                      <details class="org-township">
                        <summary>
                          <span class="org-township-name">{town.name}</span>
                          <span class="muted small">{countLabel(t, "org.cells", town.cells.length)}</span>
                          <span class="chev" aria-hidden="true">▾</span>
                        </summary>
                        {townshipSupervision(town)}
                        <div class="org-cell-list">
                          {town.cells.map((cell) => (
                            <div class="org-cell-row">
                              <div class="org-cell-name">
                                <LeaderAvatar leader={leadCode ? homeRole(cell.id, leadCode) : null} size="sm" />
                                <a href={cellHref(cell.id)}>{cell.label}</a>
                                {cell.code && <span class="org-code">{cell.code}</span>}
                              </div>
                              {cellRoles(cell, "row")}
                              <a class="org-cell-count" href={cellHref(cell.id)}>
                                {countLabel(t, "org.membersShort", cell.member_count)}
                              </a>
                            </div>
                          ))}
                        </div>
                      </details>
                    ))}
                    </div>
                    ))}
                  </section>
                );
              })}
            </div>
          )}
        </>
      ) : tab === "main" ? (
        mainChurches.length === 0 ? (
          <div class="card org-empty">
            <h2>{t("org.mainChurch")}</h2>
            <p class="muted">{t("org.mainChurchEmpty")}</p>
            {canManageStructure ? (
              <a class="btn secondary" href="/organization/regional-churches">{t("org.manageRegional")}</a>
            ) : (
              <a class="btn secondary" href="/organization?tab=regional">{t("org.regionalTab")}</a>
            )}
          </div>
        ) : mainChurches.map((church) => {
          const churchCells = cells.filter((c) => c.regional_church_id === church.id);
          const churchMembers = churchCells.reduce((sum, c) => sum + c.member_count, 0);
          const mainRegion = regions.find((r) => r.id === church.regionId) ?? null;
          const regionHref = `/organization?tab=regional${mainRegion ? `&region=${mainRegion.id}` : ""}`;
          return (
            <section class="card org-chart org-main-church">
              <div class="org-section-head org-section-head--stack">
                <div>
                  <h2>{regionalChurchName(church, L)}</h2>
                  <p class="muted small">
                    {t("org.mainChurchHint")} · {countLabel(t, "org.cells", churchCells.length)} · {countLabel(t, "org.membersShort", churchMembers)}
                  </p>
                </div>
                <div class="org-section-actions">
                  <a class="btn secondary sm" href={`/members?church=${church.id}`}>{t("org.viewAllMembers")}</a>
                  {canManagePositions && (
                    <a class="btn secondary sm" href="/organization/positions?scope=church">{t("org.managePositions")}</a>
                  )}
                  {canManageStructure && (
                    <a class="btn secondary sm" href="/organization/regional-churches">{t("org.editStructure")}</a>
                  )}
                </div>
              </div>
              {mainRegion && (
                <div class="org-main-region">
                  <div class="org-main-region-head">
                    <span class="org-mini-role">{t("org.regionTeam")}</span>
                    <a class="org-card-link" href={regionHref}>
                      {L !== "mm" && mainRegion.nameEn ? mainRegion.nameEn : mainRegion.name}
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                  <div class="org-main-region-team">
                    {regionalRows.all.map((def) => {
                      const team = regionalTeam(mainRegion.id, def.code);
                      return (
                        <div class="org-main-region-role">
                          <span class="org-mini-role">{positionDefLabel(def, L)}</span>
                          {team.length === 0 ? (
                            <span class="muted small">{t("org.vacant")}</span>
                          ) : (
                            <span class="org-main-region-holders">
                              {team.map((person) => (
                                <span class="org-mini-person">
                                  <LeaderAvatar leader={person} size="sm" />
                                  <LeaderLink leader={person} empty={t("org.vacant")} />
                                </span>
                              ))}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {renderChurchChart(church, "main")}
              {renderDepartments(departmentsForChurch(church.id), true, true)}
              {churchCells.length > 0 && (
                <details class="org-collapse org-main-cells">
                  <summary class="org-collapse-summary">
                    <span>{t("org.homeCells")} · {churchCells.length}</span>
                    <span class="chev" aria-hidden="true">▾</span>
                  </summary>
                  <div class="org-collapse-body org-cell-list">
                    {groupByTownship(churchCells, t("org.townshipUnassigned")).map((town) => (
                      <div class="org-main-township">
                        <div class="org-regional-township-head">
                          <span class="org-township-name">{town.name}</span>
                          <span class="muted small">{countLabel(t, "org.cells", town.cells.length)}</span>
                        </div>
                        {town.cells.map((cell) => (
                          <div class="org-cell-row">
                            <div class="org-cell-name">
                              <LeaderAvatar leader={cellRows.lead ? homeRole(cell.id, cellRows.lead.code) : null} size="sm" />
                              <a href={cellHref(cell.id)}>{cell.label}</a>
                              {cell.code && <span class="org-code">{cell.code}</span>}
                            </div>
                            <a class="org-cell-count" href={cellHref(cell.id)}>
                              {countLabel(t, "org.membersShort", cell.member_count)}
                            </a>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </section>
          );
        })
      ) : tab === "regional" ? (
        <>
          <section class="org-departments">
            <div class="org-section-head org-section-head--stack">
              <div>
                <h2>{t("org.regionalTitle")}</h2>
                <p class="muted small">{t("org.regionalIntro")}</p>
              </div>
              {canManageStructure && (
                <a class="btn secondary sm" href="/organization/regional-churches">{t("org.manageRegional")}</a>
              )}
            </div>

            <form class="filters settings-filters" method="get" action="/organization" data-auto-submit="1">
              <input type="hidden" name="tab" value="regional" />
              <select name="region" aria-label={t("detail.state")}>
                <option value="" selected={region == null}>{t("org.allStates")}</option>
                {regions.map((r) => (
                  <option value={String(r.id)} selected={region === r.id}>
                    {L !== "mm" && r.nameEn ? r.nameEn : r.name}
                  </option>
                ))}
              </select>
              <div class="actions">
                <button class="btn sm secondary" type="submit">{t("members.search")}</button>
              </div>
            </form>

            {regionGroups.length === 0 ? (
              <div class="card org-empty org-empty-small">
                <p class="muted">{t("org.noRegional")}</p>
              </div>
            ) : (
              <div class="org-region-groups">
                {regionGroups.map((group, groupIndex) => {
                  const groupCells = cells.filter((c) => group.churches.some((ch) => ch.id === c.regional_church_id));
                  const groupMembers = groupCells.reduce((sum, c) => sum + c.member_count, 0);
                  return (
                  <details class="org-region-group" open={groupIndex === 0}>
                    <summary class="org-region-group-head">
                      <h3>{group.name}</h3>
                      <span class="org-region-group-meta">
                        <span class="muted small">{countLabel(t, "org.churchesShort", group.churches.length)}</span>
                        <span class="org-dot" aria-hidden="true">·</span>
                        <span class="muted small">{countLabel(t, "org.cells", groupCells.length)}</span>
                        <span class="org-dot" aria-hidden="true">·</span>
                        <span class="muted small">{countLabel(t, "org.membersShort", groupMembers)}</span>
                        <span class="org-region-chev" aria-hidden="true">▾</span>
                      </span>
                    </summary>
                    <div class="org-region-group-body">

                    <article class="card org-region-team">
                      <div class="org-section-head">
                        <div>
                          <h4>{t("org.regionTeam")}</h4>
                          <p class="muted small">{t("org.regionTeamHint")}</p>
                        </div>
                      </div>
                      {regionalRows.all.length === 0 ? (
                        <p class="muted small">{t("org.noPositions")}</p>
                      ) : (
                        <div class="org-region-team-grid">
                          {regionalRows.all.map((def) => {
                            const team = regionalTeam(group.id, def.code);
                            const canAdd = canEdit && def.allowMultiple === 1;
                            const addHref = `/organization/region-assign?region=${group.id}&position=${def.code}`;
                            const addTitle = `${t("org.addHolder")} · ${positionDefLabel(def, L)}`;
                            // A vacant slot that can take a leader is the action itself: the
                            // whole card is the link, so nobody has to find a button inside
                            // a mostly empty box.
                            if (canAdd && team.length === 0) {
                              return (
                                <a class="org-region-role org-region-role-add js-add-modal" href={addHref}
                                  data-modal-title={addTitle} data-modal-size="sheet">
                                  <span class="org-mini-role">{positionDefLabel(def, L)}</span>
                                  <span class="org-region-add-label">
                                    <span aria-hidden="true">+</span>{t("org.addHolder")}
                                  </span>
                                </a>
                              );
                            }
                            return (
                              <div class={`org-region-role${team.length ? "" : " org-vacant"}`}>
                                <span class="org-mini-role">{positionDefLabel(def, L)}</span>
                                {team.length === 0 ? (
                                  <span class="muted small">{t("org.vacant")}</span>
                                ) : (
                                  <div class="org-region-holders">
                                    {team.map((person) => (
                                      <div class="org-region-holder">
                                        <LeaderAvatar leader={person} size="sm" />
                                        <div class="org-person">
                                          <LeaderLink leader={person} empty={t("org.vacant")} />
                                          {def.allowMultiple === 1 && (
                                            <span class="org-person-meta">{t("org.priority")} {person.priority}</span>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {canAdd && team.length > 0 && (
                                  <a class="org-card-link org-region-add js-add-modal" href={addHref}
                                    data-modal-title={addTitle} data-modal-size="sheet">
                                    <span aria-hidden="true">+</span> {t("org.addHolder")}
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>

                    <div class="org-grid org-dept-grid">
                      {group.churches.map((church) => {
                        const churchCells = cells.filter((c) => c.regional_church_id === church.id);
                        const churchMembers = churchCells.reduce((sum, c) => sum + c.member_count, 0);
                        const senior = leaderFor(leaders, "church", "church_senior_pastor", { regionalChurchId: church.id });
                        const assistantDef = positionDefs.find((d) => d.scopeType === "church" && d.code === "church_assistant_pastor");
                        const assistants = assistantDef
                          ? leadersFor(leaders, "church", assistantDef.code, { regionalChurchId: church.id })
                          : [];
                        return (
                          <article class="card org-dept-card org-regional-card">
                            <div class="org-dept-head">
                              <LeaderAvatar leader={senior} size="md" />
                              <div class="org-dept-title">
                                <h3>
                                  {regionalChurchName(church, L)}
                                  {church.isMain === 1 && <span class="badge position"> {t("org.mainChurch")}</span>}
                                </h3>
                                <span class="muted small">
                                  {countLabel(t, "org.cells", churchCells.length)} · {countLabel(t, "org.membersShort", churchMembers)}
                                </span>
                              </div>
                            </div>
                            <div class="org-dept-lead">
                              <span class="org-node-role">{t("org.seniorPastor")}</span>
                              <LeaderLink leader={senior} empty={t("org.vacant")} />
                            </div>
                            <div class="org-mini-list">
                              <div class={`org-mini${assistants.length ? "" : " org-vacant"}`}>
                                <span class="org-mini-role">{assistantDef ? positionDefLabel(assistantDef, L) : t("org.otherPastors")}</span>
                                {assistants.length === 0 ? (
                                  <span class="muted small">{t("org.none")}</span>
                                ) : (
                                  assistants.map((person) => (
                                    <span class="org-mini-person">
                                      <LeaderAvatar leader={person} size="sm" />
                                      <LeaderLink leader={person} empty={t("org.vacant")} />
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>
                            {canEdit && (
                              <a class="org-card-link" href={`/organization?tab=church&church=${church.id}`}>
                                {t("org.churchLeadership")} <span aria-hidden="true">→</span>
                              </a>
                            )}
                          </article>
                        );
                      })}
                    </div>
                    </div>
                  </details>
                  );
                })}
              </div>
            )}
          </section>

          {(() => {
            const unassigned = cells.filter((c) => c.regional_church_id == null);
            if (unassigned.length === 0) return null;
            return (
              <section class="card org-unassigned">
                <div class="org-section-head">
                  <div>
                    <h2>{t("org.regionalUnassigned")}</h2>
                    <p class="muted small">{t("org.regionalUnassignedHint")}</p>
                  </div>
                </div>
                <div class="org-cell-list">
                  {unassigned.map((cell) => (
                    <div class="org-cell-row">
                      <div class="org-cell-name">
                        <a href={cellHref(cell.id)}>{cell.label}</a>
                        {cell.code && <span class="org-code">{cell.code}</span>}
                      </div>
                      <span class="muted small">
                        {L !== "mm" && cell.state_name_en ? cell.state_name_en : cell.state_name}
                        {cell.township ? ` · ${cell.township}` : ""}
                      </span>
                      <a class="org-cell-count" href={cellHref(cell.id)}>
                        {countLabel(t, "org.membersShort", cell.member_count)}
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}
        </>
      ) : tab === "family-groups" ? (
        <section class="org-departments">
          <div class="org-section-head org-section-head--stack">
            <div>
              <h2>{t("org.fgTitle")}</h2>
              <p class="muted small">{t("org.fgIntro")}</p>
            </div>
            {canViewStructures && (
              <a class="btn secondary sm" href="/admin/options?type=family_group">{t("org.manageFamilyGroups")}</a>
            )}
          </div>

          <form class="filters settings-filters fg-search" method="get" action="/organization" data-auto-submit="1">
            <input type="hidden" name="tab" value="family-groups" />
            <input type="search" name="fg" value={fgQuery} placeholder={t("org.fgSearchPlaceholder")}
              aria-label={t("org.fgSearch")} />
            <div class="actions">
              <button class="btn sm secondary" type="submit">{t("members.search")}</button>
              {fgQuery !== "" && (
                <a class="btn sm secondary" href="/organization?tab=family-groups">{t("org.clearSearch")}</a>
              )}
            </div>
          </form>

          {familyGroups.length === 0 ? (
            <div class="card org-empty org-empty-small">
              <p class="muted">{t("org.fgEmpty")}</p>
            </div>
          ) : visibleFamilyGroups.length === 0 ? (
            <div class="card org-empty org-empty-small">
              <p class="muted">{t("org.fgNoMatch")}</p>
            </div>
          ) : (
            <>
              <p class="fg-total">
                <span><b>{visibleFamilyGroups.length}</b> {pluralLabel(t, "org.fgCount", visibleFamilyGroups.length)}</span>
                <span><b>{visibleFamilyGroups.reduce((sum, g) => sum + g.member_count, 0)}</b> {pluralLabel(t, "org.membersShort", visibleFamilyGroups.reduce((sum, g) => sum + g.member_count, 0))}</span>
                <span><b>{visibleFamilyGroups.reduce((sum, g) => sum + g.household_count, 0)}</b> {pluralLabel(t, "org.fgHouseholds", visibleFamilyGroups.reduce((sum, g) => sum + g.household_count, 0))}</span>
              </p>
              <div class="fg-groups">
                {familyGroupStates.map((state) => (
                  <section class="card fg-group">
                    <header class="fg-group-head">
                      <h3>{state.name}</h3>
                      <span class="muted small">
                        {countLabel(t, "org.fgCount", state.groups.length)} · {countLabel(t, "org.membersShort", state.groups.reduce((sum, g) => sum + g.member_count, 0))} · {countLabel(t, "org.fgHouseholds", state.groups.reduce((sum, g) => sum + g.household_count, 0))}
                      </span>
                    </header>
                    <div class="fg-rows">
                      {state.groups.map((group) => {
                        const href = `/members?family_group=${group.id}&status=active`;
                        return (
                          <a class="fg-row" href={href}>
                            <span class="fg-row-name">
                              <span class="fg-label">{group.label}</span>
                              {group.code && group.code !== group.label && <span class="org-code">{group.code}</span>}
                            </span>
                            <span class="fg-row-cell">
                              {[group.township, group.home_cell].filter(Boolean).join(" · ") || t("org.fgNoCell")}
                            </span>
                            <span class="fg-row-counts">
                              <span class="fg-chip"><b>{group.member_count}</b> {pluralLabel(t, "org.membersShort", group.member_count)}</span>
                              <span class="fg-chip"><b>{group.household_count}</b> {pluralLabel(t, "org.fgHouseholds", group.household_count)}</span>
                              <span class="fg-go" aria-hidden="true">→</span>
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </section>
      ) : cells.length === 0 ? (
        <div class="card org-empty">
          <h2>{t("org.emptyTitle")}</h2>
          <p class="muted">{t("org.emptyBody")}</p>
          {canViewStructures && <a class="btn secondary" href="/admin/options?type=home_cell">{t("org.manageCells")}</a>}
        </div>
      ) : (
        <section class="card org-chart org-flow">
          <div class="org-section-head org-section-head--stack">
            <div>
              <h2>{t("org.homeCellLeadership")}</h2>
              <p class="muted small">{t("org.homeCellFlowHint")}</p>
            </div>
            <form class="org-gap-filter" method="get" action="/organization" data-auto-submit="1">
              <input type="hidden" name="tab" value="home-cells" />
              <label class="org-gap-filter-label">
                <span class="muted small">{t("org.gapFilter")}</span>
                <select name="gap" aria-label={t("org.gapFilter")}>
                  <option value="" selected={!gap}>{t("org.gapAll")}</option>
                  <option value="leader" selected={gap === "leader"}>{t("org.gapNoLeader")}</option>
                  <option value="vacancy" selected={gap === "vacancy"}>{t("org.gapVacancy")}</option>
                  <option value="members" selected={gap === "members"}>{t("org.gapEmpty")}</option>
                </select>
              </label>
              {gap && (
                <span class="org-gap-count">{chartCells.length} / {countLabel(t, "org.cells", scopedCells.length)}</span>
              )}
            </form>
          </div>

          {gap && chartCells.length === 0
            ? <p class="muted">{t("org.gapNone")}</p>
            : chartStates.map(renderStateHierarchy)}
        </section>
      )}
    </Layout>
  );
}
