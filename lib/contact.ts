import { createHash } from "node:crypto";
import { contactConfig } from "./config";
import { validateLead } from "./validation";

const maxPayload = 16384;
const rateScript = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; return n";
type Settings = NonNullable<ReturnType<typeof contactConfig>>;

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode()) as unknown;
    total += value.byteLength;
    if (total > maxPayload) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
}

function reply(status: number, code: string, errors?: ReturnType<typeof validateLead>["errors"]) {
  return Response.json({ code, errors }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function handleContact(
  request: Request, settings?: Settings, send: typeof fetch = fetch,
  trustedVercel = process.env.VERCEL === "1",
) {
  if (!settings) return reply(503, "unconfigured");
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return reply(403, "invalid");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply(415, "invalid");
  }

  let input: unknown;
  try {
    input = await readBody(request);
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400, "invalid");
  }

  const { lead, errors } = validateLead(input);
  if (!lead) return reply(422, "invalid", errors);

  // On Vercel use its platform-set header. Else use a conservative shared bucket
  // so client-controlled forwarding headers cannot reset the limit.
  const sender = (trustedVercel && request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()) || "shared";
  const hash = createHash("sha256").update(sender).digest("hex");
  try {
    const rate = await send(settings.limiter, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(2500),
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + settings.token },
      body: JSON.stringify(["EVAL", rateScript, 1, "flowkal:contact:" + hash, 600]),
    });
    if (!rate.ok) return reply(503, "failed");
    const { result } = await rate.json();
    if (!Number.isInteger(result) || result < 1) return reply(503, "failed");
    if (result > 5) return reply(429, "limited");

    const response = await send(settings.webhook, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(6500),
      headers: {
        "Content-Type": "application/json",
        ...(settings.secret ? { Authorization: "Bearer " + settings.secret } : {}),
      },
      body: JSON.stringify(lead),
    });
    if (!response.ok) return reply(502, "failed");
    const acknowledgement = await response.json();
    if (acknowledgement?.accepted !== true) return reply(502, "failed");
    return reply(200, "accepted");
  } catch {
    return reply(502, "failed");
  }
}
