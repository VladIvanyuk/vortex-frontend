import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Введите электронную почту")
  .pipe(z.email("Введите корректный адрес электронной почты"));
