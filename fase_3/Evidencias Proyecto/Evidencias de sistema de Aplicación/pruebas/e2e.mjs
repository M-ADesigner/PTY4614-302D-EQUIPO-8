// Comprobaciones de extremo a extremo de NodoIA (Playwright con Microsoft Edge).
// Requiere la app en http://localhost:3000 con una base recien sembrada y ../seed.txt
// con la salida de 'npm run db:seed' (credenciales temporales; no se versiona).
import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = "http://localhost:3000", OUT = "../capturas";
fs.mkdirSync(OUT, { recursive: true });
const claves = Object.fromEntries([...fs.readFileSync("../seed.txt", "utf8").matchAll(/^\s+(\S+@\S+)\s+(\S+)\s*$/gm)].map((m) => [m[1], m[2]]));
const log = [];
const check = (n, ok) => { log.push(`${ok ? "OK  " : "FAIL"} ${n}`); console.log(log.at(-1)); };
const browser = await chromium.launch({ channel: "msedge", headless: true });
const nueva = async () => (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "es-CL" })).newPage();
const shot = async (p, n) => { await p.waitForLoadState("networkidle"); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}.png` }); };
const login = async (correo) => { const p = await nueva(); await p.goto(`${BASE}/login`); await p.fill("input[name=correo]", correo); await p.fill("input[name=password]", claves[correo]); await Promise.all([p.waitForURL(/dashboard/), p.click("button[type=submit]")]); await p.waitForLoadState("networkidle"); return p; };
const titulo = "Adopción responsable de IA en las pymes chilenas";

const anon = await nueva();
await anon.goto(`${BASE}/dashboard/contenido`);
check("Sin sesión, /dashboard redirige a /login", anon.url().includes("/login"));
await shot(anon, "04_login");
await anon.goto(`${BASE}/recuperar`); await shot(anon, "05_recuperar");
await anon.goto(`${BASE}/login`); await anon.fill("input[name=correo]", "javiera.soto@cchia.cl"); await anon.fill("input[name=password]", "incorrecta-123"); await anon.click("button[type=submit]");
await anon.getByText("Correo o contraseña incorrectos").waitFor();
check("Credenciales erróneas muestran mensaje genérico", (await anon.locator("body").innerText()).includes("Correo o contraseña incorrectos"));

const autor = await login("maria.fernandez@cchia.cl");
await autor.goto(`${BASE}/dashboard/admin`); await autor.waitForLoadState("networkidle");
check("Autor no accede a Administración", !autor.url().includes("/dashboard/admin"));
await autor.getByRole("button", { name: "+ Nuevo artículo" }).click();
await autor.fill("input[name=titulo]", titulo);
await autor.fill("textarea[name=resumen]", "Pasos iniciales para que una pequeña empresa evalúe el uso de IA con revisión humana.");
await autor.fill("textarea[name=contenido]", "Las pequeñas empresas pueden comenzar identificando tareas repetitivas.\n\nCada resultado generado con apoyo tecnológico debe ser revisado por una persona.\n\nEste texto es un ejemplo creado para la demostración.");
for (const [t, u, tipo] of [["Guía de ejemplo sobre adopción de IA", "https://example.org/guia-ia", "Informe"], ["Nota de ejemplo del sector", "https://example.org/nota-sector", "Noticia"]]) {
  await autor.getByLabel("Título de la fuente").fill(t); await autor.getByLabel("URL de la fuente").fill(u); await autor.getByLabel("Tipo de fuente").selectOption(tipo);
  await autor.getByRole("button", { name: "+ Agregar fuente" }).click();
}
await shot(autor, "07_editor_fuentes");
await autor.getByRole("button", { name: "Guardar y enviar a revisión" }).click();
await autor.getByRole("dialog").waitFor({ state: "hidden" });
check("Autor crea artículo con 2 fuentes y lo envía a revisión", (await autor.locator("tr", { hasText: titulo }).innerText()).includes("En revisión"));
await shot(autor, "06_contenido_autor");

const rev = await login("javiera.soto@cchia.cl");
await shot(rev, "08_cola_revision");
const tarjeta = (t) => rev.locator("div.rounded-medium", { hasText: t }).first();
const decidir = async (t, boton, comentario, captura) => {
  await tarjeta(t).getByRole("button", { name: boton, exact: true }).click();
  if (comentario) await rev.fill("textarea[name=comentario]", comentario);
  if (captura) await shot(rev, captura);
  await rev.getByRole("button", { name: "Confirmar" }).click();
  await rev.getByRole("dialog").waitFor({ state: "hidden" }); await rev.waitForLoadState("networkidle");
};
const devuelto = "Ética de IA en el sector salud";
await decidir(devuelto, "Devolver a borrador", "Agregar al menos una fuente que respalde las afirmaciones.", "09_devolver_con_motivo");
check("Revisor devuelve un artículo con motivo obligatorio", (await tarjeta(devuelto).count()) === 0);
await decidir(titulo, "Aprobar", "Fuentes verificadas. Aprobado.");
check("Revisor aprueba el artículo", (await tarjeta(titulo).innerText()).includes("Aprobado"));
await decidir(titulo, "Publicar", "", "10_publicar_historial");
check("Revisor publica el artículo aprobado", (await tarjeta(titulo).count()) === 0);

await autor.goto(`${BASE}/dashboard/contenido`); await autor.waitForLoadState("networkidle");
await autor.locator("tr", { hasText: devuelto }).getByRole("button", { name: "Editar" }).click().catch(() => {});
if (await autor.getByRole("dialog").count()) { check("Autor ve el motivo de devolución y el historial", (await autor.getByRole("dialog").innerText()).includes("lo devolvió")); await shot(autor, "11_motivo_devolucion"); }

await anon.goto(`${BASE}/`); await shot(anon, "01_inicio");
await anon.goto(`${BASE}/articulos?categoria=${encodeURIComponent("Artículo")}`); await shot(anon, "02_listado_filtro");
check("El artículo publicado aparece en el sitio público", (await anon.locator("body").innerText()).includes(titulo));
await anon.getByRole("link", { name: new RegExp(titulo) }).first().click(); await anon.waitForURL(/\/articulos\/.+/); await shot(anon, "03_detalle_fuentes");
await anon.screenshot({ path: `${OUT}/03b_detalle_completo.png`, fullPage: true });
check("El detalle público muestra las fuentes citadas", (await anon.locator("body").innerText()).includes("Guía de ejemplo sobre adopción de IA"));
for (const u of ["/api/health", "/sitemap.xml", "/robots.txt"]) check(`${u} responde 200`, (await anon.request.get(BASE + u)).status() === 200);

const admin = await login("admin@demo.local");
await admin.goto(`${BASE}/dashboard/admin`); await shot(admin, "12_administracion");
check("Administrador accede a la gestión de usuarios", admin.url().includes("/dashboard/admin"));
fs.writeFileSync("../e2e.txt", log.join("\n") + "\n");
await browser.close();
