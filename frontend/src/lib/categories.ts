import {
  Building2,
  Castle,
  Gem,
  MountainSnow,
  Sailboat,
  TentTree,
  Trees,
  Umbrella,
  WavesLadder,
  type LucideIcon,
} from "lucide-react";

/** The slugs match Listing.category in the backend. */
export const CATEGORIES: { slug: string; label: string; icon: LucideIcon }[] = [
  { slug: "beach", label: "Beachfront", icon: Umbrella },
  { slug: "pools", label: "Amazing pools", icon: WavesLadder },
  { slug: "mountains", label: "Mountains", icon: MountainSnow },
  { slug: "cabins", label: "Cabins", icon: TentTree },
  { slug: "lakes", label: "Lakeside", icon: Sailboat },
  { slug: "heritage", label: "Heritage", icon: Castle },
  { slug: "countryside", label: "Countryside", icon: Trees },
  { slug: "city", label: "City stays", icon: Building2 },
  { slug: "luxe", label: "Luxe", icon: Gem },
];
