"use client";

import React, {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type BrowserAuthUser,
  subscribeBrowserAuth,
} from "@/app/lib/auth/browser-auth";

type AuthCtx = {
  userId: string | null;
  ready: boolean;
};

const Ctx = createContext<AuthCtx>({ userId: null, ready: false });

export function SupabaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    return subscribeBrowserAuth((user: BrowserAuthUser | null) => {
      if (!mounted.current) return;
      setUserId(user?.id ?? null);
      setReady(true);
    });
  }, []);

  const value = useMemo(() => ({ userId, ready }), [userId, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSupabaseAuth() {
  return use(Ctx);
}
