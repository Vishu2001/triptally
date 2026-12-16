import Image from "next/image";

export type PhotoName =
  | "train" | "bus" | "cab" | "flight"
  | "homestay" | "hotel" | "pool" | "palace"
  | "food" | "sights" | "money";

/** A small round photo, used where other sites have an icon. Size it with className. The words next to it say what it is. */
export default function Photo({ name, className = "" }: { name: PhotoName; className?: string }) {
  return <Image unoptimized src={`/photos/${name}.jpg`} alt="" width={88} height={88} className={`shrink-0 rounded-full object-cover ${className}`} />;
}
