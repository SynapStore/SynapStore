import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;
if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  // Do not crash a running deployment, but make the insecure fallback impossible to miss.
  console.error(
    "SECURITY WARNING: JWT_SECRET is not set; using an insecure default secret. Set JWT_SECRET now.",
  );
}
const JWT_SECRET = process.env.JWT_SECRET || "replace_me_in_prod";
const JWT_EXP = "7d";

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function comparePassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export function signJwt(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXP });
}

export function verifyJwt(token: string) {
  return jwt.verify(token, JWT_SECRET);
}
