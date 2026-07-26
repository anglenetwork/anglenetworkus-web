"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SITE_PAGE_WIDTH_HUB_CLASS } from "@/app/components/layout/site-page-width";
import { UnifiedNavbar } from "./unified-navbar";
import { HeaderProps } from "./types";
import { useMenuCategories } from "../site-shell/menu-categories-provider";

const FullScreenMenu = dynamic(
  () =>
    import("../full-screen-menu").then((mod) => ({
      default: mod.FullScreenMenu,
    })),
  { ssr: false },
);

export function HeaderClient({
  categories,
  menuCategories,
  showSubscriptions = false,
}: HeaderProps) {
  const resolvedMenuCategories = useMenuCategories(menuCategories);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [focusSearchOnOpen, setFocusSearchOnOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const lastHeightRef = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    setIsMenuOpen(false);
    setFocusSearchOnOpen(false);
  }, [pathname]);

  const measureHeaderHeight = useCallback(() => {
    if (!headerRef.current) return;
    const height = headerRef.current.getBoundingClientRect().height || 0;
    if (height === lastHeightRef.current) return;
    lastHeightRef.current = height;
    document.documentElement.style.setProperty(
      "--header-offset",
      `${height}px`,
    );
  }, []);

  useEffect(() => {
    if (!isMenuOpen || !headerRef.current) return;

    measureHeaderHeight();
    const ro = new ResizeObserver(measureHeaderHeight);
    ro.observe(headerRef.current);
    window.addEventListener("resize", measureHeaderHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureHeaderHeight);
    };
  }, [isMenuOpen, measureHeaderHeight]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    setFocusSearchOnOpen(false);
  }, []);

  const handleFocusSearchHandled = useCallback(() => {
    setFocusSearchOnOpen(false);
  }, []);

  const handleMenuToggle = () => {
    if (!isMenuOpen) setFocusSearchOnOpen(false);
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSearchMenuOpen = () => {
    if (isMenuOpen) {
      closeMenu();
    } else {
      setFocusSearchOnOpen(true);
      setIsMenuOpen(true);
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-[100] h-[60px] w-full border-news-border border-b bg-news-background"
      >
        <div className={cn(SITE_PAGE_WIDTH_HUB_CLASS, "h-full")}>
          <UnifiedNavbar
            isMenuOpen={isMenuOpen}
            categories={categories}
            showSubscriptions={showSubscriptions}
            onMenuToggle={handleMenuToggle}
            onSearchMenuOpen={handleSearchMenuOpen}
            onCategoryClick={closeMenu}
          />
        </div>
      </header>

      {isMenuOpen ? (
        <FullScreenMenu
          menuCategories={resolvedMenuCategories}
          onClose={closeMenu}
          focusSearchOnOpen={focusSearchOnOpen}
          onFocusSearchHandled={handleFocusSearchHandled}
        />
      ) : null}
    </>
  );
}
