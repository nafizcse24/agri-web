"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  LogOut,
  Package,
  Save,
  Shield,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import {
  signOutCustomerAction,
  updateCustomerProfileAction,
  type CustomerAccountData,
} from "@/lib/actions/customer";
import { formatBDT } from "@/lib/utils/currency";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { EmptyState } from "@/components/ui/empty-state";

interface CustomerAccountPanelProps {
  account: CustomerAccountData;
}

/**
 * Signed-in customer account view with profile editor and order tracking history.
 */
export function CustomerAccountPanel({ account }: CustomerAccountPanelProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(account.fullName);
  const [phone, setPhone] = useState(account.phone);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const res = await updateCustomerProfileAction({ fullName, phone });
    setSaving(false);
    setFeedback(res);
    if (res.ok) router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Profile Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          {account.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={account.avatarUrl}
              alt={account.fullName}
              className="size-14 rounded-full border border-border object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
              <User className="size-7" />
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-harvest-orange">
              Shikor Member
            </p>
            <h1 className="font-bangla text-2xl font-bold text-foreground">
              {account.fullName}
            </h1>
            <p className="text-xs text-muted-foreground">{account.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {account.isAdmin ? (
            <Button render={<Link href="/admin" />} variant="outline" size="sm">
              <Shield className="mr-1.5 size-4 text-primary" />
              Admin Portal
            </Button>
          ) : null}

          <form action={signOutCustomerAction}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
            >
              <LogOut className="mr-1.5 size-4" />
              Sign Out
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Saved Delivery Info */}
        <section className="rounded-2xl border border-border bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="font-bangla text-lg font-bold text-foreground">
            প্রোফাইল তথ্য · Saved Contact
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Used to pre-fill your name and phone on future Cash on Delivery checkouts.
          </p>

          {feedback ? (
            <div
              className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                feedback.ok
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-heritage-red/30 bg-heritage-red-soft text-heritage-red"
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              ) : (
                <XCircle className="mt-0.5 size-4 shrink-0" />
              )}
              <span className="font-bangla">{feedback.message}</span>
            </div>
          ) : null}

          <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
            <FormField label="Full Name · আপনার নাম" htmlFor="acct-name" required>
              <Input
                id="acct-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </FormField>

            <FormField
              label="Mobile Number (BD) · মোবাইল নম্বর"
              htmlFor="acct-phone"
            >
              <Input
                id="acct-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </FormField>

            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-primary text-white hover:bg-forest-bg"
            >
              <Save className="mr-2 size-4" />
              {saving ? "Saving..." : "Save Contact Info"}
            </Button>
          </form>
        </section>

        {/* Order History */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bangla text-xl font-bold text-foreground">
                আমার অর্ডারসমূহ · My Orders
              </h2>
              <p className="text-xs text-muted-foreground">
                Orders placed while signed into this Google account.
              </p>
            </div>
            <Button render={<Link href="/shop" />} variant="orange" size="sm">
              <ShoppingBag className="mr-1.5 size-4" />
              Shop Now
            </Button>
          </div>

          {account.ordersMigrationPending ? (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-50 p-5 text-xs text-amber-950">
              Order linking requires running{" "}
              <code className="font-mono">
                supabase/migrations/202612030010_customer_google_auth.sql
              </code>{" "}
              in Supabase SQL Editor.
            </div>
          ) : account.orders.length === 0 ? (
            <EmptyState
              icon={<Package className="size-6" />}
              title="এখনো কোনো অর্ডার নেই · No Orders Yet"
              description="আপনার গুগল অ্যাকাউন্ট দিয়ে সাইন ইন অবস্থায় করা প্রতিটি অর্ডার এবং কুরিয়ার ট্র্যাকিং এখানে সংরক্ষিত থাকবে।"
              action={
                <Button render={<Link href="/shop" />} variant="orange" size="sm">
                  পণ্য দেখুন · Browse Shop
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {account.orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-border bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-primary">
                        {order.orderNumber}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <OrderStatusBadge status={order.orderStatus} />
                      <span className="tabular-nums text-sm font-bold text-foreground">
                        {formatBDT(order.grandTotalPoisha)}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-1 text-xs text-muted-foreground">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-2">
                        <span className="font-bangla truncate text-foreground">
                          {item.productNameSnapshot} × {item.quantity}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {formatBDT(item.lineTotalPoisha)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    {order.courierName || order.consignmentId ? (
                      <span className="inline-flex items-center gap-1.5 text-primary">
                        <Truck className="size-3.5 text-harvest-orange" />
                        <span>
                          {order.courierName || "Courier"}
                          {order.consignmentId
                            ? ` · #${order.consignmentId}`
                            : ""}
                        </span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Cash on Delivery (COD)
                      </span>
                    )}

                    <div className="flex items-center gap-3">
                      {order.trackingUrl ? (
                        <a
                          href={order.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                        >
                          Track Parcel
                          <ExternalLink className="size-3" />
                        </a>
                      ) : null}
                      <Link
                        href={`/order-confirmation/${order.orderNumber}?token=${order.confirmationToken}`}
                        className="font-semibold text-harvest-orange hover:underline"
                      >
                        View Receipt →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
