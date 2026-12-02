"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { contactFormSchema } from "@/lib/validations/contact";
import type { ActionResult } from "@/lib/actions/admin";

/**
 * Validates and persists a storefront customer inquiry from /contact.
 * Uses a simple honeypot field ("website") to ignore automated bot submissions.
 */
export async function submitContactMessageAction(
  rawValues: unknown,
): Promise<ActionResult> {
  const rate = await checkRateLimit({
    bucket: "contact-submit",
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      ok: false,
      message:
        "অনেকগুলো বার্তা পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন অথবা হোয়াটসঅ্যাপে যোগাযোগ করুন।",
    };
  }

  const parsed = contactFormSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Please check your contact form.",
    };
  }

  const v = parsed.data;
  if (v.website && v.website.trim().length > 0) {
    // Silent success for honeypot spam submissions
    return {
      ok: true,
      message: "আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।",
    };
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("contact_messages").insert({
      name: v.name,
      phone: v.phone,
      email: v.email || null,
      subject: v.subject,
      message: v.message,
      status: "new",
    });

    if (error) {
      return {
        ok: false,
        message:
          "Unable to save inquiry automatically right now. Please contact us via WhatsApp or phone below.",
      };
    }

    return {
      ok: true,
      message:
        "ধন্যবাদ! আপনার বার্তাটি আমাদের কাছে পৌঁছেছে। আমরা দ্রুত আপনার ফোনে বা ইমেইলে উত্তর দেব।",
    };
  } catch {
    return {
      ok: false,
      message:
        "Service temporarily unavailable. Please reach us directly via WhatsApp or phone.",
    };
  }
}
