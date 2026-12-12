import {
  Building2,
  Castle,
  House,
  MountainSnow,
  Sailboat,
  Sofa,
  TentTree,
  Tractor,
  TreePalm,
  TreePine,
  Trees,
  Umbrella,
  type LucideIcon,
} from "lucide-react";

/** What kinds of home there are. The same list is in backend/app/schemas/hosting.py. */
export const PROPERTY_TYPES: { name: string; icon: LucideIcon }[] = [
  { name: "House", icon: House },
  { name: "Flat", icon: Building2 },
  { name: "Villa", icon: TreePalm },
  { name: "Cabin", icon: TentTree },
  { name: "Cottage", icon: Trees },
  { name: "Chalet", icon: MountainSnow },
  { name: "Loft", icon: Sofa },
  { name: "Resort", icon: Umbrella },
  { name: "Haveli", icon: Castle },
  { name: "Treehouse", icon: TreePine },
  { name: "Farm stay", icon: Tractor },
  { name: "Houseboat", icon: Sailboat },
];
