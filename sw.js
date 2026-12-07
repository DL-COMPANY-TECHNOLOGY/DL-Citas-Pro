// DL CITAS PRO: funciona sin internet. Sube la versión al publicar cambios.
const CACHE = "dl-citas-v1.2.1-plan-dueno";
const DATOS = "dl-citas-datos"; // agenda de los próximos días que deja la app para el aviso diario
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "dl-company.png", "legal.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== DATOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co")) return; // códigos PRO y copia en la nube siempre van a internet
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put("index.html", cp)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (url.origin === location.origin || url.hostname.includes("fonts."))) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => hit)));
});
// ===== Aviso diario de citas (Chrome en Android con la app instalada) =====
const pad = n => String(n).padStart(2, "0");
const diaKey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const h12 = h => { const [a, b] = h.split(":").map(Number); return `${a % 12 || 12}:${pad(b)} ${a < 12 ? "a. m." : "p. m."}`; };
async function avisoDiario() {
  const now = new Date(), h = now.getHours();
  if (h < 6 || h >= 21) return;                 // no molestar de noche
  const c = await caches.open(DATOS);
  const r = await c.match("aviso.json"); if (!r) return;
  const d = await r.json(); if (!d || !d.on) return;
  const hoy = diaKey(now), man = diaKey(new Date(now.getTime() + 864e5));
  const ya = await c.match("aviso-dia.json"); if (ya && (await ya.text()) === hoy) return;   // una vez al día
  const items = d.items || [];
  const deHoy = items.filter(x => x.f === hoy).sort((a, b) => a.h.localeCompare(b.h));
  const porRec = items.filter(x => x.f === man && !x.r);
  await c.put("aviso-dia.json", new Response(hoy));
  if (!deHoy.length && !porRec.length) return;
  await self.registration.showNotification(deHoy.length ? `📅 Hoy tienes ${deHoy.length} cita${deHoy.length === 1 ? "" : "s"}` : "📲 Recuerda las citas de mañana", {
    body: (deHoy.length ? deHoy.slice(0, 4).map(x => `${h12(x.h)} ${x.n}`).join(" · ") + (deHoy.length > 4 ? ` y ${deHoy.length - 4} más` : "") : "") +
      (porRec.length ? `${deHoy.length ? "\n" : ""}📲 ${porRec.length} cita${porRec.length === 1 ? "" : "s"} de mañana por recordar` : ""),
    icon: "icon-192.png", badge: "icon-192.png", tag: "citas-aviso", data: { url: deHoy.length ? "./?ver=agenda" : "./?ver=recordar" }
  });
}
self.addEventListener("periodicsync", e => { if (e.tag === "citas-aviso") e.waitUntil(avisoDiario().catch(() => {})); });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const w = cs.find(x => "focus" in x);
    if (w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
