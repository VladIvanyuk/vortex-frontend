import { ApiError } from "@/lib/api/api-error";

type RegistrationErrorField = "email" | "nickname";

export function getRegistrationErrorField(error: Error): RegistrationErrorField | undefined {
  if (!(error instanceof ApiError) || error.status !== 409) {
    return undefined;
  }

  switch (error.code) {
    case "EMAIL_ALREADY_EXISTS":
      return "email";
    case "NICKNAME_ALREADY_EXISTS":
      return "nickname";
    default:
      return undefined;
  }
}
