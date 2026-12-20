"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
} from "lucide-react";
import { useId, useLayoutEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type SignInInput, signInSchema } from "@/lib/validation/sign-in";

const inputClassName =
  "h-12 rounded-xl bg-muted/60 px-3.5 text-base focus-visible:bg-background md:text-base";

async function signIn(input: SignInInput) {
  const response = await fetch("/api/v1/sign-in", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).catch(() => {
    throw new Error("Sem conexão com o servidor. Tente novamente.");
  });

  if (!response.ok) {
    const body: { message?: string } | null = await response
      .json()
      .catch(() => null);
    throw new Error(body?.message ?? "Não foi possível entrar.");
  }
}

export function SignInForm() {
  // A página de cadastro pode continuar no DOM, oculta, com os mesmos campos.
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    resetField,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: () => {
      reset();
      setShowPassword(false);
      // Carga completa de propósito: descarta o cabeçalho "Entrar" guardado pelo
      // roteador. O `replace` tira o login do histórico.
      window.location.replace("/");
    },
  });
  const { reset: resetMutation } = mutation;

  // Ao sair da página ela fica preservada: não manter a senha nem o erro.
  useLayoutEffect(
    () => () => {
      resetField("password");
      setShowPassword(false);
      resetMutation();
    },
    [resetField, resetMutation],
  );

  const isBusy = mutation.isPending || mutation.isSuccess;

  return (
    <form
      // Sem JavaScript, o padrão GET colocaria a senha na URL.
      method="post"
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
    >
      <FieldGroup className="gap-5">
        <Field data-invalid={Boolean(errors.email)} className="gap-2">
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            className={inputClassName}
            {...register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field data-invalid={Boolean(errors.password)} className="gap-2">
          <FieldLabel htmlFor={`${id}-password`}>Senha</FieldLabel>
          <div className="relative">
            <Input
              id={`${id}-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              className={`${inputClassName} pr-12`}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label="Mostrar senha"
              aria-pressed={showPassword}
              className="absolute top-1 right-1 flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {showPassword ? (
                <EyeOffIcon className="size-5" aria-hidden />
              ) : (
                <EyeIcon className="size-5" aria-hidden />
              )}
            </button>
          </div>
          <FieldError errors={[errors.password]} />
        </Field>

        {mutation.isError && (
          <Alert
            variant="destructive"
            className="border-destructive/30 bg-destructive/8"
          >
            <CircleAlertIcon />
            <AlertDescription>{mutation.error.message}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          className="h-12 cursor-pointer rounded-xl text-base"
          disabled={isBusy}
        >
          {isBusy && <Loader2Icon className="animate-spin" />}
          {isBusy ? "Entrando..." : "Entrar"}
        </Button>
      </FieldGroup>
    </form>
  );
}
