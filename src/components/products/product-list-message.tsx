import { Button } from "@/components/ui/button";

/** Estados de lista vazia e de falha no primeiro carregamento. */
export function ProductListMessage({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div role={onRetry ? "alert" : undefined} className="border-t py-10">
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-prose text-muted-foreground">{description}</p>
      {onRetry && (
        <Button size="lg" className="mt-5" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
