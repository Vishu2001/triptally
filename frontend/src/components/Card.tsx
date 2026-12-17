// Shared panel used by the form and every result section.
export default function Card({ id, title, subtitle, className = "", children }: {
  id?: string;
  title?: string; subtitle?: string; className?: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className={`rounded-3xl border border-line panel p-5 sm:p-6 ${className}`}>
      {title && <h2 className="text-2xl">{title}</h2>}
      {subtitle && <p className="mt-0.5 max-w-[60ch] text-sm text-muted">{subtitle}</p>}
      {title ? <div className="mt-5">{children}</div> : children}
    </section>
  );
}
