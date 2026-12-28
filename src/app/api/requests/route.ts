import { z } from "zod";
import { allow, clientIp } from "@/lib/rate-limit";
import { createRequest, listRequests } from "@/lib/requests";
import { getRole } from "@/lib/session";
import { requestSchema } from "@/lib/workflow";

export async function GET() {
  const role = await getRole();
  if (!role) return Response.json({ error: "Sign in first." }, { status: 401 });
  return Response.json({ requests: await listRequests(role) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ errors: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  if (!allow(`submit:${clientIp(request.headers)}`, 5, 60 * 60_000))
    return Response.json({ error: "Too many requests." }, { status: 429 });
  return Response.json({ ref: await createRequest(parsed.data) }, { status: 201 });
}
