import { ICONS, type CategoryId } from "@/lib/constants";

export default function AnimalIcon({
  cat,
  size = 16,
  stroke = "currentColor",
  strokeWidth = 1.8,
}: {
  cat: string;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  const d = ICONS[cat as CategoryId] ?? ICONS.all;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
