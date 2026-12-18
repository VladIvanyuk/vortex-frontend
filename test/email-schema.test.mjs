import assert from "node:assert/strict";
import { test } from "node:test";

import { emailSchema } from "../features/auth/schemas/email.schema.ts";

test("emailSchema trims whitespace around a valid address", () => {
  assert.equal(emailSchema.parse("  player@example.com  "), "player@example.com");
});

test("emailSchema rejects a whitespace-only address", () => {
  const result = emailSchema.safeParse("   ");

  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].message, "Введите электронную почту");
});

test("emailSchema rejects an invalid address", () => {
  const result = emailSchema.safeParse("player.example.com");

  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].message, "Введите корректный адрес электронной почты");
});
