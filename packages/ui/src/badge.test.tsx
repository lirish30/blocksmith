import { describe, expect, it } from "vitest";
import { isValidElement, type ReactElement } from "react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("keeps status pills compact even outside the app Tailwind token layer", () => {
    const badge = Badge({ children: "Free" }) as ReactElement<{
      className: string;
    }>;

    expect(isValidElement(badge)).toBe(true);
    expect(badge.props.className).toContain("h-[18px]");
    expect(badge.props.className).toContain("text-[9px]");
    expect(badge.props.className).toContain("leading-[13.5px]");
    expect(badge.props.className).toContain("whitespace-nowrap");
  });
});
