import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/database";

const STATUS_BADGE_MAP: Record<
  OrderStatus,
  {
    label: string;
    variant: "warning" | "sage" | "orange" | "default" | "success" | "destructive" | "outline";
  }
> = {
  pending: { label: "Pending", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "sage" },
  processing: { label: "Processing", variant: "orange" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  returned: { label: "Returned", variant: "destructive" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_BADGE_MAP[status] ?? {
    label: status,
    variant: "outline" as const,
  };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
