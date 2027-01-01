import { setAccount } from "./account";
import { accountApi } from "./accountApi";
import { keep } from "./keep";
import { forgetSavedTrips } from "./myTrips";
import { forgetAccountVotes } from "./polls";
import { useHydrated } from "./useHydrated";

// Signing in with Google, by going to its page and coming back: that works in every browser, and none of Google's code runs
// on our pages. Google gives us a code, the API swaps it for who they are, and this device gets a token of our own.
// https://developers.google.com/identity/protocols/oauth2/web-server

/** Our client at Google. Everyone can see it in the address of Google's page. "": signing in is switched off. */
const CLIENT = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "931082986318-4vq20k830rool476oholvoodl7eeiagf.apps.googleusercontent.com";
/** Where Google sends them back to (app/signed-in). It's in the client's settings at Google and in the API too. */
const RETURN_PAGE = "/signed-in";

/** What this tab has to remember until it's back. back: the page they were on. The rest are random letters that prove it's the same tab. */
type Errand = { back: string; state: string; nonce: string; verifier: string };
const errand = keep<Errand>("sessionStorage", "triptally-sign-in");

/** Inside another app, like Instagram, Google signs nobody in: such an app could read along. */
const inAnApp = () => /; wv\)|Instagram|FBAN|FBAV|Snapchat|LinkedInApp/.test(navigator.userAgent) || (/iPhone|iPad/.test(navigator.userAgent) && !/Safari\//.test(navigator.userAgent));

/** The page as it was built says yes, which is right for nearly everyone. */
export function useCanSignIn() {
  const hydrated = useHydrated();
  return CLIENT !== "" && !(hydrated && inAnApp());
}

const letters = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const random = () => letters(crypto.getRandomValues(new Uint8Array(32)));

/** Off to Google. Whoever has done it before is back in a moment, without another tap. */
export async function signIn(back = window.location.pathname + window.location.search) {
  const state = random(), nonce = random(), verifier = random();
  errand.set({ back, state, nonce, verifier });
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: CLIENT, redirect_uri: window.location.origin + RETURN_PAGE, response_type: "code", scope: "openid profile email",
    state, nonce, code_challenge: letters(new Uint8Array(hash)), code_challenge_method: "S256",
  })}`);
}

/** The page they left for Google. */
export const cameFrom = () => errand.get()?.back ?? "/";

/** Back from Google: signs this device in, and answers where to go on. Whoever pressed Cancel there goes on as before. */
export async function finishSignIn() {
  const answer = new URLSearchParams(window.location.search), code = answer.get("code"), asked = errand.get();
  window.history.replaceState(null, "", RETURN_PAGE); // the code works only once, and here it's no use to anyone else
  if (!asked || answer.get("state") !== asked.state) throw new Error("That took too long, or it began in another tab. Please try again.");
  if (code) setAccount(await accountApi.signIn(code, asked.verifier, asked.nonce));
  errand.set(null);
  return asked.back;
}

/** What's in the account leaves this device. */
function leave() {
  setAccount(null);
  forgetSavedTrips();
  forgetAccountVotes();
}

export function signOut() {
  accountApi.signOut().catch(() => {}); // it takes the token along before it's gone
  leave();
}

export async function deleteAccount() {
  await accountApi.deleteAccount();
  leave();
}
