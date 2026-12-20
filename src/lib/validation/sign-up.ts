import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
// O bcrypt ignora tudo o que passa de 72 bytes.
export const PASSWORD_MAX_BYTES = 72;

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Informe o ${label}.`)
    .max(100, `O ${label} deve ter no máximo 100 caracteres.`);

export const signUpSchema = z
  .object({
    firstName: name("nome"),
    lastName: name("sobrenome"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Informe um email válido.").max(254, "Email muito longo.")),
    password: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
      )
      .refine(
        (value) => new TextEncoder().encode(value).length <= PASSWORD_MAX_BYTES,
        "A senha é longa demais.",
      ),
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não conferem.",
    // Compara as senhas mesmo que outros campos ainda estejam inválidos.
    when: ({ value }) =>
      z
        .object({ password: z.string(), confirmPassword: z.string().min(1) })
        .safeParse(value).success,
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
