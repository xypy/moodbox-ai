import { randomBytes } from "crypto";
import type { Identity } from "@/lib/moodbox";
import { getSupabaseAdmin } from "./supabase-admin";
import { hashUploadToken } from "./tokens";

const WECHAT_QR_URL = "https://open.weixin.qq.com/connect/qrconnect";
const WECHAT_TOKEN_URL = "https://api.weixin.qq.com/sns/oauth2/access_token";
const WECHAT_USERINFO_URL = "https://api.weixin.qq.com/sns/userinfo";

type WeChatErrorResponse = {
  errcode?: number;
  errmsg?: string;
};

type WeChatTokenResponse = WeChatErrorResponse & {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  openid?: string;
  scope?: string;
  unionid?: string;
};

export type WeChatUserInfo = WeChatErrorResponse & {
  openid?: string;
  nickname?: string;
  sex?: number;
  province?: string;
  city?: string;
  country?: string;
  headimgurl?: string;
  privilege?: string[];
  unionid?: string;
};

export type StoredWeChatIdentity = Identity & {
  id: string;
  authProvider: string;
  wechatOpenid: string;
  wechatUnionid?: string;
};

export function createOAuthState() {
  return randomBytes(24).toString("base64url");
}

export function getAppBaseUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (configured) return configured;

  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export function buildWeChatLoginUrl(input: { state: string; request: Request }) {
  const appId = requireEnv("WECHAT_OPEN_APP_ID");
  const redirectUri =
    process.env.WECHAT_LOGIN_REDIRECT_URI ||
    `${getAppBaseUrl(input.request)}/api/auth/wechat/callback`;

  const params = new URLSearchParams({
    appid: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "snsapi_login",
    state: input.state,
  });

  return `${WECHAT_QR_URL}?${params.toString()}#wechat_redirect`;
}

export async function fetchWeChatUserInfo(code: string) {
  const appId = requireEnv("WECHAT_OPEN_APP_ID");
  const appSecret = requireEnv("WECHAT_OPEN_APP_SECRET");

  const tokenParams = new URLSearchParams({
    appid: appId,
    secret: appSecret,
    code,
    grant_type: "authorization_code",
  });
  const tokenResponse = await fetch(`${WECHAT_TOKEN_URL}?${tokenParams.toString()}`, {
    cache: "no-store",
  });
  const token = (await tokenResponse.json()) as WeChatTokenResponse;

  if (!tokenResponse.ok || token.errcode || !token.access_token || !token.openid) {
    throw new Error(token.errmsg || "微信登录凭证交换失败");
  }

  const userParams = new URLSearchParams({
    access_token: token.access_token,
    openid: token.openid,
    lang: "zh_CN",
  });
  const userResponse = await fetch(`${WECHAT_USERINFO_URL}?${userParams.toString()}`, {
    cache: "no-store",
  });
  const user = (await userResponse.json()) as WeChatUserInfo;

  if (!userResponse.ok || user.errcode || !user.openid) {
    throw new Error(user.errmsg || "微信用户信息获取失败");
  }

  return {
    user,
    scope: token.scope || "snsapi_login",
  };
}

export async function upsertWeChatIdentity(input: {
  user: WeChatUserInfo;
  scope: string;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    throw new Error("Supabase 服务端环境变量未配置，无法写入用户数据。");
  }

  const openid = input.user.openid?.trim();
  if (!openid) {
    throw new Error("微信用户 openid 缺失。");
  }

  const existing = await findExistingIdentity({
    openid,
    unionid: input.user.unionid,
  });
  const uploadToken = createToken("up", 24);
  const now = new Date().toISOString();

  if (existing) {
    const { data, error } = await supabase
      .from("moodbox_identities")
      .update({
        nickname: normalizeNickname(input.user.nickname),
        avatar_url: input.user.headimgurl || null,
        gender: mapWeChatGender(input.user.sex),
        auth_provider: "wechat_open",
        wechat_openid: openid,
        wechat_unionid: input.user.unionid || null,
        wechat_scope: input.scope,
        wechat_country: input.user.country || null,
        wechat_province: input.user.province || null,
        wechat_city: input.user.city || null,
        upload_token_hash: hashUploadToken(uploadToken),
        last_login_at: now,
      })
      .eq("id", existing.id)
      .select(identitySelect)
      .single();

    if (error || !data) {
      throw new Error(error?.message || "微信用户资料更新失败");
    }

    return mapIdentityRow(data, uploadToken);
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const identity = {
      anonymous_id: `MBX-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`,
      nickname: normalizeNickname(input.user.nickname),
      avatar_url: input.user.headimgurl || null,
      gender: mapWeChatGender(input.user.sex),
      auth_provider: "wechat_open",
      wechat_openid: openid,
      wechat_unionid: input.user.unionid || null,
      wechat_scope: input.scope,
      wechat_country: input.user.country || null,
      wechat_province: input.user.province || null,
      wechat_city: input.user.city || null,
      session_id: createToken("sess", 24),
      upload_token_hash: hashUploadToken(uploadToken),
      last_login_at: now,
    };

    const { data, error } = await supabase
      .from("moodbox_identities")
      .insert(identity)
      .select(identitySelect)
      .single();

    if (data) {
      return mapIdentityRow(data, uploadToken);
    }

    if (!error?.message.includes("duplicate key")) {
      throw new Error(error?.message || "微信用户入库失败");
    }
  }

  throw new Error("匿名 ID 生成冲突，请重试。");
}

export async function getIdentityBySessionId(sessionId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("moodbox_identities")
    .select(identitySelect)
    .eq("session_id", sessionId)
    .maybeSingle();

  return data;
}

const identitySelect =
  "id, anonymous_id, nickname, avatar_url, gender, auth_provider, wechat_openid, wechat_unionid, session_id, created_at";

async function findExistingIdentity(input: { openid: string; unionid?: string }) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  if (input.unionid) {
    const { data } = await supabase
      .from("moodbox_identities")
      .select("id")
      .eq("wechat_unionid", input.unionid)
      .maybeSingle();
    if (data) return data;
  }

  const { data } = await supabase
    .from("moodbox_identities")
    .select("id")
    .eq("wechat_openid", input.openid)
    .maybeSingle();
  return data;
}

function mapIdentityRow(
  row: {
    id: string;
    anonymous_id: string;
    nickname: string;
    avatar_url: string | null;
    gender: Identity["gender"];
    auth_provider: string;
    wechat_openid: string;
    wechat_unionid: string | null;
    session_id: string;
    created_at: string;
  },
  uploadToken: string
): StoredWeChatIdentity {
  return {
    id: row.id,
    anonymousId: row.anonymous_id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url || "",
    gender: row.gender,
    authProvider: row.auth_provider,
    wechatOpenid: row.wechat_openid,
    wechatUnionid: row.wechat_unionid || undefined,
    sessionId: row.session_id,
    uploadToken,
    createdAt: row.created_at,
  };
}

function normalizeNickname(value?: string) {
  const nickname = value?.trim();
  return nickname || "微信用户";
}

function mapWeChatGender(value?: number): Identity["gender"] {
  if (value === 1) return "male";
  if (value === 2) return "female";
  return "unknown";
}

function createToken(prefix: string, bytes: number) {
  return `${prefix}_${randomBytes(bytes).toString("base64url")}`;
}

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} 未配置`);
  }
  return value;
}
