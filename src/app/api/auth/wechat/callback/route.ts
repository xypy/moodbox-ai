import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  authCookieOptions,
  identitySessionCookie,
  uploadTokenCookie,
  wechatStateCookie,
} from "@/lib/server/auth-cookies";
import { fetchWeChatUserInfo, upsertWeChatIdentity } from "@/lib/server/wechat-auth";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const redirectUrl = new URL("/identity", requestUrl.origin);
  const cookieStore = await cookies();

  try {
    const code = requestUrl.searchParams.get("code");
    const state = requestUrl.searchParams.get("state");
    const expectedState = cookieStore.get(wechatStateCookie)?.value;

    if (!code) {
      throw new Error("微信回调缺少 code。");
    }

    if (!state || !expectedState || state !== expectedState) {
      throw new Error("微信登录状态校验失败，请重新扫码。");
    }

    const { user, scope } = await fetchWeChatUserInfo(code);
    const identity = await upsertWeChatIdentity({ user, scope });

    redirectUrl.searchParams.set("status", "success");
    const response = NextResponse.redirect(redirectUrl);

    response.cookies.delete(wechatStateCookie);
    response.cookies.set(identitySessionCookie, identity.sessionId, authCookieOptions);
    response.cookies.set(uploadTokenCookie, identity.uploadToken, authCookieOptions);

    return response;
  } catch (error) {
    redirectUrl.searchParams.set("status", "error");
    redirectUrl.searchParams.set(
      "message",
      error instanceof Error ? error.message : "微信登录失败"
    );
    return NextResponse.redirect(redirectUrl);
  }
}
