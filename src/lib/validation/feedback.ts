import { z } from "zod";

export const COMMENT_MAX_LENGTH = 1000;

const CHOOSE_SCORE = "Escolha uma nota de 1 a 5.";

export const feedbackSchema = z.object({
  score: z
    .number(CHOOSE_SCORE)
    .int(CHOOSE_SCORE)
    .min(1, CHOOSE_SCORE)
    .max(5, CHOOSE_SCORE),
  comment: z
    .string("Escreva um comentário.")
    .trim()
    .min(1, "Escreva um comentário.")
    .max(
      COMMENT_MAX_LENGTH,
      `O comentário deve ter no máximo ${COMMENT_MAX_LENGTH} caracteres.`,
    ),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
