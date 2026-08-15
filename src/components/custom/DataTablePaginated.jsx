"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PackageOpen } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

import { fetchFromAPI } from "@/lib/api";
import { getCached, setCached } from "@/lib/cache";
import { cn } from "@/lib/utils";

const CACHE_TTL_MS = 30_000;

function buildCacheKey(dataUrl, filters, page) {
    return `table:${dataUrl}:${JSON.stringify(filters)}:${page}`;
}

// `initialData` lets a Server Component hand off SSR-fetched page-1 data so the
// table can paint immediately instead of showing a spinner on first load.
function DataTablePaginated({ columns, dataUrl, filters = {}, initialData = null }) {
    const hasInitialData = Boolean(initialData);

    const [data, setData] = useState(initialData?.results || []);
    const [loading, setLoading] = useState(!hasInitialData);
    const [page, setPage] = useState(initialData?.page || 1);
    const [totalCount, setTotalCount] = useState(initialData?.total || 0);
    const [hasNextPage, setHasNextPage] = useState(initialData?.has_next || false);
    const [hasPreviousPage, setHasPreviousPage] = useState(initialData?.has_previous || false);

    // Skips the redundant fetch on mount when SSR already provided page 1
    // with the current filters.
    const skipNextFetchRef = React.useRef(hasInitialData);
    const filtersKey = JSON.stringify(filters);
    const prevFiltersKeyRef = React.useRef(filtersKey);

    async function fetchTableData(page) {
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, value);
            }
        });
        queryParams.append("page", page);

        const cacheKey = buildCacheKey(dataUrl, filters, page);
        const cached = getCached(cacheKey, CACHE_TTL_MS);
        if (cached) return cached;

        const res = await fetchFromAPI(`${dataUrl}?${queryParams.toString()}`);
        const result = res?.data || {};
        setCached(cacheKey, result);
        return result;
    }

    useEffect(() => {
        if (skipNextFetchRef.current) {
            skipNextFetchRef.current = false;
            prevFiltersKeyRef.current = filtersKey;
            return;
        }

        // Filters changed: reset to page 1 and let that state change re-run this effect.
        const filtersChanged = prevFiltersKeyRef.current !== filtersKey;
        prevFiltersKeyRef.current = filtersKey;
        if (filtersChanged && page !== 1) {
            setPage(1);
            return;
        }

        let cancelled = false;

        const getData = async () => {
            setLoading(true);
            const result = await fetchTableData(page);
            if (cancelled) return;

            setData(result?.results || []);
            setTotalCount(result?.total || 0);
            setHasNextPage(Boolean(result?.has_next));
            setHasPreviousPage(Boolean(result?.has_previous));
            setLoading(false);
        };

        getData();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, filtersKey]);

    const handlePreviousPage = () => {
        if (hasPreviousPage) {
            setPage((prev) => Math.max(prev - 1, 1));
        }
    };

    const handleNextPage = () => {
        if (hasNextPage) {
            setPage((prev) => prev + 1);
        }
    };

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            page,
            // columnFilters: [{ id: "id", value: idFilter }], // Applying filter state
        },
        onColumnFiltersChange: (updater) => {
            const newFilters = updater instanceof Function ? updater(table.getState().columnFilters) : updater;
            table.setColumnFilters(newFilters);
        }
    });

    return (
        <div className="w-full">
            {/* <div className="mb-4 max-w-sm">
                <Input type="text" placeholder="Search by ID" onChange={(e) => setIdFilter(e.target.value)} />
            </div> */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {loading && (
                            <TableRow>
                                <TableCell colSpan={columns.length}>
                                    <Skeleton className="h-4 w-[60px]" />
                                </TableCell>
                            </TableRow>
                        )}

                        {!loading && (
                            <>
                                {table.getRowModel().rows?.length > 0 ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={row.getIsSelected() && "selected"}
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>
                                                    {flexRender(
                                                        cell.column.columnDef.cell,
                                                        cell.getContext()
                                                    )}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center"
                                        >
                                            <h1 className="flex items-center justify-center text-lg">
                                                <PackageOpen className="mr-2 h-6 w-6" />
                                                No Data Available.
                                            </h1>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-sm text-muted-foreground mr-auto">
                    Showing {totalCount} entries.
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={!hasPreviousPage}
                    className={cn(
                        !hasPreviousPage && "cursor-not-allowed"
                    )}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={!hasNextPage}
                    className={cn(
                        !hasNextPage && "cursor-not-allowed"
                    )}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}

export default DataTablePaginated;
