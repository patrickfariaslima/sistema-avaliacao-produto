import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LoginPrompt() {
  return (
    <div className="rounded-xl bg-muted p-6">
      <h3 className="font-display text-xl font-semibold">Entre para avaliar</h3>
      <p className="mt-2 text-muted-foreground">
        Só quem tem conta pode publicar uma avaliação.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild className="h-11 rounded-xl px-5">
          <Link href="/auth/sign-in">Entrar</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-xl px-5">
          <Link href="/auth/sign-up">Criar conta</Link>
        </Button>
      </div>
    </div>
  );
}
