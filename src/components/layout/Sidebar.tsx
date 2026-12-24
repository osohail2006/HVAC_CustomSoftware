"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import { nav } from "@/config/nav";
import { can, roleLabel } from "@/lib/permissions";
import type { SessionUser } from "@/types";

export default function Sidebar({ user }: { user: SessionUser }) {
  const path = usePathname();
  return (
    <aside className="sb">
      <div className="logo-box">
        <Image src="/logo.png" alt="Furnace & AC Experts" width={460} height={97} priority />
      </div>
      <nav className="sb-nav">
        {nav.filter((n) => can(user.role, n.needs)).map((n) => {
          const on = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return <Link key={n.href} href={n.href} className={`nv${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>{n.label}</Link>;
        })}
      </nav>
      <div className="sb-user">
        <div><b>{user.name}</b><span>{roleLabel[user.role]}</span></div>
        <form action={logout}><button className="sb-out">Log out</button></form>
      </div>
    </aside>
  );
}
