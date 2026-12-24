import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in the page as it was built, true once it runs in the browser: for what depends on today's date. */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
