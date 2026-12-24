// The name on a luggage tag. The mark counts like a tally, four strokes and a fifth across,
// and the fifth is a flight. The browser tab's icon is the same drawing (app/icon.svg).

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#f2562c" />
      <path d="M14 18v31M25 18v31M36 18v31M47 30v19" stroke="#fff6e8" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M7 49L42 24" stroke="#f2562c" strokeWidth="11" />
      <path d="M7 49L42 24" stroke="#1d120d" strokeWidth="5" strokeLinecap="round" />
      <path transform="translate(47.5 20) rotate(54.5) scale(1.15) translate(-11.5 -12)" fill="#1d120d" stroke="#f2562c" strokeWidth="1.6" paintOrder="stroke"
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
    </svg>
  );
}

/** Hangs from the top of the page by its string, and sways a little when pointed at. In a narrow container it's only the mark. It leads to the start page, as NewTrip.tsx does. */
export default function Logo() {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/" className="luggage-tag" aria-label="TripTally home">
      <svg className="absolute bottom-1/2 left-[0.45rem] h-24 w-9 overflow-visible" viewBox="0 0 36 96" fill="none" aria-hidden="true">
        <path d="M9 96C2 70 4 40 16 0M9 96C18 72 20 40 24 0" stroke="#1d120d" strokeOpacity="0.5" strokeWidth="3.4" />
        <path d="M9 96C2 70 4 40 16 0M9 96C18 72 20 40 24 0" stroke="#f6e7cf" strokeWidth="1.8" />
      </svg>
      <span className="luggage-tag-card" aria-hidden="true">
        <LogoMark className="size-7 sm:size-9" />
        <span className="text-[1.2rem] leading-none font-bold tracking-(--tight) @max-[9.3rem]:hidden sm:text-[1.6rem]">Trip<span className="text-[#d8421a]">Tally</span></span>
      </span>
    </a>
  );
}
