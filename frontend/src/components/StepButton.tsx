/** The round − and + beside a number. */
export default function StepButton({ label, disabled, onClick, children }: {
  label: string; disabled: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="relative grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft after:absolute after:-inset-1.5 text-2xl leading-none font-semibold text-hero-accent transition hover:bg-brand hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:bg-ink/6 disabled:text-muted/60">
      {children}
    </button>
  );
}
