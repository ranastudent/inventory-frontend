import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { preferenceScript, resolveTheme, THEME_KEY, ThemeProvider, useTheme } from "@/lib/theme";
import { I18nProvider, useT } from "@/lib/i18n";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LangSwitch } from "@/components/LangSwitch";
import { Mascot } from "@/components/Mascot";
import { CountUp, EmptyState } from "@/components/ui";

let systemDark = false;
let listeners: ((e: { matches: boolean }) => void)[] = [];

function mockMatchMedia() {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: q.includes("dark") ? systemDark : false,
    media: q,
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.push(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => (listeners = listeners.filter((l) => l !== fn))
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  localStorage.clear();
  systemDark = false;
  listeners = [];
  mockMatchMedia();
  const html = document.documentElement;
  html.className = "";
  html.lang = "en";
  delete html.dataset.theme;
  delete html.dataset.themePref;
});
afterEach(cleanup);

function ThemeProbe() {
  const { theme, resolved } = useTheme();
  return <p data-testid="probe">{`${theme}/${resolved}`}</p>;
}

describe("theme", () => {
  it("resolves system to the device setting", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("the inline pre-paint script applies a saved theme and language", () => {
    localStorage.setItem(THEME_KEY, "dark");
    localStorage.setItem("inv_lang", "bn");
    new Function(preferenceScript)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.lang).toBe("bn");
  });

  it("the inline script saves ?theme= and ?lang= sent by the home site", () => {
    window.history.replaceState(null, "", "/login?lang=bn&theme=dark");
    new Function(preferenceScript)();
    window.history.replaceState(null, "", "/");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(localStorage.getItem("inv_lang")).toBe("bn");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.lang).toBe("bn");
  });

  it("the inline script follows the device when nothing is saved", () => {
    systemDark = true;
    new Function(preferenceScript)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.themePref).toBe("system");
  });

  it("toggle offers light, dark and system and saves the choice", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
        <ThemeProbe />
      </ThemeProvider>
    );
    const html = document.documentElement;
    expect(screen.getByTestId("probe").textContent).toBe("system/light");

    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(html.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: "Dark" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
    expect(html.classList.contains("dark")).toBe(false);

    systemDark = true;
    fireEvent.click(screen.getByRole("button", { name: "System" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("system");
    act(() => listeners.forEach((l) => l({ matches: true })));
    expect(html.classList.contains("dark")).toBe(true);
    expect(screen.getByTestId("probe").textContent).toBe("system/dark");
  });

  it("restores the saved theme on load", () => {
    localStorage.setItem(THEME_KEY, "dark");
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId("probe").textContent).toBe("dark/dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});

function Greeting() {
  const t = useT();
  return <p data-testid="greet">{t("Login")}</p>;
}

describe("language switch", () => {
  it("switches between বাংলা and English, saves it and sets <html lang>", () => {
    render(
      <I18nProvider>
        <LangSwitch />
        <Greeting />
      </I18nProvider>
    );
    expect(screen.getByTestId("greet").textContent).toBe("Login");

    fireEvent.click(screen.getByRole("button", { name: "বাংলায় দেখুন" }));
    expect(localStorage.getItem("inv_lang")).toBe("bn");
    expect(document.documentElement.lang).toBe("bn");
    expect(screen.getByTestId("greet").textContent).toBe("লগইন");
    expect(screen.getByRole("button", { name: "বাংলায় দেখুন" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Switch to English" }));
    expect(localStorage.getItem("inv_lang")).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByTestId("greet").textContent).toBe("Login");
  });

  it("restores the saved language", () => {
    localStorage.setItem("inv_lang", "bn");
    render(
      <I18nProvider>
        <Greeting />
      </I18nProvider>
    );
    expect(screen.getByTestId("greet").textContent).toBe("লগইন");
    expect(document.documentElement.lang).toBe("bn");
  });

  it("theme toggle labels are translated", () => {
    localStorage.setItem("inv_lang", "bn");
    render(
      <I18nProvider>
        <ThemeToggle />
      </I18nProvider>
    );
    expect(screen.getByRole("button", { name: "ডার্ক" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "থিম" })).toBeTruthy();
  });
});

describe("mascot and motion helpers", () => {
  it("draws the mascot in each mood with an accessible name", () => {
    for (const mood of ["wave", "happy", "celebrate", "sad", "think", "alert", "idle"] as const) {
      const { unmount } = render(<Mascot mood={mood} label={`Sathi ${mood}`} />);
      expect(screen.getByRole("img", { name: `Sathi ${mood}` }).getAttribute("data-mood")).toBe(mood);
      unmount();
    }
  });

  it("empty state shows the mascot and the text", () => {
    render(<EmptyState>No products yet</EmptyState>);
    expect(screen.getByText("No products yet")).toBeTruthy();
    expect(screen.getByRole("img")).toBeTruthy();
  });

  it("count-up lands on the final value (instantly with reduced motion)", () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: q.includes("reduce"), media: q })) as unknown as typeof window.matchMedia;
    render(<CountUp value={1234} format={(v) => `৳${Math.round(v)}`} />);
    expect(screen.getByText("৳1234")).toBeTruthy();
  });
});
