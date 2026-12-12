import Image from "next/image";
import { useState } from "react";

// Each strip holds the 48 frames of one animation side by side, like a roll of film.
// The "film" animation in globals.css moves it along, one frame at a time.
const FRAMES = 48;
const stripOf = (name: string) => `/icons/${name}-move.webp`;

/** Downloads an animation early, so that it can start right after the click. */
export function prepareTabIcon(name: string) {
  new window.Image().src = stripOf(name);
}

/** Plays the icon's animation again from the start, unless it is still playing. */
export function replayTabIcon(tab: HTMLElement) {
  tab.querySelector("[data-strip]")?.getAnimations()[0]?.play();
}

type TabIconProps = { name: string; size: number; isCurrent: boolean };

/**
 * A still icon. When its tab becomes the current one, it plays its animation once and stays on
 * the last frame: the house keeps its door open and its lights on.
 */
export function TabIcon({ name, size, isCurrent }: TabIconProps) {
  return (
    <span
      className="group/icon relative block overflow-hidden"
      style={{ width: size, height: size }}
    >
      <Image
        src={`/icons/${name}.webp`}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="group-has-[.animate-film]/icon:opacity-0"
      />
      {isCurrent && <Strip name={name} size={size} />}
    </span>
  );
}

/** Takes the still icon's place as soon as it has loaded. */
function Strip({ name, size }: { name: string; size: number }) {
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    <Image
      data-strip
      src={stripOf(name)}
      alt=""
      width={size * FRAMES}
      height={size}
      unoptimized
      fetchPriority="low"
      onLoad={() => setIsLoaded(true)}
      className={`absolute top-0 left-0 max-w-none ${isLoaded ? "animate-film" : "opacity-0"}`}
    />
  );
}
