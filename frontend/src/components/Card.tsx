/** A section of the page: a heading, a line under it, and what it's about. aside: beside the heading where there's room.
    What's in it can go by the section's own width (@2xl: and so on): beside the planner that's a lot less than the screen's. */
export default function Card({ id, title, subtitle, aside, className = "", children }: {
  id?: string; title?: string; subtitle?: React.ReactNode; aside?: React.ReactNode; className?: string; children?: React.ReactNode;
}) {
  return (
    <section id={id} className={`panel @container p-4 sm:p-6 ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <div className="min-w-0 flex-1 basis-72">
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="mt-1.5 max-w-[60ch] leading-snug text-muted">{subtitle}</p>}
          </div>
          {aside}
        </div>
      )}
      {children && <div className={title ? "mt-4" : ""}>{children}</div>}
    </section>
  );
}
