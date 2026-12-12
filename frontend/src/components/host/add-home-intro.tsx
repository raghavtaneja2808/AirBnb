import Image from "next/image";

const PARTS = [
  {
    title: "Tell us about your place",
    text: "Share some basic info, like where it is and how many guests can stay.",
    photo: "1505693416388-ac5ce068fe85",
  },
  {
    title: "Make it stand out",
    text: "Add photos plus a title and description.",
    photo: "1502672260266-1c1ef2d93688",
  },
  {
    title: "Finish up and publish",
    text: "Choose a price, check the details, then publish your listing.",
    photo: "1512917774080-9991f1c4c750",
  },
];

/** The first screen of "Add a home". */
export function AddHomeIntro() {
  return (
    <section className="m-auto grid w-full max-w-[1200px] items-center gap-10 md:grid-cols-2 md:gap-20">
      <h1 className="text-[36px] leading-[42px] font-semibold md:text-[56px] md:leading-[60px]">
        It&apos;s easy to get started on Stays
      </h1>
      <ol className="divide-y divide-line">
        {PARTS.map(({ title, text, photo }, index) => (
          <li key={title} className="flex gap-4 py-8 first:pt-0 last:pb-0">
            <span className="text-[22px] leading-[26px] font-semibold">{index + 1}</span>
            <div className="flex-1">
              <h2 className="text-[22px] leading-[26px] font-semibold">{title}</h2>
              <p className="mt-2 text-base leading-6 text-muted">{text}</p>
            </div>
            <Image
              src={`https://images.unsplash.com/photo-${photo}`}
              alt=""
              width={120}
              height={120}
              className="size-20 rounded-2xl object-cover sm:size-[120px]"
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
