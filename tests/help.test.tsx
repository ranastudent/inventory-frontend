import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HelpButton } from "@/components/HelpButton";
import { ToastProvider } from "@/components/Toast";
import { I18nProvider } from "@/lib/i18n";
import { resetSupportWidgetForTests, supportWidgetConfig, WIDGET_HOST_ID } from "@/lib/support";

const SRC = "https://ai-support-agent-web.onrender.com/embed.js";

function setEnv(src?: string, key?: string, color?: string) {
  const env = process.env as Record<string, string | undefined>;
  if (src === undefined) delete env.NEXT_PUBLIC_SUPPORT_WIDGET_SRC;
  else env.NEXT_PUBLIC_SUPPORT_WIDGET_SRC = src;
  if (key === undefined) delete env.NEXT_PUBLIC_SUPPORT_WIDGET_KEY;
  else env.NEXT_PUBLIC_SUPPORT_WIDGET_KEY = key;
  if (color === undefined) delete env.NEXT_PUBLIC_SUPPORT_WIDGET_COLOR;
  else env.NEXT_PUBLIC_SUPPORT_WIDGET_COLOR = color;
}

const widgetScript = () => document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);

/** Plays the part of embed.js: adds the host element with a shadow root and a launcher button. */
function fakeEmbedLoaded(s: HTMLScriptElement) {
  const host = document.createElement("div");
  host.id = WIDGET_HOST_ID;
  host.attachShadow({ mode: "open" }).innerHTML = "<button>chat</button>";
  document.body.append(host);
  s.onload?.(new Event("load"));
}

const renderButton = (variant?: "header" | "menu") =>
  render(
    <I18nProvider>
      <ToastProvider>
        <HelpButton variant={variant} />
      </ToastProvider>
    </I18nProvider>
  );

beforeEach(() => {
  localStorage.clear();
  resetSupportWidgetForTests();
});
afterEach(() => {
  cleanup();
  setEnv();
  resetSupportWidgetForTests();
});

describe("support widget config", () => {
  it("is off unless both the script address and the key are set", () => {
    setEnv();
    expect(supportWidgetConfig()).toBeNull();
    setEnv(SRC);
    expect(supportWidgetConfig()).toBeNull();
    setEnv(undefined, "w_abc");
    expect(supportWidgetConfig()).toBeNull();
    setEnv(SRC, "w_abc");
    expect(supportWidgetConfig()).toEqual({ src: SRC, key: "w_abc" });
  });

  it("refuses non-https addresses and ignores a bad colour", () => {
    setEnv("http://evil.example/embed.js", "w_abc");
    expect(supportWidgetConfig()).toBeNull();
    setEnv("not a url", "w_abc");
    expect(supportWidgetConfig()).toBeNull();
    setEnv(SRC, "w_abc", "red");
    expect(supportWidgetConfig()).toEqual({ src: SRC, key: "w_abc" });
    setEnv(SRC, "w_abc", "#059669");
    expect(supportWidgetConfig()?.color).toBe("#059669");
  });
});

describe("Help button", () => {
  it("is hidden completely when the widget is not configured", () => {
    setEnv();
    renderButton();
    expect(screen.queryByTestId("help-button")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    renderButton("menu");
    expect(screen.queryByTestId("help-menu")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("does not load the widget on page load, only on the first click, then opens the chat", async () => {
    setEnv(SRC, "w_test", "#059669");
    renderButton();
    expect(screen.getByTestId("help-button")).toBeTruthy();
    expect(widgetScript()).toBeNull();

    const asked = vi.fn();
    document.addEventListener("ai-support-agent:ask", asked as EventListener);
    fireEvent.click(screen.getByTestId("help-button"));
    const s = widgetScript();
    expect(s).not.toBeNull();
    expect(s!.dataset.key).toBe("w_test");
    expect(s!.dataset.color).toBe("#059669");
    expect(s!.dataset.theme).toBe("light");
    expect(asked).not.toHaveBeenCalled();

    await act(async () => fakeEmbedLoaded(s!));
    await vi.waitFor(() => expect(asked).toHaveBeenCalledTimes(1));
    expect((asked.mock.calls[0][0] as CustomEvent).detail).toBe("");
    // The widget's own round button is hidden (it would cover the AI assistant button)
    const style = document.getElementById(WIDGET_HOST_ID)!.shadowRoot!.querySelector("style[data-stocksathi]");
    expect(style?.textContent).toContain("display: none");

    // A second click opens the chat again without adding another script
    fireEvent.click(screen.getByTestId("help-button"));
    await vi.waitFor(() => expect(asked).toHaveBeenCalledTimes(2));
    expect(document.querySelectorAll(`script[src="${SRC}"]`).length).toBe(1);
    document.removeEventListener("ai-support-agent:ask", asked as EventListener);
  });

  it("shows a message and allows another try when the script cannot load", async () => {
    setEnv(SRC, "w_test");
    renderButton("menu");
    fireEvent.click(screen.getByTestId("help-menu"));
    const s = widgetScript()!;
    await act(async () => s.onerror?.(new Event("error")));
    expect(await screen.findByText("Help could not be opened. Check your internet and try again.")).toBeTruthy();
    expect(widgetScript()).toBeNull();
    fireEvent.click(screen.getByTestId("help-menu"));
    expect(widgetScript()).not.toBeNull();
  });
});
