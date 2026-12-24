import Icon from "./Icon";

// The way back to the start page, for whoever opened a friend's link and wants a trip of their own. It loads the page
// again on purpose: nothing of the trip on screen comes along, and the browser's Back button returns to it.
export default function NewTrip({ className }: { className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/" className={className}><Icon name="plus" className="size-4.5" />New trip</a>
  );
}
