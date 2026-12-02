import { Truck } from "lucide-react";

interface AnnouncementBarProps {
  message?: string;
}

/**
 * Top Dark Green announcement strip with Harvest Orange icon accent.
 */
export function AnnouncementBar({
  message = "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি • ৬৪ জেলায় নির্ভরযোগ্য কুরিয়ার ডেলিভারি — Cash on Delivery",
}: AnnouncementBarProps) {
  return (
    <div className="bg-forest-bg px-4 py-2 text-center text-xs text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
        <Truck className="size-3.5 shrink-0 text-[#FB923C]" aria-hidden="true" />
        <p className="font-bangla tracking-wide text-white/95">{message}</p>
      </div>
    </div>
  );
}
