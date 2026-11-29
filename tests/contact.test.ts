import { expect, it, vi } from "vitest";
import { handleContact } from "../lib/contact";
import { httpsUrl } from "../lib/config";
import { validateLead } from "../lib/validation";

const sample = { name: "שם לדוגמה", contact: "test@example.invalid", need: "בקשה לדוגמה", consent: true };
const settings = { webhook: new URL("https://webhook.example.invalid"), limiter: new URL("https://redis.example.invalid"), token: "test-token", secret: undefined };
const endpoint = "https://site.example.invalid";
function request(body: unknown = sample, origin = endpoint) {
  return new Request(endpoint + "/api/contact", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

it("validates mode, consent, and contact and rejects honeypot payloads", () => {
  expect(validateLead(sample).lead?.mode).toBe("short");
  expect(validateLead({ ...sample, contact: "+999 (123) 45678" }).lead).not.toBeNull();
  expect(validateLead({ ...sample, mode: "quote" }).errors.kind).toBeTruthy();
  expect(validateLead({ ...sample, contact: "444", consent: false, website: "bot" }).errors)
    .toHaveProperty("website");
  expect(validateLead({ ...sample, contact: "444", consent: false }).lead).toBeNull();
  expect(httpsUrl("http://example.invalid")).toBeUndefined();
  expect(httpsUrl("https://user:pass@example.invalid")).toBeUndefined();
});

it("returns 503 when unconfigured and rejects cross-origin or oversized requests before transmission", async () => {
  const send = vi.fn<typeof fetch>();
  expect((await handleContact(request(), undefined, send)).status).toBe(503);
  expect((await handleContact(request(sample, "https://other.example.invalid"), settings, send)).status).toBe(403);
  expect((await handleContact(request({ need: "a".repeat(18000) }), settings, send)).status).toBe(413);
  expect((await handleContact(request({ ...sample, consent: false }), settings, send)).status).toBe(422);
  expect(send).not.toHaveBeenCalled();
});

it("returns success only after explicit provider confirmation", async () => {
  const send = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ result: 1 }))
    .mockResolvedValueOnce(Response.json({ accepted: true }));
  expect((await handleContact(request(), settings, send)).status).toBe(200);
  expect(send).toHaveBeenCalledTimes(2);
  expect(JSON.parse(String(send.mock.calls[1][1]?.body))).toMatchObject(sample);
});

it("makes no delivery attempt when rate-limited or when the limiter is unavailable", async () => {
  const limited = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ result: 6 }));
  expect((await handleContact(request(), settings, limited)).status).toBe(429);
  expect(limited).toHaveBeenCalledTimes(1);
  const unavailable = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response("", { status: 500 }));
  expect((await handleContact(request(), settings, unavailable)).status).toBe(503);
  expect(unavailable).toHaveBeenCalledTimes(1);
});

it("reports failed delivery on provider error, denial, or missing acknowledgement", async () => {
  for (const provider of [new Response("", { status: 502 }), Response.json({ accepted: false }), new Response("OK")]) {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ result: 1 })).mockResolvedValueOnce(provider);
    expect((await handleContact(request(), settings, send)).status).toBe(502);
  }
});
