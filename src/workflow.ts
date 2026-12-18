import { buildPlans, maintenancePlans, type BuildPlan, type MaintenancePlan } from './plans';
import { navItems, type Path } from './siteData';

export type Selection = { build?: BuildPlan; maintenance?: MaintenancePlan };
const storageKey = 'mistek:paketi';

function parse(params: URLSearchParams): Selection {
  if (params.get('upit') === 'opsti') return {};
  const build = buildPlans.find(plan => plan.id === params.get('izrada'));
  const maintenance = build && maintenancePlans.find(plan => plan.id === params.get('odrzavanje'));
  return { build, maintenance };
}

function query({ build, maintenance }: Selection) {
  const params = new URLSearchParams();
  if (!build) params.set('upit', 'opsti');
  else {
    params.set('izrada', build.id);
    if (maintenance) params.set('odrzavanje', maintenance.id);
  }
  return params;
}

export function workflowUrl(path: Path, selection: Selection, picker = false) {
  if (path !== '/cenovnik' && path !== '/kontakt') return path;
  const params = query(selection);
  if (selection.build && (picker || (path === '/kontakt' && !selection.maintenance))) {
    params.set('korak', '2');
    path = '/cenovnik';
  }
  return path + '?' + params;
}

export function remember(selection: Selection) {
  try {
    sessionStorage.setItem(storageKey, query(selection).toString());
  } catch {
    // Explicit URLs and history still work if session storage is disabled.
  }
}

export function readRoute(previous?: Selection) {
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const path = navItems.find(item => item.path === pathname)?.path ?? null;
  const params = new URLSearchParams(location.search);
  let selection = previous;
  if ((path === '/kontakt' || path === '/cenovnik') &&
      ['izrada', 'odrzavanje', 'upit', 'korak'].some(key => params.has(key))) {
    selection = parse(params);
  }
  if (!selection) {
    try {
      selection = parse(new URLSearchParams(sessionStorage.getItem(storageKey) ?? ''));
    } catch {
      selection = {};
    }
  }
  const picker = !!selection.build && ((path === '/kontakt' && !selection.maintenance) ||
    (path === '/cenovnik' && params.get('korak') === '2'));
  return { path: picker ? '/cenovnik' as const : path, selection, picker };
}
