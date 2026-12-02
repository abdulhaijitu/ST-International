// Image accordion (21st.dev), adapted for the team section: members come in as props (no sample
// people), cards are not links, names stay visible on touch screens, and a member without a photo
// gets their initials on a brand-coloured card.
import Image from "next/image";
import { cn } from "@/lib/utils";

export type AccordionItem = { title: string; description: string; photo?: string };

const reveal =
  "transition duration-200 md:translate-y-2 md:opacity-0 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:group-focus-visible/card:translate-y-0 md:group-focus-visible/card:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 motion-reduce:transition-none";

export function TailwindImageAccordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  return (
    <ul className={cn("m-0 flex list-none gap-2 p-0 max-md:flex-col", className)}>
      {items.map((item) => (
        <li
          key={item.title}
          tabIndex={0}
          className="group/card relative h-72 min-w-0 overflow-hidden rounded-xl bg-brand outline-offset-2 transition-[flex-grow] duration-300 ease-out focus-visible:outline-3 focus-visible:outline-accent md:h-[420px] md:flex-1 md:hover:flex-[3] md:focus-visible:flex-[3] motion-reduce:transition-none"
        >
          {item.photo ? (
            <Image src={item.photo} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="absolute inset-0 grid place-items-center text-7xl font-bold text-white/25">
              {item.title.split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent p-4 pt-16 text-white">
            <div className={cn("text-xl font-semibold md:truncate", reveal)}>{item.title}</div>
            <div className={cn("text-sm text-white/85 md:truncate md:delay-75", reveal)}>{item.description}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default TailwindImageAccordion;
