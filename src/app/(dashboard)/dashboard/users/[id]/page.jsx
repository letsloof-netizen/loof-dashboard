import { notFound } from "next/navigation";
import Pagelayout from "@/components/layout/PageLayout";
import { fetchFromAPIServer } from "@/lib/server-api";
import UserDetailClient from "./UserDetailClient";

// Server Component: fetches the user's profile during SSR so the detail
// view renders with real data on first response.
export default async function UserDetails({ params }) {
    let initialUser = null;

    try {
        const res = await fetchFromAPIServer(`/v1/admins/users/${params.id}`);
        initialUser = res?.data || null;
    } catch (error) {
        if (error.status === 404) {
            notFound();
        }
        // Other errors (e.g. backend briefly unreachable): fall through with
        // no initial data, UserDetailClient retries the fetch client-side.
        initialUser = null;
    }

    return (
        <Pagelayout title={"User Details"}>
            <UserDetailClient userId={params.id} initialUser={initialUser} />
        </Pagelayout>
    );
}
