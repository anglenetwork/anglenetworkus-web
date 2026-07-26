import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import ArticleViewTracker from "../ArticleViewTracker";

vi.mock("@/app/lib/schedule-idle", () => ({
  scheduleIdleTask: (task: () => void) => {
    task();
    return () => {};
  },
}));

describe("ArticleViewTracker", () => {
  const originalSendBeacon = navigator.sendBeacon;
  const originalWebdriver = Object.getOwnPropertyDescriptor(
    Navigator.prototype,
    "webdriver",
  );

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    navigator.sendBeacon = vi
      .fn()
      .mockReturnValue(true) as typeof navigator.sendBeacon;
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    navigator.sendBeacon = originalSendBeacon;
    if (originalWebdriver) {
      Object.defineProperty(
        Navigator.prototype,
        "webdriver",
        originalWebdriver,
      );
    }
  });

  it("skips when navigator.webdriver is true", () => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      configurable: true,
      get: () => true,
    });
    render(<ArticleViewTracker articleId="a1" articleType="post" />);
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("skips when same article was viewed within 30 minutes", () => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      configurable: true,
      get: () => false,
    });
    localStorage.setItem("article-viewed:a1", String(Date.now()));

    render(<ArticleViewTracker articleId="a1" articleType="post" />);

    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends a beacon when outside the dedupe window", async () => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      configurable: true,
      get: () => false,
    });
    localStorage.setItem(
      "article-viewed:a1",
      String(Date.now() - 31 * 60 * 1000),
    );

    await act(async () => {
      render(<ArticleViewTracker articleId="a1" articleType="post" />);
    });

    expect(navigator.sendBeacon).toHaveBeenCalledWith(
      "/api/article-view",
      expect.any(Blob),
    );
    const blob = vi.mocked(navigator.sendBeacon).mock.calls[0][1] as Blob;
    expect(blob.type).toBe("application/json");
    expect(blob.size).toBe(
      new Blob(
        [JSON.stringify({ articleId: "a1", articleType: "post" })],
        { type: "application/json" },
      ).size,
    );
    expect(fetch).not.toHaveBeenCalled();
    expect(localStorage.getItem("article-viewed:a1")).toBeTruthy();
  });

  it("does not mark the view when the browser rejects the beacon", async () => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      configurable: true,
      get: () => false,
    });
    navigator.sendBeacon = vi
      .fn()
      .mockReturnValue(false) as typeof navigator.sendBeacon;

    await act(async () => {
      render(<ArticleViewTracker articleId="reject-me" articleType="post" />);
    });

    expect(navigator.sendBeacon).toHaveBeenCalled();
    expect(localStorage.getItem("article-viewed:reject-me")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("uses localStorage key article-viewed:${articleId}", async () => {
    Object.defineProperty(Navigator.prototype, "webdriver", {
      configurable: true,
      get: () => false,
    });

    await act(async () => {
      render(<ArticleViewTracker articleId="my-id" articleType="opinion" />);
    });

    expect(localStorage.getItem("article-viewed:my-id")).toBeTruthy();
  });
});
