"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideBarNavLink({ href, title, children }) {
    const pathname = usePathname();
    const isActive = href === "/" ? pathname === href : pathname.startsWith(href);

    return (
        <Link
            href={href}
            className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground transition-all hover:bg-slate-200",
                isActive && "bg-slate-200 text-foreground font-medium"
            )}
        >
            {children}
            {title}
        </Link>
    );
}
