import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

afterEach(cleanup);
import { Button, Stat } from "@/components/ui";

describe("ui components", () => {
  it("renders a button label", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  });
  it("disables a loading button", () => {
    render(<Button loading>Saving</Button>);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });
  it("renders a stat card", () => {
    render(<Stat label="Total sales" value="৳100.00" />);
    expect(screen.getByText("Total sales")).toBeTruthy();
  });
});
