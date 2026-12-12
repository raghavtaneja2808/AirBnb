import type { ComponentType } from "react";
import type { HomeForm } from "@/lib/api/types";
import { formatPrice, plural } from "@/lib/format";
import { AmenitiesField } from "./fields/amenities-field";
import { BasicsField } from "./fields/basics-field";
import type { FieldProps } from "./fields/field-props";
import { LocationField } from "./fields/location-field";
import { PhotosField } from "./fields/photos-field";
import { PlaceField } from "./fields/place-field";
import { PriceField } from "./fields/price-field";
import { TypeField } from "./fields/type-field";
import { DescriptionField, TitleField } from "./fields/words-field";

export type Question = {
  /** The short name in the editor. */
  label: string;
  /** The question on the "Add a home" screens, and a grey line below it. */
  title: string;
  hint?: string;
  /** "Add a home" has three parts. */
  part: 1 | 2 | 3;
  /** The component that asks for the answer. */
  Field: ComponentType<FieldProps>;
  /** Next stays grey until this is true. */
  isAnswered: (home: HomeForm) => boolean;
  /** The answer in a few words, for the editor. */
  summary: (home: HomeForm) => string;
};

/** Everything we ask about a home. "Add a home" and the editor both use this list. */
export const QUESTIONS: Question[] = [
  {
    label: "Property type",
    title: "Which of these best describes your place?",
    part: 1,
    Field: TypeField,
    isAnswered: (home) => home.property_type !== "",
    summary: (home) => home.property_type,
  },
  {
    label: "Type of place",
    title: "What type of place will guests have?",
    part: 1,
    Field: PlaceField,
    isAnswered: (home) => home.room_type !== "",
    summary: (home) => (home.room_type === "private_room" ? "Private room" : "Entire place"),
  },
  {
    label: "Location",
    title: "Where's your place located?",
    hint: "Guests only see the area. They get the exact address after booking.",
    part: 1,
    Field: LocationField,
    isAnswered: (home) => home.city !== "",
    summary: (home) => `${home.city}, ${home.state}`,
  },
  {
    label: "Number of guests and rooms",
    title: "Share some basics about your place",
    part: 1,
    Field: BasicsField,
    isAnswered: () => true,
    summary: (home) =>
      [
        plural(home.max_guests, "guest"),
        plural(home.bedrooms, "bedroom"),
        plural(home.beds, "bed"),
        plural(home.bathrooms, "bathroom"),
      ].join(" · "),
  },
  {
    label: "Amenities",
    title: "Tell guests what your place has to offer",
    hint: "You can add more after you publish your listing.",
    part: 2,
    Field: AmenitiesField,
    isAnswered: () => true,
    summary: (home) => (home.amenities.length === 0 ? "None yet" : `${home.amenities.length} chosen`),
  },
  {
    label: "Photos",
    title: "Add some photos of your place",
    hint: "Add at least one. The first is your cover photo, and you can drag them to reorder.",
    part: 2,
    Field: PhotosField,
    isAnswered: (home) => home.photos.length > 0,
    summary: (home) => plural(home.photos.length, "photo"),
  },
  {
    label: "Title",
    title: "Now, let's give your place a title",
    hint: "Short titles work best. Have fun with it. You can always change it later.",
    part: 2,
    Field: TitleField,
    isAnswered: (home) => home.title.trim() !== "",
    summary: (home) => home.title,
  },
  {
    label: "Description",
    title: "Create your description",
    hint: "Share what makes your place special.",
    part: 2,
    Field: DescriptionField,
    isAnswered: (home) => home.description.trim() !== "",
    summary: (home) => home.description,
  },
  {
    label: "Pricing",
    title: "Now, set your price",
    hint: "From ₹100 to ₹10,00,000. You can change it anytime.",
    part: 3,
    Field: PriceField,
    isAnswered: (home) => home.nightly_price >= 100_00 && home.nightly_price <= 10_00_000_00 && home.cleaning_fee <= 1_00_000_00,
    summary: (home) => `${formatPrice(home.nightly_price)} per night`,
  },
];
