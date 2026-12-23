import { expect, test } from "@jest/globals";

import { emailSchema } from "../schemas/email.schema";

test("Удаляет пробелы по краям корректного адреса почты", () => {
  expect(emailSchema.parse("  player@example.com  ")).toBe("player@example.com");
});

test.each([
  ["   ", "Введите электронную почту"],
  ["player.example.com", "Введите корректный адрес электронной почты"],
])("Отклоняет некорректный адрес почты %j", (email, message) => {
  const result = emailSchema.safeParse(email);

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe(message);
});
