"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { AdminIcon, type AdminIconName } from "./admin-icon";
import type { AdminUser } from "@/lib/admin-session";

type NavigationItem = { label: string; href: string; icon: AdminIconName };

const navigation: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Main",
    items: [
      { label: "Dashboard", href: "/", icon: "dashboard" },
      { label: "Orders", href: "/orders", icon: "orders" },
      { label: "Menu", href: "/menu", icon: "menu" },
      { label: "Customers", href: "/customers", icon: "customers" },
    ],
  },
  {
    label: "Website Content",
    items: [
      { label: "News Ticker", href: "/news-ticker", icon: "bell" },
      { label: "Header & Navigation", href: "/header-navigation", icon: "header" },
      { label: "Slider", href: "/slider", icon: "slider" },
      { label: "About Us", href: "/about-us", icon: "about" },
      { label: "Order Section", href: "/order-section", icon: "order-section" },
      { label: "Gallery", href: "/gallery", icon: "gallery" },
      { label: "Testimonials", href: "/testimonials", icon: "testimonials" },
      { label: "Contact", href: "/contact", icon: "contact" },
    ],
  },
  {
    label: "System",
    items: [
      { label: "General Settings", href: "/settings", icon: "settings" },
      { label: "Users", href: "/users", icon: "users" },
    ],
  },
];

function pageTitle(pathname: string) {
  const item = navigation.flatMap((group) => group.items).find(({ href }) => href === pathname);
  return item?.label ?? "Dashboard";
}

export function AdminShell({ children, user }: { children: React.ReactNode; user: AdminUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="admin-root">
      <button
        aria-label="Close navigation"
        className={`admin-overlay ${mobileOpen ? "admin-overlay-visible" : ""}`}
        onClick={() => setMobileOpen(false)}
        type="button"
      />

      <aside className={`admin-sidebar ${collapsed ? "admin-sidebar-collapsed" : ""} ${mobileOpen ? "admin-sidebar-open" : ""}`}>
        <div className="admin-brand-row">
          <Link aria-label="ForkSuite dashboard" className="admin-brand" href="/">
            <span className="fork-mark fork-mark-small" aria-hidden="true"><span className="fork-glyph" /></span>
            <span className="admin-sidebar-text">ForkSuite</span>
          </Link>
          <button
            aria-label="Collapse navigation"
            className="admin-round-button admin-collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            type="button"
          >
            <AdminIcon className="admin-icon" name={collapsed ? "chevron-right" : "chevron-left"} />
          </button>
          <button
            aria-label="Close navigation"
            className="admin-round-button admin-mobile-close"
            onClick={() => setMobileOpen(false)}
            type="button"
          >
            <AdminIcon className="admin-icon" name="x" />
          </button>
        </div>

        <nav className="admin-navigation" aria-label="Admin navigation">
          {navigation.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p className="admin-nav-label admin-sidebar-text">{group.label}</p>
              <div className="admin-nav-list">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      aria-current={active ? "page" : undefined}
                      className={`admin-nav-link ${active ? "admin-nav-link-active" : ""}`}
                      href={item.href}
                      key={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                    >
                      <AdminIcon className="admin-nav-icon" name={item.icon} />
                      <span className="admin-sidebar-text">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className={`admin-content ${collapsed ? "admin-content-expanded" : ""}`}>
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <button
              aria-label="Open navigation"
              className="admin-round-button admin-mobile-menu"
              onClick={() => setMobileOpen(true)}
              type="button"
            >
              <AdminIcon className="admin-icon" name="menu-toggle" />
            </button>
            <h1>{pageTitle(pathname)}</h1>
          </div>
          <div className="admin-account-area">
            <button aria-label="Notifications" className="admin-round-button admin-notification" type="button">
              <AdminIcon className="admin-icon" name="bell" />
              <span>3</span>
            </button>
            <div className="admin-avatar" aria-hidden="true">{user.displayName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div>
            <div className="admin-account-copy">
              <strong>{user.displayName}</strong>
              <span>{user.email}</span>
            </div>
            <button
              className="admin-signout"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.replace("/login");
                router.refresh();
              }}
              type="button"
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
