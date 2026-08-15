"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { UserDetailsColumns } from "@/lib/tableCols"
import DataTablePaginated from "@/components/custom/DataTablePaginated"

export default function UsersPageClient({ initialData }) {
    const [statusFilter, setStatusFilter] = React.useState("All")
    const [searchInput, setSearchInput] = React.useState("")
    const [search, setSearch] = React.useState("")

    // Debounce search input so we don't fire (and cache) a request per keystroke.
    React.useEffect(() => {
        const handle = setTimeout(() => setSearch(searchInput), 300)
        return () => clearTimeout(handle)
    }, [searchInput])

    const filters = {
        status: statusFilter !== "All" ? statusFilter : undefined,
        search: search || undefined,
    }

    // SSR only fetched the unfiltered first page, so it's only valid as the
    // initial paint while no filters have been applied yet.
    const isUnfiltered = filters.status === undefined && filters.search === undefined

    return (
        <>
            <div className="w-full flex items-center justify-between mb-8">
                <div className="flex items-center justify-center space-x-4">
                    <Select onValueChange={(value) => setStatusFilter(value)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Account Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Select Account Status</SelectLabel>
                                <SelectItem value="All">All</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex w-full max-w-sm items-center space-x-2 ml-auto">
                    <Input
                        type="text"
                        placeholder="Search by ID, name, username or phone"
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </div>
            </div>

            <DataTablePaginated
                columns={UserDetailsColumns}
                dataUrl={"/v1/admins/users"}
                filters={filters}
                initialData={isUnfiltered ? initialData : null}
            />
        </>
    )
}
