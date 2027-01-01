import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import { GoogleAuth } from "@/components/GoogleSignIn";
import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { resetGoogleConfigCache, resetGsiInit, resolveGoogleConfig } from "@/lib/google";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }), usePathname: () => "/login" }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  replace.mockReset();
  resetGoogleConfigCache();
  resetGsiInit();
  delete window.google;
  localStorage.clear();
});

describe("PasswordInput", () => {
  function Field() {
    const [v, setV] = useState("");
    return <PasswordInput label="Password" name="password" value={v} onChange={(e) => setV(e.target.value)} />;
  }

  it("starts hidden and toggles with an accessible button", () => {
    render(<Field />);
    const input = screen.getByLabelText("Password", { selector: "input" }) as HTMLInputElement;
    expect(input.type).toBe("password");
    const btn = screen.getByRole("button", { name: "Show password" });
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    expect(btn.getAttribute("type")).toBe("button");
    fireEvent.click(btn);
    expect(input.type).toBe("text");
    const hide = screen.getByRole("button", { name: "Hide password" });
    expect(hide.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(hide);
    expect(input.type).toBe("password");
  });

  it("keeps the typed value, focus and cursor position when toggled", () => {
    render(<Field />);
    const input = screen.getByLabelText("Password", { selector: "input" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "secret123" } });
    input.focus();
    input.setSelectionRange(3, 3);
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input.value).toBe("secret123");
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(3);
    expect(input.selectionEnd).toBe(3);
  });

  it("does not submit the form it is in", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Field />
      </form>
    );
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("speaks Bangla", () => {
    localStorage.setItem("inv_lang", "bn");
    render(
      <I18nProvider>
        <Field />
      </I18nProvider>
    );
    expect(screen.getByRole("button", { name: "পাসওয়ার্ড দেখুন" })).toBeTruthy();
  });
});

describe("resolveGoogleConfig", () => {
  it("prefers the build-time id, falls back to the backend and obeys a backend switch-off", () => {
    expect(resolveGoogleConfig("env-id", null)).toEqual({ enabled: true, clientId: "env-id" });
    expect(resolveGoogleConfig("", { googleEnabled: true, googleClientId: "api-id" })).toEqual({ enabled: true, clientId: "api-id" });
    expect(resolveGoogleConfig("env-id", { googleEnabled: true, googleClientId: "api-id" }).clientId).toBe("env-id");
    expect(resolveGoogleConfig("env-id", { googleEnabled: false })).toEqual({ enabled: false, clientId: "" });
    expect(resolveGoogleConfig("", null).enabled).toBe(false);
    expect(resolveGoogleConfig("", { googleEnabled: true }).enabled).toBe(false);
  });
});

describe("GoogleAuth", () => {
  let callback: ((r: { credential?: string }) => void) | null = null;
  let renderButton: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    callback = null;
    renderButton = vi.fn((el: HTMLElement) => {
      el.innerHTML = '<div role="button">Continue with Google</div>';
    });
    window.google = {
      accounts: {
        id: {
          initialize: vi.fn((o) => {
            callback = o.callback;
          }),
          renderButton
        }
      }
    };
  });

  type Route = (url: string, body: any) => { status?: number; body: unknown } | undefined;
  function mockApi(route: Route) {
    const calls: { url: string; body: any }[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input: any, init?: any) => {
      const url = String(input);
      const body = init?.body ? JSON.parse(init.body) : undefined;
      calls.push({ url, body });
      const r = route(url, body) ?? { status: 404, body: { error: "Not found" } };
      return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { "Content-Type": "application/json" } });
    });
    return calls;
  }

  const page = () =>
    render(
      <AuthProvider>
        <GoogleAuth>
          <p>email form</p>
        </GoogleAuth>
      </AuthProvider>
    );

  it("shows only the email form when no client id is configured", async () => {
    const calls = mockApi((url) => (url.endsWith("/api/auth/config") ? { body: { googleEnabled: false, googleClientId: null } } : undefined));
    page();
    await waitFor(() => expect(calls.some((c) => c.url.endsWith("/api/auth/config"))).toBe(true));
    expect(screen.getByText("email form")).toBeTruthy();
    expect(screen.queryByTestId("google-button")).toBeNull();
    expect(screen.queryByText("or")).toBeNull();
  });

  it("renders the Google button with the backend's client id, above an 'or' divider", async () => {
    mockApi((url) => (url.endsWith("/api/auth/config") ? { body: { googleEnabled: true, googleClientId: "abc.apps.googleusercontent.com" } } : undefined));
    page();
    await waitFor(() => expect(renderButton).toHaveBeenCalled());
    expect(window.google!.accounts.id.initialize).toHaveBeenCalledWith(expect.objectContaining({ client_id: "abc.apps.googleusercontent.com", ux_mode: "popup" }));
    expect(renderButton.mock.calls[0][1]).toMatchObject({ text: "continue_with", theme: "outline", locale: "en" });
    expect(screen.getByText("or")).toBeTruthy();
    expect(screen.getByText("email form")).toBeTruthy();
  });

  it("asks a new Google user for the shop, then signs in and opens the dashboard", async () => {
    const calls = mockApi((url, body) => {
      if (url.endsWith("/api/auth/config")) return { body: { googleEnabled: true, googleClientId: "abc" } };
      if (url.endsWith("/api/auth/google") && !body.businessName) return { body: { needsBusiness: true, email: "rahim@example.com", name: "Rahim" } };
      if (url.endsWith("/api/auth/google"))
        return { status: 201, body: { token: "tok-1", user: { id: "u1", name: "Rahim", email: "rahim@example.com", role: "OWNER", businessId: "b1" }, business: { id: "b1", name: body.businessName } } };
      if (url.endsWith("/health")) return { body: { status: "ok" } };
      return undefined;
    });
    page();
    await waitFor(() => expect(callback).not.toBeNull());
    await act(async () => callback!({ credential: "google-jwt" }));
    expect(await screen.findByTestId("google-shop-step")).toBeTruthy();
    expect(screen.getByText(/Rahim/)).toBeTruthy();
    expect(calls.find((c) => c.url.endsWith("/api/auth/google"))!.body).toEqual({ credential: "google-jwt" });

    fireEvent.click(screen.getByRole("radio", { name: /Pharmacy/ }));
    fireEvent.change(screen.getByLabelText("Business name"), { target: { value: "  Rahim Pharmacy " } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Create account" })));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/dashboard"));
    const last = calls.filter((c) => c.url.endsWith("/api/auth/google")).at(-1)!;
    expect(last.body).toEqual({ credential: "google-jwt", businessName: "Rahim Pharmacy", businessType: "PHARMACY" });
    expect(localStorage.getItem("inv_token")).toBe("tok-1");
  });

  it("goes to the two-step code when the account has 2FA", async () => {
    mockApi((url) => {
      if (url.endsWith("/api/auth/config")) return { body: { googleEnabled: true, googleClientId: "abc" } };
      if (url.endsWith("/api/auth/google")) return { body: { twoFactorRequired: true, challengeToken: "ch-1" } };
      return undefined;
    });
    page();
    await waitFor(() => expect(callback).not.toBeNull());
    await act(async () => callback!({ credential: "google-jwt" }));
    expect(await screen.findByText("Two-step login")).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a friendly message when Google sign-in fails", async () => {
    mockApi((url) => {
      if (url.endsWith("/api/auth/config")) return { body: { googleEnabled: true, googleClientId: "abc" } };
      if (url.endsWith("/api/auth/google")) return { status: 401, body: { error: "Invalid Google credential" } };
      return undefined;
    });
    page();
    await waitFor(() => expect(callback).not.toBeNull());
    await act(async () => callback!({ credential: "bad" }));
    expect(await screen.findByText("Invalid Google credential")).toBeTruthy();
    expect(localStorage.getItem("inv_token")).toBeNull();
  });
});

describe("Login page", () => {
  it("uses the password toggle and explains Google-only accounts", async () => {
    const { default: LoginPage } = await import("@/app/(auth)/login/page");
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input: any) => {
      const url = String(input);
      if (url.endsWith("/api/auth/config")) return new Response(JSON.stringify({ googleEnabled: false, googleClientId: null }), { status: 200 });
      if (url.endsWith("/api/auth/login")) return new Response(JSON.stringify({ error: "Use Google", details: { googleOnly: true } }), { status: 401 });
      return new Response(JSON.stringify({ status: "ok" }), { status: 200 });
    });
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );
    const pw = screen.getByLabelText("Password", { selector: "input" }) as HTMLInputElement;
    expect(pw.type).toBe("password");
    expect(screen.getByRole("button", { name: "Show password" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /watch the video/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.com" } });
    fireEvent.change(pw, { target: { value: "whatever1" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Login" })));
    expect(await screen.findByText(/This account signs in with Google/)).toBeTruthy();
  });
});
