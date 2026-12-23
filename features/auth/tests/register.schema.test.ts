import { expect, test } from "@jest/globals";

import { registerSchema } from "../schemas/register.schema";

const fields = {
  email: "player@example.com",
  password: " password ",
  confirmPassword: " password ",
};

test("Удаляет пробелы по краям никнейма и сохраняет остальные поля", () => {
  const result = registerSchema.parse({ ...fields, nickname: "  Blue Fox  " });

  expect(result).toEqual({ ...fields, nickname: "Blue Fox" });
});

test.each(["", "   "])("Отклоняет пустой никнейм %j", (nickname) => {
  const result = registerSchema.safeParse({ ...fields, nickname });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0]).toMatchObject({
    path: ["nickname"],
    message: "Введите никнейм",
  });
});

test("Требует никнейм, даже если поле отсутствует", () => {
  const result = registerSchema.safeParse(fields);

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].path).toEqual(["nickname"]);
});
