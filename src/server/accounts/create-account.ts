import "server-only";
import { nanoid } from "nanoid";
import type { SignUpInput } from "@/lib/validation/sign-up";
import { hashPassword } from "./password";
import { insertAccount } from "./repository";

export async function createAccount(input: SignUpInput) {
  const id = nanoid();

  await insertAccount({
    id,
    first_name: input.firstName,
    last_name: input.lastName,
    email: input.email,
    password: await hashPassword(input.password),
  });

  return { id };
}
