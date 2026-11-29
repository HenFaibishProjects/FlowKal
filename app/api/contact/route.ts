import { contactConfig } from "../../../lib/config";
import { handleContact } from "../../../lib/contact";

export const runtime = "nodejs";

export function POST(request: Request) {
  return handleContact(request, contactConfig());
}
