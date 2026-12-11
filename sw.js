// (c) 2026 Studio IA. Tous droits reserves : copie et reutilisation interdites (voir LICENSE).
// Studio IA — ajoute le jeton de session a chaque requete vers le relais (appels, images, videos).
// La page et le relais sont sur deux sites differents : les navigateurs y bloquent le cookie.
"use strict";
const RELAIS = new URL(location.href).searchParams.get("relais") || "";
let jeton = null;

async function lireJeton() {
  if (jeton !== null) return jeton;
  const r = await (await caches.open("studio-ia")).match("jeton");
  jeton = r ? await r.text() : "";
  return jeton;
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => { if (e.data && "jeton" in e.data) jeton = e.data.jeton || ""; });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (!RELAIS || !req.url.startsWith(RELAIS + "/")) return;   // le reste passe tel quel
  e.respondWith((async () => {
    const headers = new Headers(req.headers);
    const t = await lireJeton();
    if (t) headers.set("Authorization", "Session " + t);
    const init = {method: req.method, headers, mode: "cors", credentials: "omit", cache: "no-store", redirect: "follow"};
    if (req.method !== "GET" && req.method !== "HEAD") init.body = await req.arrayBuffer();
    return fetch(req.url, init);
  })());
});
