/* Supabase Edge Function „powiadom” (Verify JWT wyłączone). Bez kluczy w kodzie.
 * Można ją wywołać bez logowania: sama sprawdza w bazie, czy jest nowy wpis, i wysyła powiadomienie najwyżej raz. */
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KLUCZ = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"))[0] as string;
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const txt = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));
const EC = { name: "ECDSA", namedCurve: "P-256" };

async function rpc(n: string, a: unknown = {}) {
  const h: Record<string, string> = { apikey: KLUCZ, "Content-Type": "application/json" };
  if (KLUCZ.startsWith("ey")) h.Authorization = "Bearer " + KLUCZ;
  const r = await fetch(URL_ + "/rest/v1/rpc/" + n, { method: "POST", headers: h, body: JSON.stringify(a) });
  if (!r.ok) throw new Error(n + " " + r.status);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}

Deno.serve(async () => {
  try {
    let d = await rpc("push_pobierz");
    if (!d) { /* pierwszy raz: wytwórz klucze */
      const k = await crypto.subtle.generateKey(EC, true, ["sign", "verify"]) as CryptoKeyPair;
      await rpc("push_ustaw_klucze", { p_pub: b64(new Uint8Array(await crypto.subtle.exportKey("raw", k.publicKey))), p_priv: await crypto.subtle.exportKey("jwk", k.privateKey) });
      d = await rpc("push_pobierz");
    }
    if (d.adresy.length) {
      const klucz = await crypto.subtle.importKey("jwk", d.klucze.priv, EC, false, ["sign"]);
      await Promise.all(d.adresy.map(async (e: string) => {
        const s = txt({ typ: "JWT", alg: "ES256" }) + "." + txt({ aud: new URL(e).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "mailto:kontakt@radomskolastminute.pl" });
        const p = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, klucz, new TextEncoder().encode(s)));
        const r = await fetch(e, { method: "POST", headers: { Authorization: "vapid t=" + s + "." + b64(p) + ", k=" + d.klucze.pub, TTL: "86400", Urgency: "high" } });
        if (r.status === 404 || r.status === 410) await rpc("push_martwy", { p_endpoint: e }); else if (!r.ok) console.error("push", r.status);
        await r.body?.cancel();
      }));
    }
    return new Response("ok");
  } catch (e) { console.error(e); return new Response("blad", { status: 500 }); }
});
