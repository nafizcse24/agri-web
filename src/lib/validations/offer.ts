import { z } from "zod";

export const homepageOfferSchema = z.object({
  isActive: z.boolean().default(true),
  badgeText: z
    .string()
    .trim()
    .min(2, "Badge text is required.")
    .max(80, "Badge text must be 80 characters or less."),
  title: z
    .string()
    .trim()
    .min(4, "Offer headline is required.")
    .max(160, "Headline must be 160 characters or less."),
  highlightText: z
    .string()
    .trim()
    .max(60, "Highlight text must be 60 characters or less.")
    .optional()
    .default(""),
  description: z
    .string()
    .trim()
    .min(8, "Offer description is required.")
    .max(400, "Description must be 400 characters or less."),
  couponCode: z
    .string()
    .trim()
    .max(32, "Coupon code must be 32 characters or less.")
    .regex(
      /^[A-Za-z0-9_-]*$/,
      "Coupon code may only use letters, numbers, hyphens, or underscores.",
    )
    .transform((v) => v.toUpperCase())
    .optional()
    .default(""),
  ctaLabel: z
    .string()
    .trim()
    .min(2, "Button label is required.")
    .max(60, "Button label must be 60 characters or less."),
  ctaHref: z
    .string()
    .trim()
    .min(1, "Button link is required.")
    .max(200)
    .refine(
      (val) => val.startsWith("/") || /^https?:\/\//i.test(val),
      "Link must start with '/', 'https://', or 'http://'.",
    ),
  announcementText: z
    .string()
    .trim()
    .max(200, "Announcement bar text must be 200 characters or less.")
    .optional()
    .default(""),
  heroProductId: z.string().uuid().nullable().optional().default(null),
});

export type HomepageOfferInput = z.input<typeof homepageOfferSchema>;
export type HomepageOfferConfig = z.output<typeof homepageOfferSchema>;

export const DEFAULT_ANNOUNCEMENT_TEXT =
  "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি • ৬৪ জেলায় নির্ভরযোগ্য কুরিয়ার ডেলিভারি — Cash on Delivery";

export const DEFAULT_HOMEPAGE_OFFER: HomepageOfferConfig = {
  isActive: true,
  badgeText: "মৌসুমি বিশেষ সংগ্রহ · Seasonal Offer",
  title: "বাংলার ঐতিহ্যবাহী ও GI স্বীকৃত খাঁটি সংগ্রহে বিশেষ আয়োজন",
  highlightText: "সারা দেশে ক্যাশ অন ডেলিভারি",
  description:
    "কুষ্টিয়ার খাঁটি তিলের খাজা, শনপাপড়ি, গামছা ও গ্রামীণ কারুশিল্প সরাসরি উৎপাদকের কাছ থেকে নিরাপদ কুরিয়ার প্যাকেজিংয়ে পৌঁছে যাচ্ছে ৬৪ জেলায়।",
  couponCode: "",
  ctaLabel: "সংগ্রহ দেখুন · Explore Offers",
  ctaHref: "/shop",
  announcementText: DEFAULT_ANNOUNCEMENT_TEXT,
  heroProductId: null,
};
