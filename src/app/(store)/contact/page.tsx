import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";
import { ContactForm } from "@/components/store/contact-form";
import {
  buildWhatsAppHref,
  getPublicStoreSettings,
} from "@/lib/services/store-settings";

export const metadata: Metadata = {
  title: "যোগাযোগ · Contact Us",
  description:
    "শিকড় (Shikor) কাস্টমার সাপোর্ট, অর্ডার সহায়তা বা বাল্ক অর্ডারের জন্য সরাসরি যোগাযোগ করুন।",
};

export default async function ContactPage() {
  const settings = await getPublicStoreSettings();
  const whatsappHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "আসসালামু আলাইকুম, Shikor (শিকড়) সাপোর্ট টিমের সাথে কথা বলতে চাই।",
  );
  const phoneHref =
    settings.contactPhone && !settings.contactPhone.includes("X")
      ? `tel:${settings.contactPhone.replace(/[^\d+]/g, "")}`
      : null;

  return (
    <PolicyPageShell
      titleBn="যোগাযোগ করুন"
      titleEn="Contact & Customer Support"
      subtitle="অর্ডার সংক্রান্ত প্রশ্ন, ডেলিভারি আপডেট বা পাইকারি/কর্পোরেট গিফট বক্সের জন্য আমাদের সাথে যোগাযোগ করুন।"
      breadcrumbLabel="Contact Us"
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
            <h2 className="font-bangla text-lg font-bold text-foreground">
              সরাসরি যোগাযোগ · Direct Channels
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Phone</p>
                  {phoneHref ? (
                    <a
                      href={phoneHref}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {settings.contactPhone}
                    </a>
                  ) : (
                    <p className="text-muted-foreground">{settings.contactPhone}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Dispatch Hub</p>
                  <p className="font-bangla text-muted-foreground">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Support Hours</p>
                  <p className="text-muted-foreground">
                    Saturday – Thursday, 10:00 AM – 8:00 PM (BST)
                  </p>
                </div>
              </div>
            </div>

            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <MessageCircle className="size-4 text-[#FB923C]" />
                <span className="font-bangla">হোয়াটসঅ্যাপে চ্যাট করুন · WhatsApp</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </PolicyPageShell>
  );
}
