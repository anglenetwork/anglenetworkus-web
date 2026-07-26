import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import { render, screen, act } from "@testing-library/react";
import type { Tier } from "@/lib/subscriptions/tier";

const searchParamsRef = { current: new URLSearchParams("session_id=cs_test") };
const authReadyRef = { current: true };
const fetchSubscriptionStatusMock = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParamsRef.current,
}));

vi.mock("@/app/providers/SupabaseAuthProvider", () => ({
  useSupabaseAuth: () => ({
    userId: "user-1",
    ready: authReadyRef.current,
  }),
}));

vi.mock("@/app/lib/subscriptions/fetch-subscription-status-client", () => ({
  fetchSubscriptionStatus: (...args: unknown[]) =>
    fetchSubscriptionStatusMock(...args),
}));

import SubscriptionSuccessPage from "../subscription-success-page-client";

function statusFor(tier: Tier) {
  return {
    tier,
    originalTier: tier,
    hasStripeCustomer: true,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: null,
  };
}

describe("SubscriptionSuccessPage", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    searchParamsRef.current = new URLSearchParams("session_id=cs_test");
    authReadyRef.current = true;
    fetchSubscriptionStatusMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stops polling once the subscription tier upgrades", async () => {
    fetchSubscriptionStatusMock
      .mockResolvedValueOnce(statusFor("free"))
      .mockResolvedValueOnce(statusFor("free"))
      .mockResolvedValueOnce(statusFor("pro"));

    await act(async () => {
      render(<SubscriptionSuccessPage />);
    });

    expect(screen.getByText(/updating your account/i)).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(
      screen.getByRole("heading", { name: "Payment Successful!" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/PRO/)).toBeInTheDocument();

    const callsAfterUpgrade = fetchSubscriptionStatusMock.mock.calls.length;

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(fetchSubscriptionStatusMock.mock.calls.length).toBe(
      callsAfterUpgrade,
    );
  });

  it("stops polling after the max attempt count", async () => {
    fetchSubscriptionStatusMock.mockResolvedValue(statusFor("free"));

    await act(async () => {
      render(<SubscriptionSuccessPage />);
    });

    for (let i = 0; i < 30; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
    }

    expect(
      screen.getByRole("heading", { name: "Payment Received" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/still processing your subscription update/i),
    ).toBeInTheDocument();

    const callsAfterTimeout = fetchSubscriptionStatusMock.mock.calls.length;

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(fetchSubscriptionStatusMock.mock.calls.length).toBe(
      callsAfterTimeout,
    );
  });
});
