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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import Info from "@/components/custom/Info"
import { fetchFromAPI, patchDataToAPI } from "@/lib/api"
import { invalidateCache } from "@/lib/cache"
import { formatDate } from "@/lib/utils"
import { toast } from "sonner"
import { Check, Loader2, X, Image as ImageIcon, MapPin, Phone, Calendar, Heart, Shield, Clock, Settings, User as UserIcon } from "lucide-react"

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

    const renderPreferences = () => {
        if (!user?.preferences) return <span className="text-sm text-muted-foreground">-</span>;
        try {
            const prefs = typeof user.preferences === 'string' ? JSON.parse(user.preferences) : user.preferences;
            if (!prefs || Object.keys(prefs).length === 0) {
                return <span className="text-sm text-muted-foreground">No preferences set</span>;
            }
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                    {Object.entries(prefs).map(([key, val]) => (
                        <div key={key} className="flex flex-col p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold font-mono">
                                {key.replace(/_/g, ' ')}
                            </span>
                            <span className="text-sm font-medium mt-1">
                                {typeof val === 'boolean' ? (val ? "Yes" : "No") : String(val)}
                            </span>
                        </div>
                    ))}
                </div>
            );
        } catch (e) {
            return (
                <pre className="text-xs bg-slate-50 dark:bg-slate-900 p-3 rounded-lg overflow-auto max-w-full">
                    {JSON.stringify(user.preferences, null, 2)}
                </pre>
            );
        }
    };

    if (loading && !user) {
        return (
            <div className="flex items-center justify-center py-24">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Cover Images Gallery */}
            <Card className="overflow-hidden">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <ImageIcon className="h-5 w-5 text-slate-500" />
                        Cover Images ({user?.cover_images?.length || 0}/6)
                    </CardTitle>
                    <CardDescription>Horizontal scrolling gallery of the user's cover photos</CardDescription>
                </CardHeader>
                <CardContent>
                    {user?.cover_images && user.cover_images.length > 0 ? (
                        <div className="flex gap-4 overflow-x-auto pb-3 custom-scrollbar snap-x snap-mandatory">
                            {user.cover_images.map((img, i) => (
                                <div key={i} className="relative flex-shrink-0 w-80 h-44 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 snap-start shadow-sm hover:shadow-md transition">
                                    <img
                                        src={img}
                                        alt={`Cover ${i + 1}`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop" }}
                                    />
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                                        #{i + 1}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg text-muted-foreground bg-slate-50/50 dark:bg-slate-900/50">
                            <ImageIcon className="h-10 w-10 text-slate-400 mb-2" />
                            <p className="text-sm">No cover images uploaded yet</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Profile Overview Card */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                        <Avatar className="h-24 w-24 border-2 border-primary/20 shadow-md">
                            <AvatarImage src={user?.profile_picture} alt={user?.name} className="object-cover" />
                            <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                                {user?.name ? user.name.slice(0, 2).toUpperCase() : "U"}
                            </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h2 className="text-2xl font-bold tracking-tight">{user?.name || "Unnamed user"}</h2>
                                <Badge variant={user?.is_active ? "default" : "destructive"}>
                                    {user?.is_active ? "Active" : "Inactive"}
                                </Badge>
                            </div>
                            <p className="text-muted-foreground font-mono text-sm">@{user?.username || "no_username"}</p>
                            
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400 pt-1">
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="h-4 w-4 text-slate-400" /> {user?.country || "No Country"}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Phone className="h-4 w-4 text-slate-400" /> {user?.country_code ? `${user.country_code} ` : ""}{user?.phone_number}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4 text-slate-400" /> Registered: {user ? formatDate(user.created_at) : ""}
                                </span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Details Column */}
                <div className="space-y-6">
                    {/* User profile details Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <UserIcon className="h-5 w-5 text-slate-500" />
                                Profile Details
                            </CardTitle>
                            <CardDescription>Comprehensive account attributes</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <Info title="User ID" value={String(userId)} />
                            <Info title="Gender" value={user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : "-"} />
                            <Info title="Date of Birth" value={user?.dob ? formatDate(user.dob.slice(0, 10)) : "-"} />
                            <Info title="Last Login" value={user?.last_login_at ? formatDate(user.last_login_at) : "-"} />
                            <Info title="Created At" value={user?.created_at ? formatDate(user.created_at) : "-"} />
                            <Info title="Updated At" value={user?.updated_at ? formatDate(user.updated_at) : "-"} />
                        </CardContent>
                    </Card>

                    {/* Interests Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Heart className="h-5 w-5 text-slate-500" />
                                Interests
                            </CardTitle>
                            <CardDescription>Topics or tags of interest selected by the user</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {user?.interests && user.interests.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.interests.map((interest, i) => (
                                        <Badge key={i} variant="secondary">
                                            {interest}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-sm text-muted-foreground py-2 italic">No interests listed.</div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Preferences Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Settings className="h-5 w-5 text-slate-500" />
                                Preferences
                            </CardTitle>
                            <CardDescription>User-specific configuration and preferences</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {renderPreferences()}
                        </CardContent>
                    </Card>
                </div>

                {/* Edit Column */}
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Edit Basic Details</CardTitle>
                            <CardDescription>Changes save directly to the user's account.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-col space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    value={form.name}
                                    disabled={loading || saving}
                                    onChange={(e) => updateField("name", e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <div className="relative">
                                    <Input
                                        id="username"
                                        value={form.username}
                                        disabled={loading || saving}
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
                                    disabled={loading || saving}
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
                                    disabled={loading || saving}
                                    onChange={(e) => updateField("country", e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col space-y-2">
                                <Label htmlFor="dob">Date of Birth</Label>
                                <Input
                                    id="dob"
                                    type="date"
                                    value={form.dob}
                                    disabled={loading || saving}
                                    onChange={(e) => updateField("dob", e.target.value)}
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-4">
                                <Switch
                                    id="is_active"
                                    checked={form.is_active}
                                    disabled={loading || saving}
                                    onCheckedChange={(checked) => updateField("is_active", checked)}
                                />
                                <Label htmlFor="is_active">Account Active</Label>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleSave} disabled={saving || loading || usernameStatus === "taken"}>
                                {saving ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : "Save Changes"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}