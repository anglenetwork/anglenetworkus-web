import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NewsletterSignup from "../NewsletterSignup";

describe("NewsletterSignup", () => {
  it("renders the presentational card without form submission semantics", () => {
    const { container } = render(<NewsletterSignup />);

    expect(container.querySelector("form")).toBeNull();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign up" })).toHaveAttribute(
      "type",
      "button",
    );
    expect(screen.getByText("The Morning Briefing")).toBeInTheDocument();
  });
});
