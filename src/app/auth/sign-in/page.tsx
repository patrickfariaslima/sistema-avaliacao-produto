import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Entrar
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Use o email e a senha da sua conta.
      </p>
      <SignInForm />
      <p className="mt-6 text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link
          href="/auth/sign-up"
          className="rounded-sm font-medium text-primary underline underline-offset-4"
        >
          Criar conta
        </Link>
      </p>
    </>
  );
}
