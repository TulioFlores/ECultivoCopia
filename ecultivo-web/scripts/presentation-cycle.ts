import { chromium, type Page } from "playwright";

const baseUrl = process.env.PRESENTATION_URL ?? "https://ecultivo.xyz";
const email = "floresstulio@gmail.com";
const password = "Ecultivo1.";
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function scrollPage(page: Page, seconds: number) {
  const totalHeight = await page.evaluate("document.body.scrollHeight - window.innerHeight") as number;
  const viewportHeight = await page.evaluate("window.innerHeight") as number;
  const increment = Math.max(260, Math.round(viewportHeight * 0.72));
  let position = 0;

  while (position < totalHeight) {
    position = Math.min(position + increment, totalHeight);
    await page.evaluate(`window.scrollTo({ top: ${position}, behavior: 'smooth' })`);
    await pause(Math.max(1400, seconds * 1000 / Math.max(1, Math.ceil(totalHeight / increment))));
  }
}

async function pauseAtTop(page: Page, seconds: number) {
  await page.evaluate("window.scrollTo(0, 0)");
  await pause(seconds * 1000);
}

async function stayAndScroll(page: Page, topSeconds: number, scrollSeconds: number, bottomSeconds: number) {
  await pauseAtTop(page, topSeconds);
  await scrollPage(page, scrollSeconds);
  await pause(bottomSeconds * 1000);
}

async function clickLink(page: Page, href: string) {
  const link = page.locator(`a[href="${href}"]`).first();
  if (await link.count()) {
    await link.click();
    await page.waitForLoadState("domcontentloaded").catch(() => undefined);
  } else {
    await page.goto(`${baseUrl}${href}`, { waitUntil: "domcontentloaded" });
  }
}

async function showModels(page: Page) {
  await page.locator("#diseños").scrollIntoViewIfNeeded();
  await pause(2000);
  const detailsButtons = page.getByRole("button", { name: "Detalles" });
  const count = await detailsButtons.count();

  for (let index = 0; index < count; index += 1) {
    await detailsButtons.nth(index).click();
    await pause(3500);

    await page.waitForSelector("model-viewer", { state: "attached", timeout: 10000 }).catch(() => undefined);

    // Gira el model-viewer casi 360 grados, con pausas para apreciar cada vista.
    for (const angle of [25, 70, 115, 160, 205, 250, 295, 340, 385]) {
      const orbit = `${angle}deg 65deg 125%`;
      await page.evaluate(`document.querySelector('model-viewer')?.setAttribute('camera-orbit', '${orbit}')`);
      await pause(1300);
    }

    await page.getByRole("button", { name: /cerrar visor 3d/i }).click().catch(() => page.keyboard.press("Escape"));
    await pause(1200);
  }
}

async function runCycle() {
  const browser = await chromium.launch({ headless: false, args: ["--start-maximized"] });
  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();

  while (true) {
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await pauseAtTop(page, 10);
    await scrollPage(page, 8);
    await showModels(page);
    await pause(2000);

    if (!email || !password) {
      throw new Error("Faltan PRESENTATION_EMAIL y PRESENTATION_PASSWORD. Define ambas variables para entrar a la app.");
    }

    await page.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" });
    await page.locator('input[type="email"]').pressSequentially(email, { delay: 90 });
    await page.locator('input[type="password"]').pressSequentially(password, { delay: 90 });
    await pause(1000);
    await page.getByRole("button", { name: /iniciar sesión/i }).click();
    await page.waitForURL(/\/home/, { timeout: 15000 });
    console.log("Sesión iniciada; comenzando recorrido de la app.");
    await stayAndScroll(page, 6, 10, 6);

    // Abrir el detalle de la primera tarjeta y recorrerlo.
    const detailLink = page.getByRole("link", { name: /ver detalles/i }).first();
    if (await detailLink.count()) {
      await detailLink.click();
      await page.waitForLoadState("domcontentloaded").catch(() => undefined);
      await stayAndScroll(page, 12, 10, 8);

      const historyLink = page.getByRole("link", { name: /ver historial/i }).first();
      if (await historyLink.count()) {
        await historyLink.click();
        await page.waitForLoadState("domcontentloaded").catch(() => undefined);
      } else {
        const deviceId = new URL(page.url()).pathname.split("/")[2];
        await page.goto(`${baseUrl}/planta/${deviceId}/analytics`, { waitUntil: "domcontentloaded" });
      }

      await stayAndScroll(page, 8, 12, 8);
    }

    // Recorrer notificaciones y perfil mediante las rutas reales.
    await clickLink(page, "/notifications");
    await stayAndScroll(page, 8, 10, 8);
    await clickLink(page, "/profile");
    await stayAndScroll(page, 8, 10, 8);
    await clickLink(page, "/home");
    await pause(4000);
  }
}

runCycle().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
