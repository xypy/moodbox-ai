import { NextResponse } from "next/server";
import { wechatStateCookie } from "@/lib/server/auth-cookies";
import { buildWeChatLoginUrl, createOAuthState } from "@/lib/server/wechat-auth";

export async function GET(request: Request) {
  try {
    const state = createOAuthState();
    const response = NextResponse.redirect(buildWeChatLoginUrl({ state, request }));

    response.cookies.set(wechatStateCookie, state, {
      httpOnly: true,
      maxAge: 10 * 60,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    const url = new URL("/identity", request.url);
    url.searchParams.set("status", "setup_error");
    url.searchParams.set("message", error instanceof Error ? error.message : "微信登录未配置");
    return NextResponse.redirect(url);
  }
}
