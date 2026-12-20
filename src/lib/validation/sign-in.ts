import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Informe um email válido.").max(254, "Email muito longo.")),
  // Sem a regra de tamanho mínimo do cadastro: aqui a senha só é conferida.
  password: z.string().min(1, "Informe a senha."),
});

export type SignInInput = z.infer<typeof signInSchema>;
