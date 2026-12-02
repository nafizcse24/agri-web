"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send, XCircle } from "lucide-react";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/lib/validations/contact";
import { submitContactMessageAction } from "@/lib/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

/**
 * Validated Contact Us form for storefront customer support inquiries.
 */
export function ContactForm() {
  const [serverResult, setServerResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    setServerResult(null);
    const res = await submitContactMessageAction(values);
    setServerResult(res);
    if (res.ok) {
      reset();
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
      noValidate
    >
      <div>
        <h2 className="font-bangla text-lg font-semibold text-foreground">
          আমাদের সরাসরি মেসেজ পাঠান
        </h2>
        <p className="text-xs text-muted-foreground">
          Send us an inquiry — our Dhaka support team responds within 24 hours.
        </p>
      </div>

      {serverResult ? (
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            serverResult.ok
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {serverResult.ok ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span className="font-bangla">{serverResult.message}</span>
        </div>
      ) : null}

      {/* Hidden honeypot field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register("website")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="আপনার নাম · Full Name"
          htmlFor="contact-name"
          error={errors.name?.message}
          required
        >
          <Input
            id="contact-name"
            placeholder="e.g. MD Nafiz Iqbal"
            {...register("name")}
          />
        </FormField>

        <FormField
          label="মোবাইল নম্বর · Phone (BD)"
          htmlFor="contact-phone"
          error={errors.phone?.message}
          required
        >
          <Input
            id="contact-phone"
            placeholder="01XXXXXXXXX"
            {...register("phone")}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="ইমেইল · Email (Optional)"
          htmlFor="contact-email"
          error={errors.email?.message}
        >
          <Input
            id="contact-email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
        </FormField>

        <FormField
          label="বিষয় · Subject"
          htmlFor="contact-subject"
          error={errors.subject?.message}
          required
        >
          <Input
            id="contact-subject"
            placeholder="Order status / Wholesale / Product query"
            {...register("subject")}
          />
        </FormField>
      </div>

      <FormField
        label="আপনার বার্তা · Message"
        htmlFor="contact-message"
        error={errors.message?.message}
        required
      >
        <Textarea
          id="contact-message"
          rows={5}
          placeholder="আপনার প্রশ্ন বা অর্ডার নম্বর (যেমন SHK-...) উল্লেখ করুন..."
          {...register("message")}
        />
      </FormField>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="bg-harvest-orange text-white hover:bg-harvest-orange-hover"
      >
        <Send className="mr-2 size-4" />
        {isSubmitting ? "Sending..." : "বার্তা পাঠান · Send Message"}
      </Button>
    </form>
  );
}
