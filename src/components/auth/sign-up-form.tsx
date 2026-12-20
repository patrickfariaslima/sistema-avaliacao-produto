"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  CheckIcon,
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  PASSWORD_MIN_LENGTH,
  type SignUpInput,
  signUpSchema,
} from "@/lib/validation/sign-up";

const fields = [
  {
    name: "firstName",
    label: "Nome",
    type: "text",
    autoComplete: "given-name",
    span: "sm:col-span-1",
  },
  {
    name: "lastName",
    label: "Sobrenome",
    type: "text",
    autoComplete: "family-name",
    span: "sm:col-span-1",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    span: "sm:col-span-2",
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "new-password",
    span: "sm:col-span-2",
  },
  {
    name: "confirmPassword",
    label: "Confirmação de senha",
    type: "password",
    autoComplete: "new-password",
    span: "sm:col-span-2",
  },
] as const;

async function signUp(input: SignUpInput) {
  const response = await fetch("/api/v1/sign-up", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).catch(() => {
    throw new Error("Sem conexão com o servidor. Tente novamente.");
  });

  if (response.status !== 201) {
    const body: { message?: string } | null = await response
      .json()
      .catch(() => null);
    throw new Error(body?.message ?? "Não foi possível criar a conta.");
  }
}

export function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const password = useWatch({ control, name: "password" });
  const hasMinLength = password.length >= PASSWORD_MIN_LENGTH;
  const mutation = useMutation({
    mutationFn: signUp,
    onSuccess: () => {
      // A página pode ficar preservada na navegação: não manter a senha.
      reset();
      setShowPassword(false);
      router.push("/auth/sign-up/success");
    },
  });

  return (
    <form
      // Sem JavaScript, o padrão GET colocaria a senha na URL.
      method="post"
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
    >
      <FieldGroup className="grid grid-cols-1 gap-x-3 gap-y-5 sm:grid-cols-2">
        {fields.map((field) => {
          const error = errors[field.name];
          const isPassword = field.type === "password";
          const isMainPassword = field.name === "password";

          return (
            <Field
              key={field.name}
              data-invalid={Boolean(error)}
              className={`content-start gap-2 ${field.span}`}
            >
              <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
              <div className="relative">
                <Input
                  id={field.name}
                  type={isPassword && showPassword ? "text" : field.type}
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    isMainPassword ? "password-rule" : undefined
                  }
                  className={`h-12 rounded-xl bg-muted/60 px-3.5 text-base focus-visible:bg-background md:text-base ${isMainPassword ? "pr-12" : ""}`}
                  {...register(field.name)}
                />
                {isMainPassword && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label="Mostrar senhas"
                    aria-pressed={showPassword}
                    className="absolute top-1 right-1 flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="size-5" aria-hidden />
                    ) : (
                      <EyeIcon className="size-5" aria-hidden />
                    )}
                  </button>
                )}
              </div>
              {isMainPassword && !error && (
                <p
                  id="password-rule"
                  className={`flex items-center gap-1.5 text-sm ${hasMinLength ? "text-success" : "text-muted-foreground"}`}
                >
                  {hasMinLength && <CheckIcon className="size-4" aria-hidden />}
                  Pelo menos {PASSWORD_MIN_LENGTH} caracteres
                  {hasMinLength && <span className="sr-only">: atendido</span>}
                </p>
              )}
              <FieldError errors={[error]} />
            </Field>
          );
        })}

        {mutation.isError && (
          <Alert
            variant="destructive"
            className="border-destructive/30 bg-destructive/8 sm:col-span-2"
          >
            <CircleAlertIcon />
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          className="h-12 cursor-pointer rounded-xl text-base sm:col-span-2"
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Loader2Icon className="animate-spin" />}
          {mutation.isPending ? "Criando conta..." : "Criar conta"}
        </Button>
      </FieldGroup>
    </form>
  );
}
