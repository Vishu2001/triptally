import type { SVGProps } from "react";

const PATHS = {
  menu: "M3 6h18M3 12h18M3 18h18",
  share: "M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2",
  receipt: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6m-6 5h6",
  ticket: "M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 5v3m0 3v2m0 3v3",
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
  calendarPlus: "M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5ZM4 10h16M8 3v4M16 3v4M12 12.5v5M9.5 15h5",
  users: "M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2 20v-1.5A4.5 4.5 0 0 1 6.5 14h4a4.5 4.5 0 0 1 4.5 4.5V20M15.5 4.7a3.5 3.5 0 0 1 0 6.6M18 14.3a4.5 4.5 0 0 1 4 4.2V20",
  sign: "M12 3v2m0 6v10M9 21h6M6 5h11l3 3-3 3H6Z",
  bookmark: "M6.5 4h11v16.5L12 16.5l-5.5 4Z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  close: "M6 6l12 12M18 6 6 18",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.5 2",
  bed: "M3 18V7m0 8h18v3m0-3v-4H3",
  bulb: "M9 17.5h6M10 21h4M9 17.5c0-2.5-3-3.8-3-8a6 6 0 0 1 12 0c0 4.2-3 5.5-3 8",
  cash: "M3 6h18v12H3ZM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM6 12h.01M18 12h.01",
  mountain: "M2.5 19 9 7l4 7 2-3 6.5 8Z",
  springs: "M8 4c-2 2.5 2 4 0 7m4-8c-2 3 2 5 0 8m4-7c-2 2.5 2 4 0 7M3 15c2 4 4 4 6 2 2 2 4 2 6 0 2 2 4 2 6-2",
  wave: "M2 9c3-3 5-3 7 0s4 3 7 0 4-3 6-1M2 16c3-3 5-3 7 0s4 3 7 0 4-3 6-1",
  rain: "M7 15a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8a3.5 3.5 0 0 1 .5 7ZM8 18l-1 3m5.5-3-1 3m5.5-3-1 3",
  cold: "M12 2v20M3.5 7l17 10M20.5 7l-17 10M9.5 4 12 6.5 14.5 4m-5 16 2.5-2.5 2.5 2.5",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2.5m0 15V22M2 12h2.5m15 0H22M5 5l1.7 1.7m10.6 10.6L19 19M19 5l-1.7 1.7M6.7 17.3 5 19",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5Z",
  phone: "M8 2h8a1.5 1.5 0 0 1 1.5 1.5v17A1.5 1.5 0 0 1 16 22H8a1.5 1.5 0 0 1-1.5-1.5v-17A1.5 1.5 0 0 1 8 2ZM11 18.5h2",
  boat: "M3 15h18l-3 5H6ZM12 15V3l6 9h-6M9 12V7",
  bike: "M9.5 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM21.5 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM6 16l3-7h6l3 7M9 9l3 7 4-5M8 6.5h2.5M15 9l-1-3h2.5",
  shirt: "M8 3 2.5 6.5l2 4L7 9.5V21h10V9.5l2.5 1 2-4L16 3a4 4 0 0 1-8 0Z",
  next: "M9 5l7 7-7 7",
  out: "M8 16 17 7M9 7h8v8",
  plus: "M12 5v14M5 12h14",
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
