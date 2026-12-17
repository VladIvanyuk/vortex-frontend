"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";

import { AuthField } from "./auth-field";

type AuthFieldProps = ComponentProps<typeof AuthField>;

type PasswordFieldProps = Omit<AuthFieldProps, "type" | "icon" | "endAdornment"> & {
  toggleLabel?: string;
};

export function PasswordField({ toggleLabel = "пароль", ...props }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <AuthField
      {...props}
      type={showPassword ? "text" : "password"}
      icon={LockKeyhole}
      endAdornment={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`${showPassword ? "Скрыть" : "Показать"} ${toggleLabel}`}
          aria-controls={props.id}
          onClick={() => setShowPassword((prev) => !prev)}
          className="text-muted-foreground hover:text-link"
        >
          {showPassword ? <EyeOff /> : <Eye />}
        </Button>
      }
    />
  );
}
