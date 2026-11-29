export function httpsUrl(value?: string) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

export const siteOrigin = httpsUrl(process.env.FLOWKAL_SITE_URL)?.origin;
export const indexable = Boolean(siteOrigin && process.env.FLOWKAL_INDEXABLE === "true" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production"));

export function whatsappLink() {
  const number = process.env.FLOWKAL_WHATSAPP;
  return number && /^\+[1-9]\d{7,14}$/.test(number) ? "https://wa.me/" + number.slice(1) : undefined;
}

export function contactConfig() {
  const webhook = httpsUrl(process.env.FLOWKAL_LEAD_WEBHOOK);
  const limiter = httpsUrl(process.env.FLOWKAL_REDIS_URL);
  const token = process.env.FLOWKAL_REDIS_TOKEN;
  if (!webhook || !limiter || !token) return undefined;
  return { webhook, limiter, token, secret: process.env.FLOWKAL_LEAD_TOKEN };
}
