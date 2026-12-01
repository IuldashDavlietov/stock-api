/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// $ npm i argon2
// hashPassword(password) / verifyPassword(password, storedHash)

import { pbkdf2Sync, timingSafeEqual } from "node:crypto";
import argon2 from "argon2";
import { env } from "../configs/env";

// argon2id is slow on purpose and every hash gets its own random salt.
const hashPassword = (password: string): Promise<string> =>
  argon2.hash(password, { type: argon2.argon2id });

// Passwords saved by the previous version (PBKDF2 with SECRET_KEY as salt).
const verifyLegacy = (password: string, stored: string): boolean => {
  if (!/^[a-f0-9]{64}$/.test(stored)) return false;

  const hash = pbkdf2Sync(password, env.SECRET_KEY, 10_000, 32, "sha512");

  return timingSafeEqual(hash, Buffer.from(stored, "hex"));
};

// needsRehash: the password is right, but it should be saved again with argon2.
const verifyPassword = async (
  password: string,
  stored: string,
): Promise<{ valid: boolean; needsRehash: boolean }> => {
  if (stored.startsWith("$argon2")) {
    const valid = await argon2.verify(stored, password);

    return { valid, needsRehash: valid && argon2.needsRehash(stored) };
  }

  const valid = verifyLegacy(password, stored);

  return { valid, needsRehash: valid };
};

export { hashPassword, verifyPassword };
