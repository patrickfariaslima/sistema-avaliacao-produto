import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conta criada" };

export default function SignUpSuccessPage() {
  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-full bg-highlight text-foreground">
        <CheckIcon className="size-7" aria-hidden />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
        Conta criada com sucesso
      </h1>
      <p className="mt-2 text-muted-foreground">Seu cadastro foi concluído.</p>
    </>
  );
}
