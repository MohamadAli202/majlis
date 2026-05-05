import { NextResponse } from "next/server";
import { aiReply, type AiContext } from "@/lib/ai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { message?: string; context?: AiContext };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const reply = aiReply(body.message ?? "", body.context ?? {});
  // Tiny artificial delay to simulate "thinking"
  await new Promise((r) => setTimeout(r, 280));
  return NextResponse.json(reply);
}
