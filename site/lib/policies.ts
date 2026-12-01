import type { Lang } from "./i18n";

export type Policy = { slug: "privacy-policy" | "terms-conditions" | "refund-policy"; title: Record<Lang, string>; desc: Record<Lang, string>; intro: Record<Lang, string>; sections: { h: Record<Lang, string>; p: Record<Lang, string[]> }[] };

// Drafts written from how this website actually works. They contain no numbers or promises the
// business has not confirmed (no return window, no warranty length). Have the owner (and ideally a
// lawyer) review them, then set POLICIES_APPROVED to true in lib/data.ts.
export const POLICIES: Policy[] = [
  {
    slug: "privacy-policy",
    title: { en: "Privacy Policy", bn: "গোপনীয়তা নীতি" },
    desc: { en: "What personal information ST International collects through this website, why, and the choices you have.", bn: "এই ওয়েবসাইটে ST International কোন ব্যক্তিগত তথ্য নেয়, কেন নেয় এবং আপনার কী করার সুযোগ আছে।" },
    intro: { en: "This page explains what we collect when you use this website, how we use it, and how to reach us about it.", bn: "এই ওয়েবসাইট ব্যবহার করলে আমরা কী তথ্য নিই, কীভাবে ব্যবহার করি এবং এ বিষয়ে কীভাবে যোগাযোগ করবেন, তা এখানে লেখা আছে।" },
    sections: [
      { h: { en: "What we collect", bn: "আমরা কী তথ্য নিই" }, p: { en: ["Only what you type into our forms: for a quote request, the item, your name or institution, phone and any note; for a message, your name, phone, email and message; for an order, your name, phone, email, delivery address, district, note and the items ordered.", "We do not ask for card or bank details on this website."], bn: ["শুধু যা আপনি আমাদের ফর্মে লেখেন: কোটেশনে পণ্য, নাম বা প্রতিষ্ঠান, ফোন ও নোট; বার্তায় নাম, ফোন, ইমেইল ও বার্তা; অর্ডারে নাম, ফোন, ইমেইল, ডেলিভারির ঠিকানা, জেলা, নোট ও অর্ডার করা পণ্য।", "এই ওয়েবসাইটে আমরা কার্ড বা ব্যাংকের তথ্য চাই না।"] } },
      { h: { en: "Browser storage and fonts", bn: "ব্রাউজারের সংরক্ষণ ও ফন্ট" }, p: { en: ["Your cart is saved in your own browser so it is still there when you come back. It is not sent to us until you place an order.", "Page fonts are loaded from Google Fonts, so Google receives your IP address when a page loads. We do not use advertising cookies. If we add analytics later, we will update this page first."], bn: ["আপনার কার্ড আপনার ব্রাউজারেই সংরক্ষিত থাকে, যাতে ফিরে এলে পাওয়া যায়। অর্ডার না করা পর্যন্ত তা আমাদের কাছে পাঠানো হয় না।", "পেজের ফন্ট Google Fonts থেকে আসে, তাই পেজ খুললে Google আপনার IP ঠিকানা পায়। আমরা বিজ্ঞাপনের কুকি ব্যবহার করি না। পরে অ্যানালিটিক্স যোগ করলে আগে এই পেজ হালনাগাদ করব।"] } },
      { h: { en: "How we use it", bn: "কীভাবে ব্যবহার করি" }, p: { en: ["To reply to your quote request or message, to confirm and deliver your order, and to contact you about it. We do not sell your information."], bn: ["আপনার কোটেশন বা বার্তার উত্তর দিতে, অর্ডার নিশ্চিত ও ডেলিভারি করতে এবং সে বিষয়ে যোগাযোগ করতে। আমরা আপনার তথ্য বিক্রি করি না।"] } },
      { h: { en: "Who we share it with", bn: "কার সঙ্গে শেয়ার করি" }, p: { en: ["Only with people who need it to deliver your order, such as a courier, and where the law requires it."], bn: ["শুধু যাদের অর্ডার পৌঁছাতে প্রয়োজন, যেমন কুরিয়ার, এবং আইনে বাধ্য হলে।"] } },
      { h: { en: "How long we keep it", bn: "কতদিন রাখি" }, p: { en: ["For as long as we need it to handle your request or order, and to keep business and tax records that the law requires."], bn: ["আপনার অনুরোধ বা অর্ডার সামলাতে এবং আইনে প্রয়োজনীয় ব্যবসা ও কর সংক্রান্ত রেকর্ড রাখতে যতদিন লাগে।"] } },
      { h: { en: "Your choices", bn: "আপনার সুযোগ" }, p: { en: ["You can ask us to show, correct or delete the information we hold about you. Write or call us using the details on the Contact page and we will respond."], bn: ["আমাদের কাছে আপনার যে তথ্য আছে তা দেখতে, সংশোধন বা মুছে ফেলতে বলতে পারেন। যোগাযোগ পেজের তথ্য ব্যবহার করে লিখুন বা ফোন করুন, আমরা সাড়া দেব।"] } },
    ],
  },
  {
    slug: "terms-conditions",
    title: { en: "Terms & Conditions", bn: "শর্তাবলী" },
    desc: { en: "The terms that apply when you browse, request quotes from or order from ST International.", bn: "ST International-এর ওয়েবসাইট দেখা, কোটেশন চাওয়া বা অর্ডার করার সময় যে শর্ত প্রযোজ্য।" },
    intro: { en: "By using this website or ordering from us you agree to these terms.", bn: "এই ওয়েবসাইট ব্যবহার করে বা আমাদের কাছ থেকে অর্ডার করে আপনি এই শর্তগুলো মেনে নিচ্ছেন।" },
    sections: [
      { h: { en: "Product information", bn: "পণ্যের তথ্য" }, p: { en: ["We try to keep names, specifications and photos accurate, but they can contain mistakes or change. For an instrument that must meet a specification, ask us for the datasheet before ordering."], bn: ["আমরা নাম, স্পেসিফিকেশন ও ছবি সঠিক রাখার চেষ্টা করি, তবে ভুল থাকতে বা বদলাতে পারে। নির্দিষ্ট স্পেক মানতে হবে এমন যন্ত্রের ক্ষেত্রে অর্ডারের আগে ডেটাশিট চেয়ে নিন।"] } },
      { h: { en: "Prices and quotes", bn: "দাম ও কোটেশন" }, p: { en: ["Prices are in Bangladeshi taka (৳). A price on the website can change until we confirm your order. A written quote is valid for the period stated in the quote.", "Delivery charge and VAT, where they apply, are confirmed with you before dispatch."], bn: ["দাম বাংলাদেশি টাকায় (৳)। অর্ডার নিশ্চিত করার আগে ওয়েবসাইটের দাম বদলাতে পারে। লিখিত কোটেশন তাতে উল্লিখিত সময় পর্যন্ত বৈধ।", "ডেলিভারি চার্জ ও VAT (যেখানে প্রযোজ্য) পাঠানোর আগে আপনার সঙ্গে নিশ্চিত করা হয়।"] } },
      { h: { en: "Orders", bn: "অর্ডার" }, p: { en: ["Placing an order is a request to buy. We confirm it by phone. We may decline or cancel an order, for example if an item is out of stock or a price or description is wrong, and we will tell you."], bn: ["অর্ডার করা মানে কেনার অনুরোধ। আমরা ফোনে নিশ্চিত করি। পণ্য স্টকে না থাকলে বা দাম বা বিবরণ ভুল হলে আমরা অর্ডার বাতিল করতে পারি, এবং আপনাকে জানাব।"] } },
      { h: { en: "Payment", bn: "পেমেন্ট" }, p: { en: ["At present you pay by cash on delivery. Institutions can ask for an invoice or purchase-order arrangement. Other payment methods will be added to this page when they are available."], bn: ["বর্তমানে ক্যাশ অন ডেলিভারিতে পেমেন্ট। প্রতিষ্ঠান চালান বা ক্রয়াদেশের ব্যবস্থা চাইতে পারে। অন্য পেমেন্ট পদ্ধতি চালু হলে এই পেজে জানানো হবে।"] } },
      { h: { en: "Delivery", bn: "ডেলিভারি" }, p: { en: ["We deliver across Bangladesh. We confirm the delivery time and charge when we confirm your order. Please check the goods when they arrive."], bn: ["আমরা সারা বাংলাদেশে ডেলিভারি করি। অর্ডার নিশ্চিত করার সময় ডেলিভারির সময় ও চার্জ জানানো হয়। পণ্য পাওয়ার সময় দেখে নিন।"] } },
      { h: { en: "Warranty", bn: "ওয়ারেন্টি" }, p: { en: ["Where a product has a warranty, its length and terms are stated in your quote or invoice and follow the manufacturer's terms."], bn: ["যে পণ্যে ওয়ারেন্টি আছে, তার মেয়াদ ও শর্ত কোটেশন বা চালানে লেখা থাকে এবং প্রস্তুতকারকের শর্ত অনুসরণ করে।"] } },
      { h: { en: "Use and liability", bn: "ব্যবহার ও দায়" }, p: { en: ["Use instruments as the manufacturer instructs and, where needed, by trained people. To the extent the law allows, we are not liable for loss caused by misuse or by use outside the manufacturer's instructions."], bn: ["প্রস্তুতকারকের নির্দেশনা অনুযায়ী এবং প্রয়োজনে প্রশিক্ষিত ব্যক্তি দিয়ে যন্ত্র ব্যবহার করুন। আইন যতদূর অনুমতি দেয়, ভুল ব্যবহার বা নির্দেশনার বাইরে ব্যবহারে হওয়া ক্ষতির দায় আমরা নিই না।"] } },
      { h: { en: "Changes and law", bn: "পরিবর্তন ও আইন" }, p: { en: ["We may update these terms and will show the date of the latest update on this page. These terms are governed by the laws of Bangladesh."], bn: ["আমরা এই শর্ত হালনাগাদ করতে পারি এবং সর্বশেষ হালনাগাদের তারিখ এই পেজে দেখাব। এই শর্তাবলী বাংলাদেশের আইন দ্বারা পরিচালিত।"] } },
    ],
  },
  {
    slug: "refund-policy",
    title: { en: "Refund Policy", bn: "রিফান্ড নীতি" },
    desc: { en: "What to do if an item arrives damaged, wrong or faulty, and how cancellations and refunds are handled.", bn: "পণ্য ক্ষতিগ্রস্ত, ভুল বা ত্রুটিপূর্ণ এলে কী করবেন এবং বাতিল ও রিফান্ড কীভাবে হয়।" },
    intro: { en: "We want you to get the right instrument in working order. If something is wrong, tell us quickly.", bn: "আপনি যেন সঠিক ও চালু অবস্থায় যন্ত্র পান, এটাই আমাদের লক্ষ্য। কোনো সমস্যা হলে দ্রুত জানান।" },
    sections: [
      { h: { en: "Check on delivery", bn: "ডেলিভারির সময় দেখুন" }, p: { en: ["Check the item against your order when it arrives. If it is damaged, wrong or incomplete, contact us as soon as possible with your order number and photos, and keep the original packaging."], bn: ["পণ্য পাওয়ার সময় অর্ডারের সঙ্গে মিলিয়ে দেখুন। ক্ষতিগ্রস্ত, ভুল বা অসম্পূর্ণ হলে অর্ডার নম্বর ও ছবিসহ যত দ্রুত সম্ভব যোগাযোগ করুন এবং মূল প্যাকেজিং রেখে দিন।"] } },
      { h: { en: "What we will do", bn: "আমরা কী করব" }, p: { en: ["After we check the problem, we will replace the item, repair it under warranty, or refund it, as we agree with you in writing."], bn: ["সমস্যা যাচাইয়ের পর আমরা পণ্য বদলে দেব, ওয়ারেন্টির আওতায় মেরামত করব বা রিফান্ড দেব, যা আপনার সঙ্গে লিখিতভাবে ঠিক হবে।"] } },
      { h: { en: "Cancelling an order", bn: "অর্ডার বাতিল" }, p: { en: ["Contact us before the order is dispatched and we will cancel it. After dispatch, cancellation is agreed case by case."], bn: ["অর্ডার পাঠানোর আগে যোগাযোগ করলে আমরা বাতিল করব। পাঠানোর পরে বাতিল ক্ষেত্রভেদে ঠিক হয়।"] } },
      { h: { en: "What is not covered", bn: "যা আওতায় পড়ে না" }, p: { en: ["Damage caused by misuse or by use outside the manufacturer's instructions is not covered. Special-order or calibrated instruments are handled as agreed in your quote."], bn: ["ভুল ব্যবহার বা প্রস্তুতকারকের নির্দেশনার বাইরে ব্যবহারে হওয়া ক্ষতি আওতায় পড়ে না। বিশেষ অর্ডারের বা ক্যালিব্রেটেড যন্ত্র কোটেশনে যেমন ঠিক হয়েছে তেমন সামলানো হয়।"] } },
      { h: { en: "How refunds are paid", bn: "রিফান্ড কীভাবে দেওয়া হয়" }, p: { en: ["We refund by a method agreed with you, such as bank or mobile transfer, and tell you the timing in writing when we approve the refund."], bn: ["আপনার সঙ্গে ঠিক করা পদ্ধতিতে, যেমন ব্যাংক বা মোবাইল ট্রান্সফারে, রিফান্ড দিই এবং রিফান্ড অনুমোদনের সময় লিখিতভাবে সময় জানাই।"] } },
    ],
  },
];

export const getPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug);
export const POLICY_UPDATED = "2026-12-02";
