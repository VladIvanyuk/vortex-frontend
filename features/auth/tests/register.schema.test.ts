import { expect, test } from "@jest/globals";

import { registerSchema } from "../schemas/register.schema";

const fields = {
  email: "player@example.com",
  password: " password ",
  confirmPassword: " password ",
};

test("registration trims only outer nickname whitespace and preserves the other fields", () => {
  const result = registerSchema.parse({ ...fields, nickname: "  Blue Fox  " });

  expect(result).toEqual({ ...fields, nickname: "Blue Fox" });
});

test.each(["", "   "])("registration rejects nickname %j", (nickname) => {
  const result = registerSchema.safeParse({ ...fields, nickname });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]).toMatchObject({
    path: ["nickname"],
    message: "Введите никнейм",
  });
});

test("registration requires a nickname even when the field is omitted", () => {
  const result = registerSchema.safeParse(fields);

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].path).toEqual(["nickname"]);
});
