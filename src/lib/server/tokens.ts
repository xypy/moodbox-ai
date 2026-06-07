import { createHash, timingSafeEqual } from "crypto";

export function hashUploadToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyUploadToken(input: { token: string; hash: string }) {
  const expected = Buffer.from(hashUploadToken(input.token), "hex");
  const actual = Buffer.from(input.hash, "hex");

  if (expected.length !== actual.length) {
    return false;
  }

  return timingSafeEqual(expected, actual);
}
