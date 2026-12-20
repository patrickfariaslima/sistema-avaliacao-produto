"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CircleAlertIcon, Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect } from "react";
import { useController, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  COMMENT_MAX_LENGTH,
  type FeedbackInput,
  feedbackSchema,
} from "@/lib/validation/feedback";
import { LoginPrompt } from "./login-prompt";
import { RatingInput } from "./rating-input";

class SessionExpiredError extends Error {}

async function publish(productId: string, input: FeedbackInput) {
  const response = await fetch(
    `/api/v1/products/${encodeURIComponent(productId)}/feedbacks`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  ).catch(() => {
    throw new Error("Sem conexão com o servidor. Tente novamente.");
  });

  if (response.status === 201) return;
  if (response.status === 401) throw new SessionExpiredError();

  const body: { message?: string } | null = await response
    .json()
    .catch(() => null);
  throw new Error(body?.message ?? "Não foi possível publicar a avaliação.");
}

export function FeedbackForm({ productId }: { productId: string }) {
  const router = useRouter();
  const id = useId();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { comment: "" },
  });
  const { field: score, fieldState } = useController({
    control,
    name: "score",
  });
  const mutation = useMutation({
    mutationFn: (input: FeedbackInput) => publish(productId, input),
    onSuccess: () => {
      reset({ comment: "" });
      // Busca de novo a lista renderizada no servidor.
      router.refresh();
    },
  });

  // A página fica preservada na navegação: não voltar com avisos antigos.
  const resetMutation = mutation.reset;
  useLayoutEffect(() => () => resetMutation(), [resetMutation]);

  if (mutation.error instanceof SessionExpiredError) {
    return (
      <div role="alert" className="flex flex-col gap-3">
        <p className="text-destructive">
          Sua sessão expirou. Entre novamente para publicar.
        </p>
        <LoginPrompt />
      </div>
    );
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="flex flex-col items-start gap-6 border-t pt-8"
    >
      <h3 className="font-display text-xl font-semibold">
        Avalie este produto
      </h3>

      <RatingInput
        value={score.value}
        onChange={(value) => {
          mutation.reset();
          score.onChange(value);
        }}
        onBlur={score.onBlur}
        inputRef={score.ref}
        error={fieldState.error?.message}
      />

      <div className="flex w-full flex-col gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          Comentário
        </label>
        <textarea
          id={id}
          rows={4}
          maxLength={COMMENT_MAX_LENGTH}
          aria-invalid={Boolean(errors.comment)}
          aria-describedby={`${id}-hint`}
          className="w-full resize-y rounded-xl border border-input bg-muted/60 px-3.5 py-3 text-base outline-none focus-visible:border-ring focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          {...register("comment")}
        />
        <p
          id={`${id}-hint`}
          role={errors.comment ? "alert" : undefined}
          className={`text-sm ${errors.comment ? "text-destructive" : "text-muted-foreground"}`}
        >
          {errors.comment?.message ?? `Até ${COMMENT_MAX_LENGTH} caracteres.`}
        </p>
      </div>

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
        className="h-12 w-full cursor-pointer rounded-xl px-6 text-base sm:w-auto"
        disabled={mutation.isPending}
      >
        {mutation.isPending && <Loader2Icon className="animate-spin" />}
        {mutation.isPending ? "Publicando..." : "Publicar avaliação"}
      </Button>

      <output className="text-sm text-success">
        {mutation.isSuccess ? "Avaliação publicada." : ""}
      </output>
    </form>
  );
}
