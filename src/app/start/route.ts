import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { identitySessionCookie } from "@/lib/server/auth-cookies";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(identitySessionCookie)?.value;
  const target = new URL(sessionId ? "/identity" : "/api/auth/wechat/login", request.url);

  return NextResponse.redirect(target);
}
