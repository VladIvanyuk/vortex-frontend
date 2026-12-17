import { z } from "zod";

export const registerSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Введите электронную почту")
      .pipe(z.email("Введите корректный адрес электронной почты")),

    password: z
      .string()
      .min(1, "Введите пароль")
      .pipe(z.string().min(8, "Пароль должен содержать минимум 8 символов")),

    confirmPassword: z.string().min(1, "Введите пароль ещё раз"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли должны полностью совпадать",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
