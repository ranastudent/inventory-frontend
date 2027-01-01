import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { AiText } from "@/components/AiText";

afterEach(cleanup);

describe("AiText", () => {
  it("shows **bold** as bold and removes the stars", () => {
    const { container } = render(<AiText text="The best seller is **Tea 400 g** this week." />);
    expect(container.querySelector("strong")?.textContent).toBe("Tea 400 g");
    expect(container.textContent).toBe("The best seller is Tea 400 g this week.");
  });

  it("turns * and - lines into bullets and drops heading marks", () => {
    const { container } = render(<AiText text={"## Today\n* **Sugar**: order 5\n- Chilli: order 8"} />);
    expect(container.textContent).not.toContain("*");
    expect(container.textContent).not.toContain("#");
    expect(container.querySelectorAll("strong")).toHaveLength(1);
    expect(container.textContent).toContain("•Chilli: order 8");
  });

  it("never renders HTML from the answer", () => {
    const { container } = render(<AiText text={'<img src=x onerror="alert(1)"> **hi**'} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("<img");
  });
});
