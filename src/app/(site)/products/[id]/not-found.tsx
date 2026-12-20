import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Produto não encontrado
      </h1>
      <p className="text-muted-foreground">
        O endereço pode estar errado ou o produto não existe mais.
      </p>
      <Button asChild className="h-11 rounded-xl px-4">
        <Link href="/">Ver produtos</Link>
      </Button>
    </div>
  );
}
