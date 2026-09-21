import { chromium, type Locator, type Page } from "playwright";

const baseUrl = process.env.PRESENTATION_URL ?? "https://ecultivo.xyz";
const email = "floresstulio@gmail.com";
const password = "Ecultivo1.";
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const HUMAN_IDLE_MS = 15000;

async function waitForHumanIdle(page: Page) {
  while (true) {
    const remaining = await page.evaluate((idleMs) => {
      const last = Number((window as Window & { __presentationLastHumanActivity?: number }).__presentationLastHumanActivity ?? 0);
      return Math.max(0, idleMs - (Date.now() - last));
    }, HUMAN_IDLE_MS);
    if (remaining === 0) return;
    console.log(`Interacción humana detectada; reanudando en ${Math.ceil(remaining / 1000)} s de inactividad.`);
    await pause(Math.min(1000, remaining));
  }
}

async function automated(page: Page, action: () => Promise<void>) {
  await page.evaluate(() => {
    (window as Window & { __presentationAutomation?: boolean }).__presentationAutomation = true;
  });
  try {
    await action();
  } finally {
    await page.evaluate(() => {
      const state = window as Window & { __presentationAutomation?: boolean; __presentationLastHumanActivity?: number };
      state.__presentationAutomation = false;
      state.__presentationLastHumanActivity = 0;
    });
  }
}

async function clickAutomated(page: Page, locator: Locator, force = false) {
  await automated(page, async () => {
    await locator.click(force ? { force: true } : undefined);
  });
}

async function scrollPage(page: Page, seconds: number) {
  const totalHeight = await page.evaluate("document.body.scrollHeight - window.innerHeight") as number;
  const viewportHeight = await page.evaluate("window.innerHeight") as number;
  const increment = Math.max(260, Math.round(viewportHeight * 0.72));
  let position = 0;

  while (position < totalHeight) {
    position = Math.min(position + increment, totalHeight);
    await automated(page, async () => {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), position);
    });
    await pause(Math.max(1400, seconds * 1000 / Math.max(1, Math.ceil(totalHeight / increment))));
    await waitForHumanIdle(page);
  }
}

async function pauseAtTop(page: Page, seconds: number) {
  await page.evaluate("window.scrollTo(0, 0)");
  await pause(seconds * 2000);
}

async function jumpToSection(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.waitFor({ state: "attached" });
  await target.evaluate((element) => {
    window.scrollTo({ top: (element as HTMLElement).offsetTop, behavior: "auto" });
  });
}

async function scrollUntilSection(page: Page, selector: string, seconds: number) {
  const target = page.locator(selector).first();
  await target.waitFor({ state: "attached" });
  const targetTop = await target.evaluate((element) => (element as HTMLElement).offsetTop);
  const viewportHeight = await page.evaluate("window.innerHeight") as number;
  const increment = Math.max(260, Math.round(viewportHeight * 0.72));
  let position = await page.evaluate("window.scrollY") as number;
  const steps = Math.max(1, Math.ceil(Math.max(0, targetTop - position) / increment));

  for (let step = 0; step < steps; step += 1) {
    position = Math.min(position + increment, targetTop);
    await automated(page, async () => {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), position);
    });
    await pause(Math.max(650, seconds * 1000 / steps));
    await waitForHumanIdle(page);
  }
}

async function placeBelowNavbar(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.waitFor({ state: "visible" });
    await automated(page, async () => {
      await target.evaluate((element) => {
      const navbar = document.querySelector("header");
      const navbarHeight = navbar?.getBoundingClientRect().height ?? 72;
      const top = window.scrollY + element.getBoundingClientRect().top - navbarHeight - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      });
    });
}

async function stayAndScroll(page: Page, topSeconds: number, scrollSeconds: number, bottomSeconds: number) {
  await pauseAtTop(page, topSeconds);
  await scrollPage(page, scrollSeconds);
  await pause(bottomSeconds * 1000);
}

async function clickLink(page: Page, href: string) {
  const link = page.locator(`a[href="${href}"]`).first();
  if (await link.count()) {
    await clickAutomated(page, link);
    await page.waitForLoadState("domcontentloaded").catch(() => undefined);
  } else {
    await page.goto(`${baseUrl}${href}`, { waitUntil: "domcontentloaded" });
  }
}

async function logoutIfAuthenticated(page: Page) {
  await page.goto(`${baseUrl}/home`, { waitUntil: "domcontentloaded" });
  const logoutButton = page.getByRole("button", { name: /cerrar sesión/i });
  if (await logoutButton.isVisible().catch(() => false)) {
    await clickAutomated(page, logoutButton);
    await page.waitForURL(/\/login/, { timeout: 15000 });
  }
}

async function showModels(page: Page) {
  await placeBelowNavbar(page, 'text=Más Vendido');
  await pause(900);
  const detailsButtons = page.getByRole("button", { name: "Detalles" });
  const count = await detailsButtons.count();

  for (let index = 0; index < count; index += 1) {
    await clickAutomated(page, detailsButtons.nth(index));
    await pause(1800);

    await page.waitForSelector("model-viewer", { state: "attached", timeout: 10000 }).catch(() => undefined);

    // Completa 360° en horizontal y alterna vistas bajas, frontales y elevadas.
    const angles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
    const elevations = [52, 68, 84, 68, 48, 68, 88, 68, 52];
    for (let index = 0; index < angles.length; index += 1) {
      const orbit = `${angles[index]}deg ${elevations[index]}deg 125%`;
      await page.evaluate(`document.querySelector('model-viewer')?.setAttribute('camera-orbit', '${orbit}')`);
      await pause(500);
    }

    await clickAutomated(page, page.getByRole("button", { name: /cerrar visor 3d/i })).catch(() => page.keyboard.press("Escape"));
    await pause(1200);
  }
}

async function runCycle() {
  const browser = await chromium.launch({ headless: false, args: ["--start-maximized"] });
  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const state = window as Window & {
      __presentationAutomation?: boolean;
      __presentationLastHumanActivity?: number;
    };
    state.__presentationLastHumanActivity = 0;
    const markHumanActivity = () => {
      if (!state.__presentationAutomation) {
        state.__presentationLastHumanActivity = Date.now();
      }
    };
    ["mousemove", "keydown", "pointerdown", "wheel", "touchstart"].forEach((eventName) => {
      window.addEventListener(eventName, markHumanActivity, { passive: true });
    });
  });

  while (true) {
    await waitForHumanIdle(page);
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await pauseAtTop(page, 10);
    await jumpToSection(page, "#como-funciona");
    await pause(5000);
    await scrollUntilSection(page, "#diseños", 7);
    await showModels(page);
    await pause(1000);

    if (!email || !password) {
      throw new Error("Faltan PRESENTATION_EMAIL y PRESENTATION_PASSWORD. Define ambas variables para entrar a la app.");
    }

    // Limpia cualquier cookie de sesión que haya quedado si el ciclo anterior
    // se interrumpió antes de ejecutar su logout final.
    await logoutIfAuthenticated(page);
    await page.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" });
    await page.locator('input[type="email"]').waitFor({ state: "visible", timeout: 15000 });
    await automated(page, async () => {
      await page.locator('input[type="email"]').pressSequentially(email, { delay: 90 });
      await page.locator('input[type="password"]').pressSequentially(password, { delay: 90 });
    });
    await pause(1000);
    await clickAutomated(page, page.getByRole("button", { name: /iniciar sesión/i }));
    await page.waitForURL(/\/home/, { timeout: 15000 });
    console.log("Sesión iniciada; comenzando recorrido de la app.");

    // Pausa en la tercera escena y conversación breve con el chatbot.
    await pause(8000);
    const chatbotLauncher = page.locator('[aria-label="Abrir chat"]').first();
    await chatbotLauncher.waitFor({ state: "visible", timeout: 10000 });
    // La bolita tiene una animación continua; forzamos el clic para que
    // Playwright no espere a que termine una animación que nunca termina.
    await pause(900);
    await clickAutomated(page, chatbotLauncher, true);
    const chatInput = page.locator('input[placeholder="Escribe un mensaje..."]').first();
    await automated(page, async () => {
      await chatInput.pressSequentially("¿Cómo va mi planta?", { delay: 35 });
    });
    await clickAutomated(page, page.getByRole("button", { name: /enviar/i })).catch(async () => {
      await chatInput.press("Enter");
    });
    await pause(1000);

    // Abrir la primera tarjeta y mantener el detalle visible durante 10 segundos.
    const detailLink = page.getByRole("link", { name: /ver detalles/i }).first();
    await detailLink.waitFor({ state: "visible", timeout: 20000 }).catch(() => {
      throw new Error("La sesión inició, pero no apareció la primera tarjeta con el enlace 'Ver Detalles' en /home. Verifica que la cuenta tenga un dispositivo registrado.");
    });
    await clickAutomated(page, detailLink);
    await page.waitForLoadState("domcontentloaded").catch(() => undefined);
    await placeBelowNavbar(page, 'text=Temperatura del Aire');
    await pause(15000);

    const historyLink = page.getByRole("link", { name: /ver historial/i }).first();
    if (await historyLink.count()) {
      await clickAutomated(page, historyLink);
      await page.waitForLoadState("domcontentloaded").catch(() => undefined);
    } else {
      const deviceId = new URL(page.url()).pathname.split("/")[2];
      if (!deviceId) throw new Error("No se pudo identificar el dispositivo para abrir sus analíticas.");
      await page.goto(`${baseUrl}/planta/${deviceId}/analytics`, { waitUntil: "domcontentloaded" });
    }

    await pauseAtTop(page, 2);
    await scrollPage(page, 10);

    // Cierra la sesión antes de reiniciar el ciclo para que el siguiente
    // ciclo vuelva a ejecutar el login desde cero.
    await logoutIfAuthenticated(page);

    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await pauseAtTop(page, 10);
  }
}

runCycle().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
