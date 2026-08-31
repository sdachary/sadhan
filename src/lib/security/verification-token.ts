import { createHash, randomBytes } from "crypto";

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateVerificationToken(): string {
  return randomBytes(32).toString("base64url");
}