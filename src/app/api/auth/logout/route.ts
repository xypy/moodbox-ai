import { NextResponse } from "next/server";
import {
  identitySessionCookie,
  uploadTokenCookie,
  wechatStateCookie,
} from "@/lib/server/auth-cookies";

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.delete(identitySessionCookie);
  response.cookies.delete(uploadTokenCookie);
  response.cookies.delete(wechatStateCookie);
  return response;
}
