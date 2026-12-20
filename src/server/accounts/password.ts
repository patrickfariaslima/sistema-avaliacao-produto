import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;

// O salt é gerado pelo bcrypt e fica dentro do próprio hash.
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}
