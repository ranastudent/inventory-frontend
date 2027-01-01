import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }), usePathname: () => "/" }));
const auth = { user: null as null | { id: string }, loading: false, startDemo: vi.fn() };
vi.mock("@/lib/auth", () => ({ useAuth: () => auth }));

import { Landing } from "@/components/landing/Landing";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

afterEach(() => {
  cleanup();
  replace.mockClear();
});

const view = () =>
  render(
    <ThemeProvider>
      <I18nProvider>
        <Landing />
      </I18nProvider>
    </ThemeProvider>
  );

describe("Landing page", () => {
  it("offers register, demo and login to visitors", () => {
    view();
    expect(screen.getAllByRole("link", { name: "Create free account" })[0].getAttribute("href")).toBe("/register");
    expect(screen.getAllByRole("button", { name: /Try the demo shop/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /Login/ })[0].getAttribute("href")).toBe("/login");
    expect(replace).not.toHaveBeenCalled();
  });

  it("links the Android app and the video guide section", () => {
    view();
    expect(screen.getByRole("link", { name: /Download Android app/ }).getAttribute("href")).toContain("/releases/latest");
    expect(document.getElementById("guide")).not.toBeNull();
  });

  it("sends signed-in users to the dashboard", () => {
    auth.user = { id: "u1" };
    view();
    expect(replace).toHaveBeenCalledWith("/dashboard");
    auth.user = null;
  });
});
