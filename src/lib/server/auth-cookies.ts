export const identitySessionCookie = "moodbox_identity_session";
export const uploadTokenCookie = "moodbox_upload_token";
export const wechatStateCookie = "moodbox_wechat_state";

export const authCookieOptions = {
  httpOnly: true,
  maxAge: 30 * 24 * 60 * 60,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
