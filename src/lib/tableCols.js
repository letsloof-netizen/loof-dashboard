import { ArrowDownUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { cn, formatDate } from "./utils"
import Image from "next/image"

export const UserDetailsColumns = [
    {
        accessorKey: "id",
        header: "User ID",
        cell: ({ row }) => <div className="text-blue-500">{row.getValue("id")}</div>,
    },
    {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => <div>{row.getValue("name") || "-"}</div>,
    },
    {
        accessorKey: "username",
        header: "Username",
        cell: ({ row }) => <div>{row.getValue("username") || "-"}</div>,
    },
    {
        accessorKey: "phone_number",
        header: "Phone Number",
        cell: ({ row }) => <div>{row.original.country_code} {row.getValue("phone_number")}</div>,
    },
    {
        accessorKey: "created_at",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Account Creation Date
                    <ArrowDownUp className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => <div>{formatDate(row.getValue("created_at"))}</div>,
    },
    {
        accessorKey: "is_active",
        header: "Account Status",
        cell: ({ row }) => <Badge>{row.getValue("is_active") ? "Active" : "Inactive"}</Badge>,
    },
    {
        id: "action",
        enableHiding: false,
        header: "Action",
        cell: ({ row }) => <Link href={`/dashboard/users/${row.getValue('id')}`} className="text-blue-500">View</Link>,
    },
]
