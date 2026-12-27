import { Loader2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { BrandMark } from "@/shared/ui/brand-mark";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { FormField } from "@/shared/ui/form-field";
import { Input } from "@/shared/ui/input";

interface AuthShellProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-sm font-semibold tracking-wider uppercase"
          >
            <BrandMark />
            <span className="font-display text-foreground">
              FENIX BARBERSHOP
            </span>
          </Link>
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {subtitle}
          </p>
        </div>
        <Card>
          <CardContent className="pt-6">{children}</CardContent>
        </Card>
        {footer ? (
          <div className="text-muted-foreground text-center text-sm">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface AuthTextFieldProps {
  readonly id: string;
  readonly label: string;
  readonly type?: string | undefined;
  readonly autoComplete?: string | undefined;
  readonly placeholder?: string | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly required?: boolean | undefined;
  readonly className?: string | undefined;
  readonly registration: UseFormRegisterReturn;
}

export function AuthTextField({
  id,
  label,
  type = "text",
  autoComplete,
  placeholder,
  hint,
  error,
  required,
  className,
  registration,
}: AuthTextFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      {(aria) => (
        <Input
          {...aria}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={className}
          {...registration}
        />
      )}
    </FormField>
  );
}

export function AuthSubmitButton({
  isPending,
  label,
  pendingLabel,
}: {
  readonly isPending: boolean;
  readonly label: string;
  readonly pendingLabel: string;
}) {
  return (
    <Button type="submit" className="w-full" disabled={isPending}>
      {isPending ? (
        <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
      ) : null}
      <span>{isPending ? pendingLabel : label}</span>
    </Button>
  );
}
