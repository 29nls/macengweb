// Site key Turnstile bersifat publik; dibaca dari env saat build.
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY

export const hasTurnstileKey = () => Boolean(TURNSTILE_SITE_KEY)
