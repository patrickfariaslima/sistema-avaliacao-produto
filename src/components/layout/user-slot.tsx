import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Provisório: a feature de sign-in mostra aqui o usuário logado. */
export function UserSlot() {
  return (
    <Button asChild size="lg" className="px-4">
      <Link href="/auth/sign-in">Entrar</Link>
    </Button>
  );
}
