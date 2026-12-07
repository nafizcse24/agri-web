import { MessageCircle } from "lucide-react";
import { buildWhatsAppHref } from "@/lib/services/store-settings";

interface WhatsAppFloatingButtonProps {
  whatsappNumber: string;
}

/**
 * Unobtrusive floating WhatsApp support shortcut rendered in the storefront shell
 * when a valid store WhatsApp number is configured.
 */
export function WhatsAppFloatingButton({
  whatsappNumber,
}: WhatsAppFloatingButtonProps) {
  const href = buildWhatsAppHref(
    whatsappNumber,
    "আসসালামু আলাইকুম, Shikor (শিকড়) এর পণ্য সম্পর্কে জানতে চাই।",
  );

  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-white/20 bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-lg transition-all duration-200 hover:bg-primary/95 hover:shadow-xl motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle className="size-4 text-[#FB923C] transition-transform duration-200 motion-safe:group-hover:scale-110" />
      <span className="font-bangla hidden sm:inline">হোয়াটসঅ্যাপ সাপোর্ট</span>
      <span className="sm:hidden">WhatsApp</span>
    </a>
  );
}
