import Pagelayout from "@/components/layout/PageLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { fetchFromAPIServer } from "@/lib/server-api";
import { Users } from "lucide-react";

// Server Component: fetches dashboard stats during SSR so the cards paint
// with real data on first response instead of a client-side spinner.
export default async function Dashboard() {
  let totalUsers = null;

  try {
    const res = await fetchFromAPIServer("/v1/admins/dashboard/stats");
    totalUsers = res?.data?.total_users ?? null;
  } catch (error) {
    console.error("[dashboard] failed to fetch stats:", error.status, error.message);
    totalUsers = null;
  }

  return (
    <Pagelayout title={"Dashboard"}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalUsers !== null ? totalUsers.toLocaleString() : "--"}
            </div>
            <CardDescription>Registered app users</CardDescription>
          </CardContent>
        </Card>
      </div>
    </Pagelayout>
  );
}
