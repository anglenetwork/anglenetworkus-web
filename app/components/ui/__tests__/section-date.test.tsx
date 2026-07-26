import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { SectionDate } from "../section-date";
import { formatSectionDate } from "@/app/lib/format-section-date";

describe("SectionDate", () => {
  it("renders today's formatted date in the provided className", () => {
    const { container } = render(<SectionDate className="section-date" />);
    const el = container.querySelector("p.section-date");

    expect(el).not.toBeNull();
    expect(el).toHaveTextContent(formatSectionDate(new Date()));
  });
});
