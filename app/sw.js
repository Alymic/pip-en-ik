/* Pip & ik service worker: de app komt altijd als een compleet, kloppend geheel uit de cache.
   Een nieuwe versie wordt pas actief als alle bestanden er zijn en bij elkaar horen. Geen verkeer naar derden. */
const VERSIE = '2.9.2';
const CACHE = 'pip-v' + VERSIE;
const ASSETS = ['./index.html','./app.js','./styles.css','./manifest.webmanifest',
  './icon-192.png','./icon-512.png','./maskable-512.png','./apple-touch-icon.png'];
async function installeer() {
  const sets = await Promise.all(ASSETS.map(async u => {
    const res = await fetch(new Request(u, {cache: 'reload'}));
    if (!res.ok) throw new Error(u + ' ' + res.status);
    return [u, res];
  }));
  const tekst = u => sets.find(s => s[0] === u)[1].clone().text();
  /* Half gekopieerde update op de server? Dan niet installeren; de oude versie blijft werken. */
  if (!(await tekst('./index.html')).includes('data-v="' + VERSIE + '"')) throw new Error('index.html hoort bij een andere versie');
  if (!(await tekst('./app.js')).includes("const VERSION = '" + VERSIE + "'")) throw new Error('app.js hoort bij een andere versie');
  const c = await caches.open(CACHE);
  await Promise.all(sets.map(([u, res]) => c.put(u, res)));
}
self.addEventListener('install', e => e.waitUntil(installeer().then(() => self.skipWaiting())));
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pip-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (/\/(?:(?:stemmen|instellingen|ai-stem|stem-basis)\.json|opslag\.txt)$/.test(url.pathname)) return;   // staat al in de opslag van de app
  if (req.mode !== 'navigate' && (req.cache === 'reload' || req.cache === 'no-store')) return;  // bewust vers ophalen
  const sleutel = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(c => c.match(sleutel, {ignoreSearch: true})).then(hit => hit || fetch(req)));
});
