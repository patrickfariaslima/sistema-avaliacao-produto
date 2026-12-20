import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Criar conta
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Para pessoas e empresas. Todos os campos são obrigatórios.
      </p>
      <SignUpForm />
      <p className="mt-6 text-muted-foreground">
        Já tem conta?{" "}
        <Link
          href="/auth/sign-in"
          className="rounded-sm font-medium text-primary underline underline-offset-4"
        >
          Entrar
        </Link>
      </p>
    </>
  );
}
