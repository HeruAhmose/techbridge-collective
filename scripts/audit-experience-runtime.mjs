import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";

// Verify full-resolution masters in the build before starting the browser.
const photoDir = "dist/public/photography";
const photoSources = JSON.parse(
  await fs.readFile(`${photoDir}/sources.json`, "utf8")
);
const photoCredits = await fs.readFile(`${photoDir}/credits.html`, "utf8");
for (const [name, record] of Object.entries(photoSources)) {
  const filename = `${name}-3840.webp`;
  const digest = createHash("sha256")
    .update(await fs.readFile(`${photoDir}/${filename}`))
    .digest("hex");
  if (
    photoCredits.split(`href="${filename}"`).length !== 2 ||
    record.sourcePixels[0] < 3840 ||
    record.sourcePixels[1] < 2160 ||
    digest !== record.delivery[3840].sha256
  )
    throw new Error(`Invalid full-resolution photograph contract: ${name}`);
}

const PORT = 4187;
const BASE = `http://127.0.0.1:${PORT}`;
const CDP_HTTP = "http://127.0.0.1:9237";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitFor(url, attempts = 80) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch {}
    await sleep(250);
  }
  throw new Error(`timeout waiting for ${url}`);
}

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
  }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", event => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const pending = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error
          ? pending.reject(new Error(JSON.stringify(msg.error)))
          : pending.resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out`));
      }, 12000);
      this.pending.set(id, {
        resolve: value => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: error => {
          clearTimeout(timer);
          reject(error);
        },
      });
      try {
        this.ws.send(JSON.stringify({ id, method, params }));
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(error);
      }
    });
  }
  async eval(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description ||
          result.exceptionDetails.text ||
          "Runtime.evaluate failed"
      );
    }
    return result.result.value;
  }
  close() {
    for (const request of this.pending.values()) {
      request.reject(new Error("CDP connection closed"));
    }
    this.pending.clear();
    this.ws?.close();
  }
}

// Serialize a JavaScript function, not a hand-quoted JavaScript expression,
// so invalid selector quoting fails at parse time rather than in Chromium.
function readCrossing() {
  const path = location.pathname;
  const documentState = document.readyState;
  if (
    !document.documentElement ||
    documentState !== "complete" ||
    path !== "/about"
  ) {
    return { ready: false, path, documentState };
  }
  const figure = document.querySelector('[data-tb-crossing="r19"]');
  const image = figure?.querySelector("img");
  const caption = figure?.querySelector("figcaption");
  if (image && (!image.complete || !image.naturalWidth)) {
    figure.scrollIntoView({ block: "center", behavior: "instant" });
  }
  const geometry = {
    viewportWidth: innerWidth,
    viewportHeight: innerHeight,
    imagePresent: Boolean(image),
    imageComplete: Boolean(image?.complete),
    captionPresent: Boolean(caption),
  };
  if (!image?.complete || !image.naturalWidth || !caption) {
    return { ready: false, path, documentState, ...geometry };
  }
  const imageRect = image.getBoundingClientRect();
  const captionRect = caption.getBoundingClientRect();
  const pilot = figure.closest("section")?.textContent ?? "";
  const viaduct = document.querySelector(
    "[data-editorial-hero] .about-crossing-plate img"
  );
  const credit = document.querySelector(
    "[data-editorial-hero] .about-crossing-plate figcaption a"
  );
  return {
    ready: true,
    path,
    documentState,
    ...geometry,
    source: new URL(image.currentSrc).pathname,
    width: image.naturalWidth,
    height: image.naturalHeight,
    ratio: imageRect.width / imageRect.height,
    disclosure:
      caption.textContent.includes("AI-generated imagined pilot scene") &&
      caption.textContent.includes("measured impact"),
    overflow:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
    sound: document.querySelector("[data-techbridge-sound]")?.dataset
      .techbridgeSound,
    captionVisible: captionRect.width > 0 && captionRect.height > 0,
    retainedPhotography: Boolean(
      viaduct?.complete &&
      viaduct.naturalWidth > 0 &&
      /\/photography\/viaduct-(960|1920|3840)[.]webp$/.test(
        new URL(viaduct.currentSrc).pathname
      ) &&
      getComputedStyle(viaduct).objectFit === "contain" &&
      credit?.getAttribute("href") === "/photography/credits.html#viaduct" &&
      credit.textContent.includes("Adam Chivers") &&
      credit.textContent.includes("CC BY-SA 4.0") &&
      Boolean(
        document.querySelector(
          '[data-editorial-hero] .about-crossing-plate figcaption a[href="https://heruahmose.github.io/trai-portfolio/photography/story.html#viaduct"]'
        )
      )
    ),
    retainedTribute: Boolean(
      document.querySelector('img[alt="Horace King, master bridge builder"]')
    ),
    pilotQualified:
      pilot.includes("contingent on funding and a host agreement") &&
      pilot.includes("No TechBridge hub is open."),
  };
}

const crossing = await fs.readFile(
  "dist/public/images/techbridge/techbridge-crossing-r19.webp"
);
if (
  crossing.length !== 244984 ||
  createHash("sha256").update(crossing).digest("hex") !==
    "73b0080e94aa88836a47ed5d8ca17cd070235182b72b276728d118ee88b56146"
) {
  throw new Error("built Crossing artwork identity mismatch");
}

for (const [width, expected] of [
  [960, "6ca946045e00c936364eeed705d84209104049fb27427f846adbb6e0ef38860a"],
  [3840, "e198a316817775109aa6a15f2680ebd66070e52481dc0e2a20faeaf20d4b174b"],
]) {
  const bytes = await fs.readFile(
    `dist/public/photography/viaduct-${width}.webp`
  );
  if (createHash("sha256").update(bytes).digest("hex") !== expected) {
    throw new Error(`built Viaduct photograph identity mismatch at ${width}px`);
  }
}

const server = spawn(process.execPath, ["dist/index.js"], {
  env: { ...process.env, NODE_ENV: "production", PORT: String(PORT) },
  stdio: "ignore",
});
let cdp;

try {
  await waitFor(`${BASE}/`);
  await waitFor(`${CDP_HTTP}/json/version`);
  const targets = await (await fetch(`${CDP_HTTP}/json/list`)).json();
  const target = targets.find(item => item.type === "page");
  if (!target?.webSocketDebuggerUrl) throw new Error("no Chrome page target");

  cdp = new CDP(target.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const Native = window.AudioContext || window.webkitAudioContext;
      window.__tbAudioProbe = { contexts: 0, oscillators: 0 };
      if (!Native) return;
      const Wrapped = new Proxy(Native, {
        construct(Target, args) {
          const ctx = new Target(...args);
          window.__tbAudioProbe.contexts += 1;
          const createOscillator = ctx.createOscillator.bind(ctx);
          ctx.createOscillator = (...oscArgs) => {
            window.__tbAudioProbe.oscillators += 1;
            return createOscillator(...oscArgs);
          };
          return ctx;
        }
      });
      window.AudioContext = Wrapped;
      if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
    })();`,
  });

  await cdp.send("Page.navigate", { url: `${BASE}/` });
  await sleep(1200);
  await cdp.eval(
    `sessionStorage.setItem("techbridge:intro-seen:v2", "1"); location.reload(); true`
  );
  await sleep(1500);

  const initial = await cdp.eval(`(() => {
    const button = document.querySelector('[data-techbridge-sound]');
    return {
      state: button?.dataset.techbridgeSound,
      pressed: button?.getAttribute('aria-pressed'),
      probe: window.__tbAudioProbe,
      favicon: document.querySelector('link[rel~="icon"]')?.href || null
    };
  })()`);
  if (initial.state !== "off" || initial.pressed !== "false") {
    throw new Error(
      `sound control not truthfully off: ${JSON.stringify(initial)}`
    );
  }
  if (initial.probe.contexts !== 0 || initial.probe.oscillators !== 0) {
    throw new Error(
      `audio initialized before opt-in: ${JSON.stringify(initial.probe)}`
    );
  }
  if (!initial.favicon || !initial.favicon.endsWith("/favicon.svg")) {
    throw new Error(`favicon binding missing: ${initial.favicon}`);
  }

  await cdp.eval(
    `document.querySelector('[data-techbridge-sound]')?.click(); true`
  );
  await sleep(160);
  const waveformBefore = await cdp.eval(
    `getComputedStyle(document.querySelector('[data-techbridge-sound] > div > div')).height`
  );
  await sleep(230);
  const waveformAfter = await cdp.eval(
    `getComputedStyle(document.querySelector('[data-techbridge-sound] > div > div')).height`
  );
  const enabled = await cdp.eval(`(() => ({
    state: document.querySelector('[data-techbridge-sound]')?.dataset.techbridgeSound,
    probe: window.__tbAudioProbe
  }))()`);
  if (
    enabled.state !== "on" ||
    enabled.probe.contexts < 1 ||
    enabled.probe.oscillators < 1
  ) {
    throw new Error(
      `explicit opt-in did not activate audible Web Audio: ${JSON.stringify(enabled)}`
    );
  }
  if (waveformBefore === waveformAfter) {
    throw new Error(
      `enabled waveform did not visibly animate: ${waveformBefore} -> ${waveformAfter}`
    );
  }

  const beforeHK = enabled.probe.oscillators;
  await cdp.eval(
    `document.querySelector('[data-hk-launcher="true"]')?.click(); true`
  );
  await sleep(350);
  const afterHK = await cdp.eval(`window.__tbAudioProbe.oscillators`);
  if (afterHK <= beforeHK) {
    throw new Error(
      `H.K. interaction did not schedule SFX: ${beforeHK} -> ${afterHK}`
    );
  }

  await cdp.eval(
    `document.querySelector('[data-techbridge-sound]')?.click(); true`
  );
  await sleep(350);
  const mutedBefore = await cdp.eval(`window.__tbAudioProbe.oscillators`);
  await cdp.eval(
    `document.querySelector('[data-hk-launcher="true"]')?.click(); true`
  );
  await sleep(300);
  const mutedAfter = await cdp.eval(`window.__tbAudioProbe.oscillators`);
  if (mutedAfter !== mutedBefore) {
    throw new Error(
      `mute failed to suppress SFX: ${mutedBefore} -> ${mutedAfter}`
    );
  }

  const imageState = await cdp.eval(`(() => ({
    broken: [...document.images]
      .filter(image => image.complete && image.naturalWidth === 0)
      .map(image => image.src),
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }))()`);
  if (imageState.broken.length) {
    throw new Error(`broken images: ${imageState.broken.join(", ")}`);
  }
  if (imageState.overflow > 1) {
    throw new Error(`horizontal overflow: ${imageState.overflow}px`);
  }

  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await cdp.eval(
    `sessionStorage.removeItem("techbridge:intro-seen:v2"); location.reload(); true`
  );
  await sleep(1400);
  const reduced = await cdp.eval(`(() => ({
    media: matchMedia('(prefers-reduced-motion: reduce)').matches,
    remembered: sessionStorage.getItem('techbridge:intro-seen:v2'),
    soundState: document.querySelector('[data-techbridge-sound]')?.dataset.techbridgeSound,
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }))()`);
  if (
    !reduced.media ||
    reduced.remembered !== "1" ||
    reduced.soundState !== "off" ||
    reduced.overflow > 1
  ) {
    throw new Error(
      `reduced-motion contract failed: ${JSON.stringify(reduced)}`
    );
  }

  const crossingEvidence = [];
  const saveCrossingEvidence = () =>
    fs.writeFile(
      "techbridge-crossing-evidence.json",
      JSON.stringify(crossingEvidence, null, 2)
    );
  for (const viewport of [
    { name: "desktop", width: 1440, height: 1000 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const state = { ...viewport, phase: "start", outcome: "running" };
    crossingEvidence.push(state);
    await saveCrossingEvidence();
    try {
      state.phase = "viewport";
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.name === "mobile",
      });
      state.phase = "navigate";
      const navigation = await cdp.send("Page.navigate", {
        url: BASE + "/about",
      });
      if (navigation.errorText) throw new Error(navigation.errorText);
      state.phase = "readiness";
      let evidence = { ready: false };
      const deadline = Date.now() + 12000;
      for (let attempt = 0; attempt < 80 && Date.now() < deadline; attempt++) {
        await sleep(150);
        state.attempts = attempt + 1;
        try {
          evidence = await cdp.eval(`(${readCrossing.toString()})()`);
          state.readiness = evidence;
          if (evidence.ready) break;
        } catch (error) {
          if (
            !/context.*(destroyed|not found)|cannot find context/i.test(
              error.message
            )
          )
            throw error;
          state.transientNavigationError = error.message.slice(0, 200);
        }
      }
      if (!evidence.ready)
        throw new Error("Crossing image or caption not ready");
      Object.assign(state, evidence, {
        width: viewport.width,
        height: viewport.height,
        nativeWidth: evidence.width,
        nativeHeight: evidence.height,
      });
      await saveCrossingEvidence();

      state.phase = "viewport capture";
      const capture = await cdp.send("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });
      await fs.writeFile(
        "techbridge-crossing-" + viewport.name + ".png",
        Buffer.from(capture.data, "base64")
      );
      state.phase = "caption hit test";
      await cdp.eval(
        `document.querySelector('[data-tb-crossing="r19"] figcaption')?.scrollIntoView({block:"center",behavior:"instant"}); true`
      );
      await sleep(400);
      const clear = await cdp.eval(`(() => {
        const label = document.querySelector('[data-tb-crossing="r19"] figcaption');
        if (!label) return false;
        const r = label.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && [.2,.5,.8].every(f => label.contains(document.elementFromPoint(r.left+r.width*f,r.top+r.height/2)));
      })()`);
      state.captionClear = clear;
      state.phase = "detail capture";
      const detail = await cdp.send("Page.captureScreenshot", {
        format: "png",
        captureBeyondViewport: false,
      });
      await fs.writeFile(
        "techbridge-crossing-" + viewport.name + "-detail.png",
        Buffer.from(detail.data, "base64")
      );
      state.phase = "contract";
      if (
        evidence.source !== "/images/techbridge/techbridge-crossing-r19.webp" ||
        evidence.viewportWidth !== viewport.width ||
        evidence.viewportHeight !== viewport.height ||
        evidence.width !== 1672 ||
        evidence.height !== 941 ||
        Math.abs(evidence.ratio - 1672 / 941) > 0.01 ||
        !evidence.disclosure ||
        !evidence.captionVisible ||
        !evidence.retainedPhotography ||
        !evidence.retainedTribute ||
        !evidence.pilotQualified ||
        !clear ||
        evidence.overflow > 1 ||
        evidence.sound !== "off"
      ) {
        throw new Error("Crossing visual contract failed");
      }
      state.outcome = "passed";
    } catch (error) {
      state.outcome = "failed";
      state.failure = String(error.message ?? error).slice(0, 600);
      throw new Error(
        `Crossing ${viewport.name} ${state.phase}: ${state.failure}; evidence: ${JSON.stringify(state)}`,
        { cause: error }
      );
    } finally {
      await saveCrossingEvidence();
    }
  }

  const scenarioChecks = [];
  const homeLandmarkChecks = [];
  const privacyCues = [
    "never a password",
    "keeps no copies",
    "without accessing medical records",
    "outcome of the housing application is not yet known",
    "submission has not yet been verified",
  ];
  for (const width of [320, 390, 1440]) {
    const mobile = width < 500;
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 320 ? 568 : 900,
      deviceScaleFactor: 1,
      mobile,
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
    await cdp.send("Page.navigate", { url: BASE + "/" });
    for (let n = 0; n < 60; n++) {
      if (
        await cdp
          .eval(
            "document.querySelectorAll('[data-scenario-choice]').length===5"
          )
          .catch(() => false)
      )
        break;
      await sleep(100);
    }
    if (
      !(await cdp.eval(
        "document.body.innerText.includes('Adapted casebook exercises, not TechBridge service records.')"
      ))
    )
      throw Error("Scenario disclosure missing");
    const landmark = await cdp.eval(`(() => {
      const main = document.querySelector("main#techbridge-main");
      const title = document.getElementById("techbridge-home-title");
      const footer = document.querySelector("footer");
      const launcher = document.querySelector('[data-hk-launcher="true"]');
      return {
        one: document.querySelectorAll('main,[role="main"]').length === 1,
        named: !!main && main.getAttribute("aria-labelledby") === title?.id,
        heading: !!main && !!title && main.contains(title),
        cases: !!main && main.querySelectorAll("[data-scenario-choice]").length === 5,
        chromeOutside: !!main && !!footer && !main.contains(footer) &&
          !!launcher && !main.contains(launcher) &&
          !!document.querySelector("nav") && !main.contains(document.querySelector("nav")),
        visible: !!main && main.getBoundingClientRect().height > 0
      };
    })()`);
    if (Object.values(landmark).some(value => !value)) {
      throw Error(
        "Home main landmark " + width + " " + JSON.stringify(landmark)
      );
    }
    homeLandmarkChecks.push({ width, ...landmark });
    for (let i = 0; i < 5; i++) {
      await cdp.eval(
        `(() => {const b=document.querySelectorAll('[data-scenario-choice]')[${i}];b.focus({preventScroll:true});b.scrollIntoView({block:"center",behavior:"instant"});})()`
      );
      await sleep(350);
      const point = await cdp.eval(
        `(() => {const r=document.querySelectorAll('[data-scenario-choice]')[${i}].getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`
      );
      if (mobile) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [point],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      } else {
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key: " ",
          code: "Space",
          windowsVirtualKeyCode: 32,
        });
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: " ",
          code: "Space",
          windowsVirtualKeyCode: 32,
        });
      }
      await sleep(400);
      const state = await cdp.eval(
        `(() => {const b=document.querySelectorAll('[data-scenario-choice]')[${i}],d=document.getElementById(b.getAttribute('aria-controls')),r=b.getBoundingClientRect();return {opened:b.getAttribute('aria-expanded')==='true',focus:document.activeElement===b,copy:d.innerText,sections:d.querySelectorAll("dt").length,one:document.querySelectorAll('[data-scenario-choice][aria-expanded=true]').length===1,fit:r.left>=0&&r.right<=innerWidth+1&&b.offsetHeight>=44&&document.documentElement.scrollWidth<=innerWidth+1,silent:window.__tbAudioProbe.contexts===0&&window.__tbAudioProbe.oscillators===0}})()`
      );
      if (
        !state.opened ||
        (!mobile && !state.focus) ||
        !state.one ||
        !state.fit ||
        !state.silent ||
        state.sections !== 4 ||
        !state.copy.includes(privacyCues[i])
      )
        throw Error(
          "Scenario " + width + "/" + i + " " + JSON.stringify(state)
        );
    }
    if (
      !(await cdp.eval(
        "document.querySelector('[data-scenario-choice=Keisha]').innerText.includes('Resolved — session task')"
      ))
    )
      throw Error(
        "SPAN training outcome must distinguish the guided session task from final FAFSA submission"
      );
    scenarioChecks.push({ width, scenarios: 5, privacyCues: true });
  }
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  console.log("TECHBRIDGE_SCENARIO_PRIVACY=PASS (15 native inputs)");
  console.log(
    "TECHBRIDGE_HOME_MAIN_LANDMARK=PASS (3 viewports; 15 native inputs)"
  );
  // Start an independent fresh-home portal audit after the original checks.
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  const companionHome = new URL("/", BASE).href;
  const companionNavigation = await cdp.send("Page.navigate", {
    url: companionHome,
  });
  if (companionNavigation?.errorText)
    throw new Error("Companion audit home navigation failed");
  let companionPortalReady = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      companionPortalReady = await cdp.eval(`(() => {
        if (location.href !== ${JSON.stringify(companionHome)}) return false;
        if (document.querySelector('dialog[open] .trai-v5-companions')) return true;
        const launcher = document.querySelector('.trai-v5-launcher');
        if (launcher && !document.querySelector('dialog[open]')) launcher.click();
        return !!document.querySelector('dialog[open] .trai-v5-companions');
      })()`);
    } catch {}
    if (companionPortalReady) break;
    await sleep(125);
  }
  if (!companionPortalReady)
    throw new Error("Companion audit portal did not open");
  // R01 companion links: exercise actual hosted Chromium DOM and native keyboard activation.
  // Deliberately prevent the final navigation in this audit only, after checking
  // whether application handlers intercepted it. No production endpoint is invoked.
  const companionExpected = [
    {
      id: "nu-ta-meri",
      label: "Nu Ta Meri · Meridian arrival",
      url: "https://heruahmose.github.io/trai-portfolio/nu-ta-meri/#meridian-arrival",
    },
    {
      id: "trai-coin",
      label: "TRAI Coin · Decision ledger",
      url: "https://heruahmose.github.io/trai-portfolio/trai-coin/#decision-ledger",
    },
    {
      id: "aether-public-lab",
      label: "Aether Genesis · Public resonance lab",
      url: "https://heruahmose.github.io/trai-portfolio/research/#aether-resonance-lab",
    },
    {
      id: "living-blueprint",
      label: "The Living Blueprint · Venture directory",
      url: "https://heruahmose.github.io/trai-portfolio/studio/index.html#ventures",
    },
  ];
  const companionResults = [];
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  for (const width of [320, 390, 1440]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 320 ? 568 : width === 390 ? 844 : 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const links = await cdp.eval(
      `Array.from(document.querySelectorAll('dialog[open] .trai-v5-companions a')).map(a => ({id:a.dataset.traiEstateId,label:a.textContent,url:a.getAttribute('href')}))`
    );
    if (JSON.stringify(links) !== JSON.stringify(companionExpected))
      throw new Error(
        "Estate companion identity mismatch at " +
          width +
          ": " +
          JSON.stringify(links)
      );
    for (const item of companionExpected) {
      const rect = await cdp.eval(`(() => {
        const a = document.querySelector('dialog[open] .trai-v5-companions a[data-trai-estate-id="' + ${JSON.stringify(item.id)} + '"]');
        a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}); a.focus({preventScroll:true});
        const r = a.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        window.__companionActivation = null;
        a.addEventListener('click',event=>{
          window.__companionActivation={trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,href:a.getAttribute('href')};
          event.preventDefault();
        },{once:true});
        return {focus:document.activeElement===a,hit:hit===a||a.contains(hit),width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+2};
      })()`);
      if (
        !rect.focus ||
        !rect.hit ||
        rect.height < 43 ||
        rect.width <= 0 ||
        rect.left < -1 ||
        rect.right > rect.viewport + 2 ||
        rect.overflow
      )
        throw new Error(
          "Estate companion focus/reflow failure " +
            width +
            " " +
            item.id +
            ": " +
            JSON.stringify(rect)
        );
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      const activation = await cdp.eval(`window.__companionActivation`);
      if (
        !activation?.trusted ||
        activation.defaultPrevented ||
        activation.href !== item.url
      )
        throw new Error(
          "Estate companion native activation was intercepted: " +
            JSON.stringify(activation)
        );
      companionResults.push({ width, id: item.id, rect, activation });
    }
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "TRAI_COMPANION_NATIVE_LINKS=PASS (12 trusted keyboard activations; 320/390/1440; reduced motion)",
    JSON.stringify(companionResults)
  );

  // A fixed mobile menu must scroll independently of the page on short screens.
  // Exercise every visible menu control and trusted CTA inputs without navigating externally.
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await sleep(400);
  const menuResults = [];
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sleep(400);
    const toggle = await cdp.eval(`(() => {
      if (document.querySelector('dialog[open]')) throw Error('Portal still open');
      const button = document.querySelector('button[aria-label="Toggle menu"]');
      const r = button.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      return { x, y, hit: button.contains(document.elementFromPoint(x,y)) };
    })()`);
    if (!toggle.hit) throw Error("Mobile menu toggle hit failure " + width);
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await sleep(950);
    const controls = await cdp.eval(`(() => {
      const menu = document.querySelector('button[aria-label="Toggle menu"]').closest('nav').nextElementSibling;
      const targets = [...menu.querySelectorAll('a[href],button')];
      return targets.map(a => {
        a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        a.focus({preventScroll:true});
        const r = a.getBoundingClientRect();
        const hit = a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        return {label:a.innerText||a.getAttribute('aria-label'),href:a.getAttribute('href'),hit,
          focus:document.activeElement===a,visible:r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1};
      });
    })()`);
    if (
      controls.length !== 9 ||
      controls.some(c => !c.hit || !c.focus || !c.visible)
    )
      throw Error(
        "Mobile menu control clipping " +
          width +
          "x" +
          height +
          ": " +
          JSON.stringify(controls)
      );
    const ctaPoint = await cdp.eval(`(() => {
      const menu = document.querySelector('button[aria-label="Toggle menu"]').closest('nav').nextElementSibling;
      const a = [...menu.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')==="https://calendly.com/aitconsult22/30min");
      a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      a.focus({preventScroll:true});
      const r = a.getBoundingClientRect();
      window.__menuCTA=[];
      a.addEventListener('click',event=>{
        window.__menuCTA.push({trusted:event.isTrusted,href:a.getAttribute('href')});
        event.preventDefault();
      });
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    })()`);
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
    });
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: ctaPoint.x,
      y: ctaPoint.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: ctaPoint.x,
      y: ctaPoint.y,
    });
    const activations = await cdp.eval("window.__menuCTA");
    if (
      activations.length !== 2 ||
      activations.some(
        a => !a.trusted || a.href !== "https://calendly.com/aitconsult22/30min"
      )
    )
      throw Error(
        "Mobile menu CTA activation failure " +
          width +
          ": " +
          JSON.stringify(activations)
      );
    menuResults.push({ width, height, controls, activations });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await sleep(500);
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "MOBILE_MENU_CONTROL_REACHABILITY=PASS",
    JSON.stringify(menuResults)
  );

  // The fixed launcher tooltip wrapper must never swallow page controls in
  // its transparent area. Exercise actual short-landscape pages while the
  // tooltip is present, plus the real interactive H.K. button.
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 844,
    height: 390,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const launcherClearance = [];
  for (const path of ["/get-help", "/host-a-hub", "/impact"]) {
    const url = new URL(path, BASE).href;
    const entered = await cdp.send("Page.navigate", { url });
    if (entered?.errorText)
      throw Error("Cannot load launcher clearance route " + path);
    let tooltipReady = false;
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        tooltipReady = await cdp.eval(`(() => {
          if (location.href !== ${JSON.stringify(url)}) return false;
          const k=document.querySelector('[data-hk-launcher]');
          const tooltip=k?.parentElement?.querySelector('.pointer-events-none.relative');
          return !!tooltip && getComputedStyle(tooltip).display!=='none' &&
            [...document.querySelectorAll('button')].some(a=>a.textContent.trim()==='Play chapter');
        })()`);
      } catch {}
      if (tooltipReady) break;
      await sleep(125);
    }
    if (!tooltipReady)
      throw Error("Launcher tooltip did not become visible " + path);
    const chapter = await cdp.eval(`(() => {
      const a=[...document.querySelectorAll('button')].find(a=>a.textContent.trim()==='Play chapter');
      a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      return true;
    })()`);
    if (!chapter) throw Error("Chapter control missing " + path);
    await sleep(300);
    const chapterPoint = await cdp.eval(`(() => {
      const a=[...document.querySelectorAll('button')].find(a=>a.textContent.trim()==='Play chapter');
      const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      const k=document.querySelector('[data-hk-launcher]');
      const tip=k.parentElement.querySelector('.pointer-events-none.relative');
      return {x,y,hit:a.contains(document.elementFromPoint(x,y)),tooltip:!!tip&&getComputedStyle(tip).display!=='none',wrapperPointer:getComputedStyle(k.parentElement).pointerEvents};
    })()`);
    if (
      !chapterPoint.hit ||
      !chapterPoint.tooltip ||
      chapterPoint.wrapperPointer !== "none"
    )
      throw Error(
        "Launcher blocks short-landscape page control " +
          path +
          ": " +
          JSON.stringify(chapterPoint)
      );
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: chapterPoint.x,
      y: chapterPoint.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: chapterPoint.x,
      y: chapterPoint.y,
    });
    await sleep(250);
    const expanded = await cdp.eval(
      `[...document.querySelectorAll('button')].some(a=>a.textContent.trim()==='Close opening'&&a.getAttribute('aria-expanded')==='true')`
    );
    if (!expanded)
      throw Error("Chapter did not expand through native pointer " + path);
    const launcher = await cdp.eval(`(() => {
      const k=document.querySelector('[data-hk-launcher]');
      const r=k.getBoundingClientRect();
      k.focus({preventScroll:true});
      return {hit:k.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),focus:document.activeElement===k,pointer:getComputedStyle(k).pointerEvents,expanded:k.getAttribute('aria-expanded')};
    })()`);
    if (
      !launcher.hit ||
      !launcher.focus ||
      launcher.pointer !== "auto" ||
      launcher.expanded !== "false"
    )
      throw Error(
        "Actual H.K. launcher lost input access " +
          path +
          ": " +
          JSON.stringify(launcher)
      );
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Enter",
      code: "Enter",
      text: "\r",
      unmodifiedText: "\r",
      windowsVirtualKeyCode: 13,
    });
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
    });
    await sleep(450);
    const dialogOpen = await cdp.eval(
      `document.querySelector('[data-hk-launcher]').getAttribute('aria-expanded')==='true' && !!document.querySelector('[role="dialog"][aria-label="H.K. Help Desk Architect"]')`
    );
    if (!dialogOpen) throw Error("H.K. keyboard launch failed " + path);
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
    });
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Escape",
      code: "Escape",
      windowsVirtualKeyCode: 27,
    });
    await sleep(450);
    const restored = await cdp.eval(
      `(() => {const k=document.querySelector('[data-hk-launcher]');return k.getAttribute('aria-expanded')==='false'&&document.activeElement===k;})()`
    );
    if (!restored) throw Error("H.K. focus not restored on Escape " + path);
    launcherClearance.push({
      path,
      chapterPoint,
      expanded,
      launcher,
      dialogOpen,
      restored,
    });
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "HK_LAUNCHER_POINTER_CLEARANCE=PASS",
    JSON.stringify(launcherClearance)
  );

  // Every mounted public route has one named main landmark, excluding
  // shared navigation/footer and the independent H.K. launcher.
  const routeLandmarks = [];
  const routeExpected = [
    ["/", "techbridge-home-title", true],
    ["/get-help", "techbridge-help-title", true],
    ["/host-a-hub", "techbridge-host-title", true],
    ["/impact", "techbridge-impact-title", true],
    ["/about", "techbridge-about-title", true],
    ["/dashboard", "techbridge-dashboard-title", true],
    ["/qa-unmatched-route", "techbridge-not-found-title", false],
  ];
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    for (const [path, headingId, expectFooter] of routeExpected) {
      const entered = await cdp.send("Page.navigate", {
        url: new URL(path, BASE).href,
      });
      if (entered?.errorText) throw Error("Landmark navigation failed " + path);
      let state;
      for (let attempt = 0; attempt < 80; attempt++) {
        try {
          state = await cdp.eval(`(() => {
            const heading=document.querySelector('h1');
            const main=[...document.querySelectorAll('main,[role=main]')];
            const named=main[0]?.getAttribute('aria-labelledby');
            const label=named?document.getElementById(named):null;
            return {path:location.pathname,heading:heading?.id,headingText:heading?.innerText,
              count:main.length,named,ownsHeading:!!heading&&main[0]?.contains(heading),
              namedByHeading:!!heading&&label===heading,ownsFooter:!!main[0]?.querySelector('footer'),
              ownsNavigation:!!document.querySelector('nav')&&!!main[0]?.contains(document.querySelector('nav')),
              ownsLauncher:!!main[0]?.querySelector('[data-hk-launcher]'),footers:document.querySelectorAll('footer').length,
              overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
              sound:[...document.querySelectorAll('button[aria-label*="sounds"]')].every(a=>a.getAttribute('aria-pressed')==='false')};
          })()`);
        } catch {}
        if (
          state?.path === path &&
          state.headingText &&
          state.heading === headingId
        )
          break;
        await sleep(125);
      }
      if (
        state?.path !== path ||
        state.heading !== headingId ||
        state.count !== 1 ||
        state.named !== headingId ||
        !state.ownsHeading ||
        !state.namedByHeading ||
        state.ownsFooter ||
        state.ownsNavigation ||
        state.ownsLauncher ||
        state.footers !== (expectFooter ? 1 : 0) ||
        state.overflow > 1 ||
        !state.sound
      )
        throw Error(
          "Named main landmark regression " +
            width +
            " " +
            path +
            ": " +
            JSON.stringify(state)
        );
      let chapter = null;
      if (
        ["/get-help", "/host-a-hub", "/impact", "/dashboard"].includes(path)
      ) {
        const p = await cdp.eval(`(() => {
          const a=[...document.querySelectorAll('button')].find(a=>a.textContent.trim()==='Play chapter');
          if(!a)return null;
          a.scrollIntoView({block:'center',behavior:'instant'});a.focus({preventScroll:true});
          const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
          return {x,y,hit:a.contains(document.elementFromPoint(x,y)),focus:document.activeElement===a};
        })()`);
        if (!p?.hit || !p.focus)
          throw Error("Chapter control lost focus or hit " + path);
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Enter",
          code: "Enter",
          text: "\r",
          unmodifiedText: "\r",
          windowsVirtualKeyCode: 13,
        });
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Enter",
          code: "Enter",
          windowsVirtualKeyCode: 13,
        });
        await sleep(250);
        chapter = await cdp.eval(`(() => {
          const a=[...document.querySelectorAll('button')].find(a=>a.textContent.trim()==='Close opening');
          return {expanded:a?.getAttribute('aria-expanded')==='true',focus:document.activeElement===a,
            within:!!a?.closest('main,[role=main]')};
        })()`);
        if (!chapter.expanded || !chapter.focus || !chapter.within)
          throw Error(
            "Chapter activation regression " +
              path +
              ": " +
              JSON.stringify(chapter)
          );
      }
      routeLandmarks.push({ width, height, path, state, chapter });
    }
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "TECHBRIDGE_ALL_ROUTE_MAIN_LANDMARKS=PASS",
    JSON.stringify(routeLandmarks)
  );

  const report = {
    routeLandmarks,
    launcherClearance,
    menuResults,
    companionResults,
    homeLandmarkChecks,
    scenarioChecks,
    crossingEvidence,
    initial,
    enabled,
    waveform: { before: waveformBefore, after: waveformAfter },
    hkSfx: { before: beforeHK, after: afterHK },
    mutedSfx: { before: mutedBefore, after: mutedAfter },
    imageState,
    reduced,
    failures: 0,
  };
  await fs.writeFile(
    "techbridge-experience-audit.json",
    JSON.stringify(report, null, 2)
  );
  console.log("TECHBRIDGE_EXPERIENCE_RUNTIME=PASS");
  console.log(JSON.stringify(report));
} finally {
  cdp?.close();
  if (!server.killed) server.kill("SIGTERM");
}
