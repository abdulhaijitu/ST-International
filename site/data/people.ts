// Team members (About page) and customer testimonials (home page).
// Both sections stay hidden while their list is empty, so nothing invented is ever shown.
// Photos go in public/team/ and public/testimonials/ and are written here as "/team/name.jpg".
// `photo` is optional: without it the card shows the person's initials.

type Text = { en: string; bn: string };

export type TeamMember = { name: string; role: Text; photo?: string };
export type CustomerQuote = { name: string; designation: Text; quote: Text; photo?: string };

// DEMO entries below: replace with the real team before treating this page as final.
export const TEAM: TeamMember[] = [
  { name: "Team Member One", role: { en: "Managing Director (demo)", bn: "ব্যবস্থাপনা পরিচালক (ডেমো)" } },
  { name: "Team Member Two", role: { en: "Sales Manager (demo)", bn: "সেলস ম্যানেজার (ডেমো)" } },
  { name: "Team Member Three", role: { en: "Service Engineer (demo)", bn: "সার্ভিস ইঞ্জিনিয়ার (ডেমো)" } },
  { name: "Team Member Four", role: { en: "Accounts & Delivery (demo)", bn: "হিসাব ও ডেলিভারি (ডেমো)" } },
  // { name: "Full Name", role: { en: "Managing Director", bn: "ব্যবস্থাপনা পরিচালক" }, photo: "/team/full-name.jpg" },
];

// DEMO entries below: placeholders only, not real customer reviews. Replace with real ones.
export const TESTIMONIALS: CustomerQuote[] = [
  { name: "Customer Name", designation: { en: "Designation, University (demo)", bn: "পদবি, বিশ্ববিদ্যালয় (ডেমো)" }, quote: { en: "Demo review. A real customer's words about our instruments, quotation and delivery will appear here.", bn: "ডেমো মতামত। আমাদের যন্ত্র, কোটেশন ও ডেলিভারি নিয়ে একজন প্রকৃত গ্রাহকের কথা এখানে বসবে।" } },
  { name: "Customer Name", designation: { en: "Designation, Research Lab (demo)", bn: "পদবি, গবেষণাগার (ডেমো)" }, quote: { en: "Demo review. This space is kept for a real customer's feedback about service and support.", bn: "ডেমো মতামত। সার্ভিস ও সহায়তা নিয়ে একজন প্রকৃত গ্রাহকের মতামতের জন্য এই জায়গা রাখা হয়েছে।" } },
  { name: "Customer Name", designation: { en: "Designation, Factory (demo)", bn: "পদবি, কারখানা (ডেমো)" }, quote: { en: "Demo review. A third real review will replace this text.", bn: "ডেমো মতামত। তৃতীয় একটি প্রকৃত মতামত এই লেখার জায়গায় বসবে।" } },
  // { name: "Customer Name", designation: { en: "Lab In-charge, University", bn: "ল্যাব ইনচার্জ, বিশ্ববিদ্যালয়" }, quote: { en: "…", bn: "…" } },
];
