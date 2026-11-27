
const AUTH_REDIRECT_KEY = "auth-redirect";

export function saveAuthRedirect(path: string | null | undefined): void {
    if (!path) return;

    // Allow only internal website paths
    if (!path.startsWith("/") || path.startsWith("//")) return;

    localStorage.setItem(AUTH_REDIRECT_KEY, path);
}

export function getSavedAuthRedirect(): string {
    return localStorage.getItem(AUTH_REDIRECT_KEY) || "/";
}

export function consumeAuthRedirect(): string {
    const redirect = getSavedAuthRedirect();

    localStorage.removeItem(AUTH_REDIRECT_KEY);

    return redirect;
}
