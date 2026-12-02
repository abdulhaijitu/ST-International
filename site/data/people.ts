// Team members (About page) and customer testimonials (home page).
// Both sections stay hidden while their list is empty, so nothing invented is ever shown.
// Photos go in public/team/ and public/testimonials/ and are written here as "/team/name.jpg".
// `photo` is optional: without it the card shows the person's initials.

type Text = { en: string; bn: string };

export type TeamMember = { name: string; role: Text; photo?: string };
export type CustomerQuote = { name: string; designation: Text; quote: Text; photo?: string };

export const TEAM: TeamMember[] = [
  // { name: "Full Name", role: { en: "Managing Director", bn: "ব্যবস্থাপনা পরিচালক" }, photo: "/team/full-name.jpg" },
];

export const TESTIMONIALS: CustomerQuote[] = [
  // { name: "Customer Name", designation: { en: "Lab In-charge, University", bn: "ল্যাব ইনচার্জ, বিশ্ববিদ্যালয়" }, quote: { en: "…", bn: "…" } },
];
