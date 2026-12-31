"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Auditor" },
  { href: "/compare", label: "Compare" },
  { href: "/history", label: "History" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header
      className="border-b"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <div className="wrap flex items-center justify-between h-14 gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-base">
          <Activity className="w-5 h-5" style={{ color: "var(--accent)" }} />
          <span>AEO-Pulse</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                style={{
                  backgroundColor: active ? "var(--surface-alt)" : "transparent",
                  color: active ? "var(--ink)" : "var(--muted)",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
