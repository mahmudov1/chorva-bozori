import { Play } from "lucide-react";
import { grad, sgrad } from "@/lib/constants";
import { isVideo } from "@/lib/media";
import AnimalIcon from "./AnimalIcon";
import ServiceIcon from "./ServiceIcon";

function PlayBadge({ size = 34 }: { size?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span
        className="flex items-center justify-center rounded-full bg-[rgba(20,26,22,.55)] backdrop-blur-[2px]"
        style={{ width: size, height: size }}
      >
        <Play size={size * 0.5} strokeWidth={2} fill="#fff" className="ml-[1px] text-white" />
      </span>
    </div>
  );
}

// E'lon/xizmat medisi: haqiqiy foto/video boʻlsa object-cover, boʻlmasa kategoriya-rangli
// gradient placeholder (e'lon → AnimalIcon, xizmat → ServiceIcon).
// videoControls=true → <video controls loop> (detal oynasi); aks holda preview kadr + play belgisi.
export default function MediaFill({
  category,
  images,
  index = 0,
  iconSize = 82,
  strokeWidth = 1.4,
  iconOpacity = 0.55,
  className = "",
  kind = "listing",
  videoControls = false,
  showPlayBadge = true,
  playBadgeSize = 34,
}: {
  category: string;
  images: string[];
  index?: number;
  iconSize?: number;
  strokeWidth?: number;
  iconOpacity?: number;
  className?: string;
  kind?: "listing" | "service";
  videoControls?: boolean;
  showPlayBadge?: boolean;
  playBadgeSize?: number;
}) {
  const url = images.length > 0 ? images[index % images.length] : null;

  if (url) {
    if (isVideo(url)) {
      if (videoControls) {
        return (
          <video
            src={url}
            controls
            playsInline
            loop
            className={`absolute inset-0 h-full w-full bg-black object-cover ${className}`}
          />
        );
      }
      // Preview: birinchi kadr (#t=0.1 seek) + markazda play belgisi
      return (
        <>
          <video
            src={`${url}#t=0.1`}
            muted
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full object-cover ${className}`}
          />
          {showPlayBadge && <PlayBadge size={playBadgeSize} />}
        </>
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" className={`absolute inset-0 h-full w-full object-cover ${className}`} />
    );
  }

  const bg = kind === "service" ? sgrad(category, index) : grad(category, index);
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center ${className}`}
      style={{ background: bg }}
    >
      {kind === "service" ? (
        <ServiceIcon
          cat={category}
          size={iconSize}
          color={`rgba(255,255,255,${iconOpacity})`}
          strokeWidth={strokeWidth}
        />
      ) : (
        <AnimalIcon
          cat={category}
          size={iconSize}
          stroke={`rgba(255,255,255,${iconOpacity})`}
          strokeWidth={strokeWidth}
        />
      )}
    </div>
  );
}
