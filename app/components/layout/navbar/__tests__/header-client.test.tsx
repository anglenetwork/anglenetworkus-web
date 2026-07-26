import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from "@testing-library/react";

const pathnameRef = { current: "/" };

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameRef.current,
}));

vi.mock("next/dynamic", () => ({
  default: () =>
    function MockFullScreenMenu({
      focusSearchOnOpen,
    }: {
      focusSearchOnOpen?: boolean;
    }) {
      return (
        <div
          role="dialog"
          aria-label="Navigation menu"
          data-focus-search={focusSearchOnOpen ? "true" : "false"}
        />
      );
    },
}));

vi.mock("@/app/components/layout/navbar/navbar-auth-link", () => ({
  NavbarAuthLink: () => null,
}));

vi.mock("@/app/components/layout/navbar/logo", () => ({
  Logo: () => <a href="/">Logo</a>,
}));

vi.mock("@/app/components/layout/navbar/subscribe-button", () => ({
  SubscribeButton: () => null,
}));

vi.mock("@/app/components/layout/navbar/categories-nav", () => ({
  CategoriesNav: () => null,
}));

import { HeaderClient } from "../header-client";

describe("HeaderClient", () => {
  beforeEach(() => {
    pathnameRef.current = "/";
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("toggles the menu open and closed", () => {
    render(
      <HeaderClient categories={[]} menuCategories={[]} showSubscriptions />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Close menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens the menu with search focus intent from the search button", () => {
    render(<HeaderClient categories={[]} menuCategories={[]} />);

    fireEvent.click(screen.getByRole("button", { name: "Open search menu" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("data-focus-search", "true");
  });

  it("closes the menu when the pathname changes", () => {
    const { rerender } = render(
      <HeaderClient categories={[]} menuCategories={[]} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    pathnameRef.current = "/world";
    act(() => {
      rerender(<HeaderClient categories={[]} menuCategories={[]} />);
    });

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
