import { z } from "zod";

const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name is too long."),
  phone: z
    .string()
    .trim()
    .regex(
      bdPhoneRegex,
      "Please enter a valid 11-digit BD mobile number (e.g. 017XXXXXXXX).",
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a brief subject.")
    .max(140, "Subject must be 140 characters or less."),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your question.")
    .max(2000, "Message is too long (max 2000 characters)."),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
