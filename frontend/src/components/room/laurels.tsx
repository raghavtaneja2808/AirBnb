import Image from "next/image";
import type { ReactNode } from "react";

// Airbnb's own laurel images, loaded from their image server. They are not stored in this repo.
const FOLDER =
  "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-GuestFavorite/original";
const LEFT = `${FOLDER}/78b7687c-5acf-4ef8-a5ea-eda732ae3b2f.png?im_w=240`;
const RIGHT = `${FOLDER}/b4005b30-79ff-4287-860c-67829ecd7412.png?im_w=240`;

/** Puts its content between Airbnb's two laurels. */
export function Laurels({ className, children }: { className: string; children: ReactNode }) {
  const laurel = { width: 87, height: 132, unoptimized: true, className };
  return (
    <div className="flex justify-center">
      <Image {...laurel} src={LEFT} alt="" />
      {children}
      <Image {...laurel} src={RIGHT} alt="" />
    </div>
  );
}
