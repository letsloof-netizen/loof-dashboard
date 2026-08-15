"use client"

import { useEffect, useState } from "react"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import Info from "@/components/custom/Info"
import { fetchFromAPI, patchDataToAPI } from "@/lib/api"
import { invalidateCache } from "@/lib/cache"
import { formatDate } from "@/lib/utils"
import { toast } from "sonner"
import { Check, Loader2, X } from "lucide-react"

const GENDER_OPTIONS = ["male", "female", "other"]

function toFormState(user) {
    return {
        name: user?.name || "",
        username: user?.username || "",
        gender: user?.gender || "",
        country: user?.country || "",
        dob: user?.dob ? user.dob.slice(0, 10) : "",
        is_active: Boolean(user?.is_active),
    }
}

export default function UserDetailClient({ userId, initialUser }) {
    const [user, setUser] = useState(initialUser)
    const [loading, setLoading] = useState(!initialUser)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState(() => toFormState(initialUser))
    // "idle" | "checking" | "available" | "taken"
    const [usernameStatus, setUsernameStatus] = useState("idle")

    // Debounced availability check: skip while the field still matches the
    // user's current saved username, since that's trivially available to them.
    useEffect(() => {
        const username = form.username.trim()

        if (!username || username === (user?.username || "")) {
            setUsernameStatus("idle")
            return
        }

        setUsernameStatus("checking")
        let cancelled = false

        const timer = setTimeout(async () => {
            try {
                const res = await fetchFromAPI(
                    `/v1/admins/users/check-username?username=${encodeURIComponent(username)}&exclude_id=${userId}`
                )
                if (cancelled) return
                setUsernameStatus(res?.data?.available ? "available" : "taken")
            } catch (error) {
                if (!cancelled) setUsernameStatus("idle")
            }
        }, 400)

        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [form.username, user?.username, userId])

    // Only runs when SSR couldn't provide the user (e.g. transient backend error).
    useEffect(() => {
        if (user) return
        let cancelled = false

        async function loadUser() {
            setLoading(true)
            try {
                const res = await fetchFromAPI(`/v1/admins/users/${userId}`)
                if (cancelled) return
                setUser(res?.data || null)
                setForm(toFormState(res?.data))
            } catch (error) {
                if (!cancelled) {
                    toast("Error", { description: "Failed to load user details" })
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadUser()
        return () => {
            cancelled = true
        }
    }, [user, userId])

    function updateField(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    async function handleSave() {
        setSaving(true)
        try {
            const res = await patchDataToAPI(`/v1/admins/users/${userId}`, form)
            setUser(res?.data)
            setForm(toFormState(res?.data))
            // The list page may have this user cached; drop it so the next visit is fresh.
            invalidateCache("table:/v1/admins/users")
            toast("Saved", { description: "User details updated successfully" })
        } catch (error) {
            toast("Error", {
                description: error?.response?.data?.message || "Failed to update user",
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <Card className="mb-4">
                <CardHeader>
                    <CardTitle>{loading ? "Loading..." : user?.name || "Unnamed user"}</CardTitle>
                    <CardDescription>Account details for the user</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-6">
                    <Info title={"User ID"} value={String(userId)} />
                    <Info
                        title={"Phone Number"}
                        value={user ? `${user.country_code || ""} ${user.phone_number}` : undefined}
                    />
                    <Info title={"Registration Date"} value={user ? formatDate(user.created_at) : undefined} />
                    <Info title={"Last Login"} value={user ? formatDate(user.last_login_at) : "-"} />
                    <Info title={"Account Status"} value={user ? (user.is_active ? "Active" : "Inactive") : undefined} />
                    <Info title={"Profile Image"} value={user?.profile_picture || "-"} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Edit Basic Details</CardTitle>
                    <CardDescription>Changes save directly to the user's account.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={form.name}
                            disabled={loading}
                            onChange={(e) => updateField("name", e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <div className="relative">
                            <Input
                                id="username"
                                value={form.username}
                                disabled={loading}
                                onChange={(e) => updateField("username", e.target.value)}
                                className="pr-9"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                {usernameStatus === "checking" && (
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                )}
                                {usernameStatus === "available" && (
                                    <Check className="h-4 w-4 text-green-600" />
                                )}
                                {usernameStatus === "taken" && (
                                    <X className="h-4 w-4 text-red-600" />
                                )}
                            </div>
                        </div>
                        {usernameStatus === "taken" && (
                            <p className="text-xs text-red-600">Username is already taken</p>
                        )}
                    </div>
                    <div className="flex flex-col space-y-2">
                        <Label>Gender</Label>
                        <Select
                            value={form.gender || undefined}
                            onValueChange={(value) => updateField("gender", value)}
                            disabled={loading}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {GENDER_OPTIONS.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option.charAt(0).toUpperCase() + option.slice(1)}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Input
                            id="country"
                            value={form.country}
                            disabled={loading}
                            onChange={(e) => updateField("country", e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col space-y-2">
                        <Label htmlFor="dob">Date of Birth</Label>
                        <Input
                            id="dob"
                            type="date"
                            value={form.dob}
                            disabled={loading}
                            onChange={(e) => updateField("dob", e.target.value)}
                        />
                    </div>
                    <div className="flex items-center space-x-2 pt-6">
                        <Switch
                            id="is_active"
                            checked={form.is_active}
                            disabled={loading}
                            onCheckedChange={(checked) => updateField("is_active", checked)}
                        />
                        <Label htmlFor="is_active">Account Active</Label>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave} disabled={saving || loading || usernameStatus === "taken"}>
                        {saving ? "Saving..." : "Save Changes"}
                    </Button>
                </CardFooter>
            </Card>
        </>
    )
}
