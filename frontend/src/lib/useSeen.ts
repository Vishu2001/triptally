import { useEffect, useState, type RefObject } from "react";

/** True from the moment enough of the element has come on screen. */
export function useSeen(ref: RefObject<HTMLElement | null>, threshold = 0.3) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setSeen(true); }, { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold, seen]);
  return seen;
}
