/**
 * In-app help desk: the owner's own AI support agent (ranastudent/ai-support-agent-frontend),
 * embedded with its `embed.js` script. Nothing is loaded until the user presses "Help".
 *
 * Configure on the frontend service (build-time, NEXT_PUBLIC_*):
 *   NEXT_PUBLIC_SUPPORT_WIDGET_SRC   = https://ai-support-agent-web.onrender.com/embed.js
 *   NEXT_PUBLIC_SUPPORT_WIDGET_KEY   = w_...            (public widget key from the agent's "Chat widget" page)
 *   NEXT_PUBLIC_SUPPORT_WIDGET_COLOR = #059669          (optional, the widget's accent colour)
 * Without SRC and KEY the Help button is not shown at all.
 *
 * embed.js API used here (see public/embed.js in the agent frontend):
 *   <script src=".../embed.js" data-key="w_..." data-color="#rrggbb" data-theme="light|dark">
 *   document.dispatchEvent(new CustomEvent('ai-support-agent:ask',   { detail: '' }))    opens the chat
 *   document.dispatchEvent(new CustomEvent('ai-support-agent:theme', { detail: 'dark' })) switches its theme
 * The widget has no language option: the agent answers in the language the user writes in.
 */

export interface SupportWidgetConfig {
  src: string;
  key: string;
  color?: string;
}

/** The widget settings, or null when the Help button must stay hidden. */
export function supportWidgetConfig(): SupportWidgetConfig | null {
  // Literal process.env reads, so Next.js inlines them at build time.
  const src = (process.env.NEXT_PUBLIC_SUPPORT_WIDGET_SRC ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPPORT_WIDGET_KEY ?? "").trim();
  const color = (process.env.NEXT_PUBLIC_SUPPORT_WIDGET_COLOR ?? "").trim();
  if (!src || !key) return null;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  // Only a real https script (http is allowed for local testing on localhost).
  if (url.protocol !== "https:" && !(url.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(url.hostname))) return null;
  return { src: url.href, key, ...(/^#[0-9a-f]{6}$/i.test(color) ? { color } : {}) };
}

/** Element id that embed.js gives its host element. */
export const WIDGET_HOST_ID = "ai-support-agent";
const SCRIPT_ID = "stocksathi-support-widget";

let loading: Promise<void> | null = null;

/** Hides the widget's own round button: the app opens the chat from its header instead, and the
 * round button would sit on top of the AI assistant button. The chat keeps its own close button. */
function hideLauncher(host: Element) {
  const root = (host as HTMLElement).shadowRoot;
  if (!root || root.querySelector("style[data-stocksathi]")) return;
  const style = document.createElement("style");
  style.setAttribute("data-stocksathi", "");
  style.textContent = "button { display: none !important; }";
  root.append(style);
}

function waitForHost(timeoutMs = 5000): Promise<Element | null> {
  const found = document.getElementById(WIDGET_HOST_ID);
  if (found) return Promise.resolve(found);
  return new Promise((resolve) => {
    const obs = new MutationObserver(() => {
      const el = document.getElementById(WIDGET_HOST_ID);
      if (el) {
        obs.disconnect();
        clearTimeout(timer);
        resolve(el);
      }
    });
    const timer = setTimeout(() => {
      obs.disconnect();
      resolve(document.getElementById(WIDGET_HOST_ID));
    }, timeoutMs);
    obs.observe(document.body, { childList: true });
  });
}

/** Adds embed.js to the page once. Later calls reuse the same promise. */
export function loadSupportWidget(cfg: SupportWidgetConfig, theme?: "light" | "dark"): Promise<void> {
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = cfg.src;
    s.async = true;
    s.dataset.key = cfg.key;
    if (cfg.color) s.dataset.color = cfg.color;
    if (theme) s.dataset.theme = theme;
    s.onload = () => {
      waitForHost().then((host) => {
        if (host) hideLauncher(host);
        resolve();
      });
    };
    s.onerror = () => {
      s.remove();
      loading = null; // allow another try (e.g. the phone was offline)
      reject(new Error("Support widget could not be loaded"));
    };
    document.body.append(s);
  });
  return loading;
}

/** Opens the chat window of a loaded widget. */
export function openSupportChat() {
  document.dispatchEvent(new CustomEvent("ai-support-agent:ask", { detail: "" }));
}

/** Tells a loaded widget that the app theme changed (no-op before it is loaded). */
export function setSupportTheme(theme: "light" | "dark") {
  if (!loading) return;
  document.dispatchEvent(new CustomEvent("ai-support-agent:theme", { detail: theme }));
}

/** Tests only. */
export function resetSupportWidgetForTests() {
  loading = null;
  document.getElementById(SCRIPT_ID)?.remove();
  document.getElementById(WIDGET_HOST_ID)?.remove();
}
