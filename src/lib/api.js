import axios from "axios";

const api = axios.create({
    // Relative baseURL: requests go through this app's own origin and are
    // proxied to the backend via the rewrites in next.config.mjs, so the
    // backend's session cookie lands on this app's domain instead of a
    // cross-origin one middleware.js could never read.
    baseURL: "",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

export async function fetchFromAPI(url) {
    const res = await api.get(url);
    return res.data;
}

export async function postDataToAPI(url, data) {
    const res = await api.post(url, data);
    return res.data;
}

export async function patchDataToAPI(url, data) {
    const res = await api.patch(url, data);
    return res.data;
}
