import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  LineChart, LogOut, Users
} from 'lucide-react';
import { ScrollArea } from "../ui/scroll-area";
import { getRolesFromCookie, hasRole } from "@/lib/server-auth";
import SideBarNavLink from "./SideBarNavLink";

export default function SideBar() {
    const roles = getRolesFromCookie();

    const sideBarRoutes = [
        {
            title: "Main",
            routes: [
                { title: "Dashboard", url: "/", icon: LineChart, role: "admin" },
                { title: "Customers", url: "/dashboard/users", icon: Users, role: "user" },
            ],
        },
    ];


    return (
        <aside
            className={cn(
                "min-w-[18%] border-r border-slate-300 bg-white h-screen -translate-x-full lg:translate-x-0 transition-[width] ease-in-out duration-300",
                // sidebar.isOpen ? "min-w-[18%]" : "w-[0]"
            )}
        >
            <div className="flex h-full flex-col gap-2">
                <div className="h-14 flex items-center border-b border-slate-300 p-4 mb-4 cursor-pointer">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>LO</AvatarFallback>
                    </Avatar>
                    <span className="ml-2 font-semibold">Loof Admin</span>
                </div>
                <ScrollArea className="w-full flex-1" orientation="vertical">
                    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                        {sideBarRoutes.map((route, i) => {
                            const filteredSubRoutes = route.routes.filter((subRoute) => hasRole(roles, subRoute.role));

                            if (filteredSubRoutes.length === 0) {
                                return null;
                            }

                            return (
                                <div className="mb-6" key={i}>
                                    <p className="text-[1rem] mb-2 text-gray-500">{route.title}</p>
                                    {filteredSubRoutes.map((subRoute) => (
                                        <div key={subRoute.title}>
                                            <SideBarNavLink
                                                href={subRoute.url}
                                                title={subRoute.title}
                                            >
                                                <subRoute.icon className="h-4 w-4" />
                                            </SideBarNavLink>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                        {/* A plain form POST, not a <Link>: next/link prefetches
                            GET hrefs (viewport + hover, with credentials), which
                            hit the logout route and cleared the session on load. */}
                        <form action="/auth/logout" method="post" className="mt-auto">
                            <button
                                type="submit"
                                className="flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground w-full my-4 px-8 py-2"
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </button>
                        </form>
                    </nav>

                </ScrollArea>
            </div>
        </aside>
    );
}
