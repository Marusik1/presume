import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..', '..');
const donorRoot = path.join(repositoryRoot, 'public_html');
const manifestRoot = path.join(repositoryRoot, 'migration', 'legacy-manifest');
const catalogPath = path.join(donorRoot, 'wp-content', 'themes', 'prezum', 'data', 'legal-services.php');
const functionsPath = path.join(donorRoot, 'wp-content', 'themes', 'prezum', 'functions.php');

function isPrivateIpv4(hostname) {
  const parts = hostname.split('.').map(Number);
  return parts.length === 4 && parts.every((part) => Number.isInteger(part) && part >= 0 && part <= 255) && (
    parts[0] === 10 ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168)
  );
}

export function assertAllowedLegacyBaseUrl(value, extraHosts = process.env.PREZUM_ALLOWED_STAGING_HOSTS ?? '') {
  const url = new URL(value);
  const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]', '::1', 'host.docker.internal']);
  for (const host of extraHosts.split(',').map((entry) => entry.trim().toLowerCase()).filter(Boolean)) allowedHosts.add(host);
  const hostname = url.hostname.toLowerCase();
  if (!['http:', 'https:'].includes(url.protocol) || (!allowedHosts.has(hostname) && !isPrivateIpv4(hostname))) {
    throw new Error(`Legacy preview URL '${url.origin}' is not an allowed local or private staging target.`);
  }
  return url;
}

function readCatalog() {
  const source = fs.readFileSync(catalogPath, 'utf8');
  const match = source.match(/<<<'PREZUM_CATALOG'\r?\n([\s\S]*?)\r?\nPREZUM_CATALOG/);
  if (!match) throw new Error('Unable to locate PREZUM_CATALOG in legal-services.php.');
  const catalog = JSON.parse(match[1]);
  if (!Array.isArray(catalog)) throw new Error('PREZUM_CATALOG must decode to an array.');
  return catalog;
}

function normalizeRoute(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || !value.endsWith('/') || value.includes('..')) throw new Error(`Unsafe legacy route '${value}'.`);
  return value;
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function writeAtomic(filePath, content) {
  const temporary = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, content, 'utf8');
  fs.renameSync(temporary, filePath);
}

async function probeLocalPreview() {
  const base = process.env.PREZUM_LEGACY_BASE_URL;
  if (!base) return { status: 'not_run', reason: 'PREZUM_LEGACY_BASE_URL is not configured; no HTTP request was made.', target: null };
  const url = assertAllowedLegacyBaseUrl(base);
  try {
    const response = await fetch(new URL('/', url), { redirect: 'manual', signal: AbortSignal.timeout(5000) });
    return { status: 'passed', reason: 'local preview root probe completed', target: url.origin, httpStatus: response.status, resolvedUrl: response.url };
  } catch (error) {
    return { status: 'unavailable', reason: `local preview could not be reached: ${error.message}`, target: url.origin };
  }
}

function updateSummary() {
  const summaryPath = path.join(manifestRoot, 'summary.json');
  const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
  summary.generatedAtUtc = new Date().toISOString();
  summary.scriptVersion = '1.2';
  summary.artifacts = [...new Set([...(summary.artifacts ?? []), 'routes.csv', 'virtual-services.json'])].sort();
  writeAtomic(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);
}

function routeRecord(route, fields) {
  return {
    legacy_url: normalizeRoute(route),
    source: fields.source,
    type: fields.type,
    current_status: fields.current_status,
    content_confidence: fields.content_confidence,
    migration_recommendation: fields.migration_recommendation,
    preliminary_new_route: fields.preliminary_new_route ?? '',
    source_file: fields.source_file,
    source_key: fields.source_key ?? '',
    resolver: fields.resolver ?? '',
    route_family: fields.route_family,
    notes: fields.notes ?? ''
  };
}

export async function inventoryRoutes() {
  if (!fs.existsSync(catalogPath) || !fs.existsSync(functionsPath)) throw new Error('Required donor route sources are missing.');
  const catalog = readCatalog();
  const serviceRoutes = catalog.map((service) => routeRecord(service.url, {
    source: 'php_catalog+virtual_resolver', type: 'virtual_service', current_status: service.status,
    content_confidence: 'needs_review', migration_recommendation: service.status === 'published' ? 'retain_for_epic_04_review' : 'exclude_until_confirmed',
    source_file: 'public_html/wp-content/themes/prezum/data/legal-services.php', source_key: `id:${service.id}`,
    resolver: 'public_html/wp-content/themes/prezum/functions.php#prezum_service_landing_router', route_family: 'service_catalog',
    notes: service.status === 'published' ? 'catalog record is routed virtually by template_redirect' : 'catalog record exists but router returns 404 for non-published status'
  }));
  const coreRoutes = [
    ['/', 'theme_template', 'published', 'verified', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/front-page.php', 'front_page'],
    ['/o-nas/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/otrasli-prava/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/dela/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'defer_route_decision_to_epic_07', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/ceny/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/materialy/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/kontakty/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/faq/', 'wordpress_page_template', 'database_unavailable', 'needs_review', 'retain_for_epic_02', 'public_html/wp-content/themes/prezum/page.php', 'internal_page'],
    ['/komanda/', 'wordpress_page_template+navigation', 'deprecated_remove', 'needs_review', 'defer_route_decision_to_epic_07', 'public_html/wp-content/themes/prezum/page.php', 'deprecated']
  ].map(([route, source, status, confidence, recommendation, sourceFile, family]) => routeRecord(route, {
    source, type: 'core_route', current_status: status, content_confidence: confidence, migration_recommendation: recommendation,
    preliminary_new_route: route === '/dela/' ? 'deferred_to_epic_07' : '', source_file: sourceFile, route_family: family,
    notes: route === '/dela/' ? 'legacy URL recorded; UI label is Практика; canonical/redirect decision deferred.' : route === '/komanda/' ? 'found in legacy front-page footer and page slug list; removal is recorded, no redirect decision.' : 'database-backed page existence/status cannot be confirmed because database metadata is unavailable.'
  }));
  const routes = [...coreRoutes, ...serviceRoutes];
  const seen = new Set();
  for (const route of routes) { if (seen.has(route.legacy_url)) throw new Error(`Duplicate route record: ${route.legacy_url}`); seen.add(route.legacy_url); }
  const counts = { total: catalog.length, published: catalog.filter((service) => service.status === 'published').length, draft: catalog.filter((service) => service.status === 'draft').length };
  if (counts.total !== counts.published + counts.draft) throw new Error('Service catalog includes an unsupported status.');
  const probe = await probeLocalPreview();
  const virtualServices = {
    schemaVersion: '1.0', sourceRoot: 'public_html', generatedAtUtc: new Date().toISOString(),
    catalogSource: 'public_html/wp-content/themes/prezum/data/legal-services.php',
    resolver: 'public_html/wp-content/themes/prezum/functions.php#prezum_service_landing_router',
    resolverMechanism: 'template_redirect reads catalog URL and renders only published entries',
    template: 'public_html/wp-content/themes/prezum/template-parts/page-service.php',
    unknownSlugBehavior: 'wordpress-default-routing-no-service-match', counts, databaseAvailability: 'unavailable', probe,
    linkFindings: [
      { kind: 'same_page_cta', target: '#prezum-contact', sourcePointer: 'public_html/wp-content/themes/prezum/front-page.php', classification: 'needs_review' },
      { kind: 'deprecated_navigation', target: '/komanda/', sourcePointer: 'public_html/wp-content/themes/prezum/front-page.php', classification: 'deprecated_remove' },
      { kind: 'practice_card_common_target', target: '/dela/', sourcePointer: 'public_html/wp-content/themes/prezum/template-parts/page-practice.php', classification: 'needs_review' },
      { kind: 'material_card_common_target', target: '/materialy/', sourcePointer: 'public_html/wp-content/themes/prezum/page.php', classification: 'needs_review' }
    ]
  };
  const headers = Object.keys(routes[0]);
  writeAtomic(path.join(manifestRoot, 'routes.csv'), `${headers.join(',')}\n${routes.map((row) => headers.map((header) => csvCell(row[header])).join(',')).join('\n')}\n`);
  writeAtomic(path.join(manifestRoot, 'virtual-services.json'), `${JSON.stringify(virtualServices, null, 2)}\n`);
  updateSummary();
  console.log(`PASS: route inventory complete; routes=${routes.length}; services=${counts.total}; published=${counts.published}; draft=${counts.draft}; probe=${probe.status}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) inventoryRoutes().catch((error) => { console.error(`FAIL: ${error.message}`); process.exitCode = 1; });
