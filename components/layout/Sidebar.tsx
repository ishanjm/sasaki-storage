"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { RolePermissionEnum, UserPermission } from "@/types/permission";

interface NavItem {
  label: string;
  href: string;
  requiredPermission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Storage Portal", href: "/" },
  { label: "Users", href: "/users", requiredPermission: UserPermission.read },
  { label: "Roles", href: "/roles", requiredPermission: RolePermissionEnum.read },
  {
    label: "Permissions",
    href: "/permissions",
    requiredPermission: RolePermissionEnum.read,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [permissions, setPermissions] = useState<string[] | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const perms = data?.user?.permissions;
        const role = String(data?.user?.role || "").toLowerCase().trim();
        setIsAdmin(role === "admin");
        setPermissions(Array.isArray(perms) ? perms : []);
      })
      .catch(() => {
        setIsAdmin(false);
        setPermissions([]);
      });
  }, []);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.requiredPermission) return true;
    if (isAdmin) return true;
    if (!permissions) return false;
    if (permissions.includes("*")) return true;
    return permissions.includes(item.requiredPermission);
  });

  return (
    <aside
      aria-label="Sidebar navigation"
      className="w-full shrink-0 border-b border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/70 md:w-56 md:border-b-0 md:border-r"
    >
      <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
        Navigation
      </p>
      <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
