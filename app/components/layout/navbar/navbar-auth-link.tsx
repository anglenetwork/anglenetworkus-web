"use client";

import { useEffect, useReducer } from "react";
import Link from "next/link";
import {
  type BrowserAuthUser,
  subscribeBrowserAuth,
} from "@/app/lib/auth/browser-auth";
import { cn } from "@/lib/utils";

const authLinkClass =
  "shrink-0 font-sans text-[13px] font-semibold text-news-text no-underline transition-colors duration-150 hover:text-news-primary";

type AuthState = { user: BrowserAuthUser | null; loading: boolean };

type AuthAction =
  | { type: "resolved"; user: BrowserAuthUser | null }
  | { type: "auth_change"; user: BrowserAuthUser | null };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "resolved":
      return { user: action.user, loading: false };
    case "auth_change":
      return { ...state, user: action.user, loading: false };
    default:
      return state;
  }
}

const initialAuthState: AuthState = { user: null, loading: true };

export function NavbarAuthLink() {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  useEffect(() => {
    return subscribeBrowserAuth((user) => {
      dispatch({ type: "resolved", user });
    });
  }, []);

  if (state.loading) {
    return (
      <span className={cn(authLinkClass, "invisible")} aria-hidden>
        Sign in
      </span>
    );
  }

  if (state.user) {
    return (
      <Link href="/myprofile" className={authLinkClass}>
        Account
      </Link>
    );
  }

  return (
    <Link href="/signin" className={authLinkClass}>
      Sign in
    </Link>
  );
}
