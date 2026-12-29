import Icon from "./Icon";

/** The round − and + beside a number. */
export default function StepButton({ label, sign, disabled, onClick }: {
  label: string; sign: "minus" | "plus"; disabled: boolean; onClick: () => void;
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} data-each /* every tap counts, early ones too (EarlyTaps.tsx) */
      className="relative grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft after:absolute after:-inset-1.5 text-hero-accent transition hover:bg-brand hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:bg-ink/6 disabled:text-muted/60">
      {/* 8 px from every side of the circle: whole pixels on any screen, so it is exactly in the middle. */}
      <Icon name={sign} className="size-5" strokeWidth={2.5} />
    </button>
  );
}
