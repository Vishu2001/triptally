import { keep } from "./keep";

// Who's signed in on this device. How they get in and out is in lib/signIn.ts.

/** token: goes along with what they ask the API about themselves. */
type Account = { name: string; token: string };

const account = keep<Account>("localStorage", "triptally-account");

/** null: nobody, or the page is still loading. */
export const useAccount = () => account.use();
export const signedIn = () => account.get();
export const setAccount = (who: Account | null) => account.set(who);
