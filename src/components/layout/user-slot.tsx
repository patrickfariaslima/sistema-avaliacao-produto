import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import Link from "next/link";
import { Avatar } from "radix-ui";
import { Button } from "@/components/ui/button";
import { findAccountById } from "@/server/accounts/repository";
import { getSession } from "@/server/auth/session";

const MENU_ID = "user-menu";

async function getCurrentAccount() {
  // Fora do `try`: ler o cookie usa exceções para adiar o prerender.
  const session = await getSession();
  if (!session) return null;

  try {
    const account = await findAccountById(session.accountId);
    return account?.active ? account : null;
  } catch (error) {
    // Uma falha no banco não deve derrubar a página por causa do cabeçalho.
    console.error(error);
    return null;
  }
}

export async function UserSlot() {
  const account = await getCurrentAccount();

  if (!account) {
    return (
      <Button asChild size="lg" className="px-4">
        <Link href="/auth/sign-in">Entrar</Link>
      </Button>
    );
  }

  const fullName = `${account.first_name} ${account.last_name}`;
  const initials = `${account.first_name.charAt(0)}${account.last_name.charAt(0)}`;
  // A semente é o id: nome e email não saem para o serviço externo.
  const avatarUrl = `https://api.dicebear.com/11.x/thumbs/svg?seed=${encodeURIComponent(account.id)}`;

  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-lg py-1 pr-1 pl-1 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Avatar.Root className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
          <Avatar.Image
            src={avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="size-full"
          />
          <Avatar.Fallback
            aria-hidden="true"
            className="text-sm font-semibold text-primary"
          >
            {initials}
          </Avatar.Fallback>
        </Avatar.Root>
        <span className="flex max-w-60 min-w-0 flex-col text-sm leading-tight">
          <span className="truncate font-semibold">{fullName}</span>
          <span className="truncate text-muted-foreground">
            {account.email}
          </span>
        </span>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </button>

      <div
        id={MENU_ID}
        popover="auto"
        className="inset-auto top-14 right-[max(1.25rem,calc(50vw-33.5rem))] m-0 w-64 rounded-xl border bg-background p-2 text-foreground shadow-lg sm:right-[max(2.5rem,calc(50vw-33.5rem))]"
      >
        <div className="border-b px-2.5 pt-1.5 pb-3 text-sm [overflow-wrap:anywhere]">
          <p className="font-semibold">{fullName}</p>
          <p className="text-muted-foreground">{account.email}</p>
        </div>
        <form action="/api/v1/sign-out" method="post" className="pt-2">
          <Button
            type="submit"
            variant="ghost"
            className="h-10 w-full cursor-pointer justify-start gap-2.5 px-2.5"
          >
            <LogOutIcon aria-hidden />
            Sair
          </Button>
        </form>
      </div>
    </>
  );
}
