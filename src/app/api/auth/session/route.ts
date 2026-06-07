import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { identitySessionCookie } from "@/lib/server/auth-cookies";
import { getIdentityBySessionId } from "@/lib/server/wechat-auth";

export async function GET() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(identitySessionCookie)?.value;

  if (!sessionId) {
    return NextResponse.json({ user: null });
  }

  const identity = await getIdentityBySessionId(sessionId);
  if (!identity) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      anonymousId: identity.anonymous_id,
      nickname: identity.nickname,
      avatarUrl: identity.avatar_url,
    },
  });
}
