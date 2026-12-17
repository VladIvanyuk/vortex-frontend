import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type AuthFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  endAdornment?: ReactNode;
};

export function AuthField({
  id,
  label,
  icon: Icon,
  error,
  endAdornment,
  className,
  "aria-describedby": describedBy,
  ...props
}: AuthFieldProps) {
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id} className="sr-only">
        {label}
      </FieldLabel>

      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-white/60"
        />
        <Input
          placeholder={label}
          {...props}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? [describedBy, errorId].filter(Boolean).join(" ") : describedBy}
          className={cn(
            "h-11 rounded-xl border-white/15 bg-white/5 pl-11 text-white placeholder:text-white/60 focus-visible:border-white/40 focus-visible:ring-white/10 dark:bg-white/5",
            endAdornment && "pr-11",
            className,
          )}
        />
        {endAdornment && (
          <div className="absolute top-1/2 right-1 flex -translate-y-1/2">{endAdornment}</div>
        )}
      </div>

      {error && (
        <FieldError id={errorId} className="text-red-300">
          {error}
        </FieldError>
      )}
    </Field>
  );
}
