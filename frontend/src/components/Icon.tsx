import type { SVGProps } from "react";

const PATHS = {
  utensils: "M4 3v5a3 3 0 0 0 6 0V3M7 3v5m0 3v10M19 3c-3 2-4 5-4 10h4m0-10v18",
  camera: "M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  reserve: "M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3ZM9 12h6m-3-3v6",
  pin: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 20 20",
  homestay: "M3 20 12 4l9 16ZM9 20l3-6 3 6M10 2l2 2 2-2",
  hotel: "M3 19V6m0 10h18v3m0-3v-4a3 3 0 0 0-3-3h-6v7M3 13h9M9 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
  pool: "M5 21V4h14v17M2 21h20M9 8h1m4 0h1M9 12h1m4 0h1M10 21v-5h4v5",
  palace: "M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12",
  money: "M5 5h14M5 9h14M7 5h3a4.5 4.5 0 0 1 0 9H6l8 7",
  train: "M5 15V6q0-3 7-3t7 3v9q0 3-3 3H8q-3 0-3-3ZM5 11h14M12 4v7M8 14.5h.5m7 0h.5M9 18l-3 3m9-3 3 3",
  bus: "M4 17V6q0-3 3-3h10q3 0 3 3v11q0 2-2 2H6q-2 0-2-2ZM4 7h16M4 13h16M8 16h.5m7 0h.5M7 19v2m10-2v2M2 9v2m20-2v2",
  flight: "M10 9V5c0-4 4-4 4 0v4l8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2Z",
  cab: "M4 11l2-5q.5-1 2-1h8q1.5 0 2 1l2 5M4 11h16l1 2v5H3v-5ZM6 14.5h2m8 0h2M5 18v2m14-2v2",
  calendar: "M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5ZM4 10h16M8 3v4M16 3v4",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "size-5", ...rest }: { name: IconName } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={`shrink-0 ${className}`} {...rest}>
      <path d={PATHS[name]} />
    </svg>
  );
}
