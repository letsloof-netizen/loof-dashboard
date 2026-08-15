import Pagelayout from "@/components/layout/PageLayout";
import { fetchFromAPIServer } from "@/lib/server-api";
import UsersPageClient from "./UsersPageClient";

// Server Component: fetches page 1 of the user list during SSR so the table
// paints with real data on first response instead of a client-side spinner.
export default async function Users() {
    let initialData = null;

    try {
        const res = await fetchFromAPIServer("/v1/admins/users?page=1&page_size=20");
        initialData = res?.data || null;
    } catch (error) {
        // Fall through with no initial data; UsersPageClient fetches client-side instead.
        initialData = null;
    }

    return (
        <Pagelayout title={"All Users"} showDetailsTab={false}>
            <UsersPageClient initialData={initialData} />
        </Pagelayout>
    );
}
