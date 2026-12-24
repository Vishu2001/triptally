import Icon, { type IconName } from "./Icon";

/** One choice in a row, as a radio button: a travel style or a way of travelling. off: it can't be used, and a tap says why. */
export default function Choice({ name, value, icon, label, price, time, title, checked, boxed = false, off = false, onPick }: {
  name: string; value: string; icon: IconName; label: string; price?: string; time?: string; title?: string; checked: boolean; boxed?: boolean; off?: boolean; onPick: () => void;
}) {
  return (
    <label className={off ? "cursor-not-allowed" : "cursor-pointer"} title={title}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onPick} aria-disabled={off} className="sr-only" />
      <span className="choice" data-boxed={boxed || undefined} data-off={off || undefined}>
        <Icon name={icon} className="size-6" />{label}
        {price && <span className="choice-price"><b>{price}</b>{time && <small>{time}</small>}</span>}
        {boxed && checked && <span className="choice-tick"><Icon name="check" className="size-3" strokeWidth={3.5} /></span>}
      </span>
    </label>
  );
}

/** Said under a row of choices about one of them, and points up at it. of: how many there are. */
export function ChoiceNote({ text, at, of }: { text?: string; at: number; of: number }) {
  return (
    <div role="status">
      {text && <p key={text} className="speech mt-2.5" style={{ "--at": `${((at + 0.5) / of) * 100}%` } as React.CSSProperties}>{text}</p>}
    </div>
  );
}
