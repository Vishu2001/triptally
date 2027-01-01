import { keep } from "./keep";

// Who's signed in on this device. How they get in and out is in lib/signIn.ts.

/**
 * email: for themselves only, in their profile. Missing for whoever signed in before we asked Google for it.
 * token: goes along with what they ask the API about themselves.
 */
type Account = { name: string; email?: string | null; token: string };

// The page looks here before it's drawn, too (app/layout.tsx).
const account = keep<Account>("localStorage", "triptally-account");

/** null: nobody, or the page is still loading. */
export const useAccount = () => account.use();
export const signedIn = () => account.get();
export const setAccount = (who: Account | null) => account.set(who);

/** What the API says about them now. */
export function updateAccount({ name, email }: Omit<Account, "token">) {
  const now = account.get();
  if (now) account.set({ ...now, name, email });
}

/** The letter on the button to their profile. app/layout.tsx works it out the same way. */
export const initialOf = (name: string) => [...name][0].toUpperCase();
