import {
  Building2,
  Castle,
  MountainSnow,
  Trees,
  Umbrella,
  Utensils,
  type LucideIcon,
} from "lucide-react";

type Destination = {
  city: string;
  state: string;
  hint: string;
  homes: string;
  icon: LucideIcon;
  colours: string;
};

/** The cities in our sample data, shown in the Where panel and the footer. */
export const DESTINATIONS: Destination[] = [
  {
    city: "Goa",
    state: "Goa",
    hint: "Popular beach destination",
    homes: "Villa rentals",
    icon: Umbrella,
    colours: "bg-[#fdf6ee] text-[#c9893f]",
  },
  {
    city: "Manali",
    state: "Himachal Pradesh",
    hint: "For nature lovers",
    homes: "Cabin rentals",
    icon: MountainSnow,
    colours: "bg-[#eef6fb] text-[#4a86b0]",
  },
  {
    city: "Udaipur",
    state: "Rajasthan",
    hint: "For its stunning architecture",
    homes: "Heritage stays",
    icon: Castle,
    colours: "bg-[#fdf0ee] text-[#d0654f]",
  },
  {
    city: "Munnar",
    state: "Kerala",
    hint: "For tea gardens and cool air",
    homes: "Cottage rentals",
    icon: Trees,
    colours: "bg-[#eef5ef] text-[#3f7d4b]",
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    hint: "For its bustling nightlife",
    homes: "Flat rentals",
    icon: Building2,
    colours: "bg-[#f3f3f5] text-[#62646e]",
  },
  {
    city: "Bengaluru",
    state: "Karnataka",
    hint: "For its top-notch dining",
    homes: "Loft rentals",
    icon: Utensils,
    colours: "bg-[#f9f1f0] text-[#9c5a52]",
  },
];
