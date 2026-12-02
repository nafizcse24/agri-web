"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, LogIn } from "lucide-react";
import { adminLoginSchema, type AdminLoginValues } from "@/lib/validations/admin";
import { loginAdminAction } from "@/lib/actions/admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

interface AdminLoginFormProps {
  nextPath?: string;
}

/**
 * Admin-only login form (no public registration).
 */
export function AdminLoginForm({ nextPath = "/admin" }: AdminLoginFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: AdminLoginValues) {
    setServerError(null);
    const result = await loginAdminAction(values);

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    const safeNext =
      nextPath.startsWith("/admin") && nextPath !== "/admin/login"
        ? nextPath
        : "/admin";

    // Full navigation ensures fresh Supabase auth cookies are committed and bypasses any prefetched /admin -> /admin/login redirect cache.
    window.location.assign(safeNext);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-heritage-red/30 bg-heritage-red-soft px-3.5 py-2.5 text-xs font-medium text-heritage-red"
        >
          {serverError}
        </div>
      ) : null}

      <FormField
        label="Admin Email"
        htmlFor="admin-email"
        required
        error={errors.email?.message}
      >
        <Input
          id="admin-email"
          type="email"
          autoComplete="email"
          placeholder="admin@shikor.bd"
          {...register("email")}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="admin-password"
        required
        error={errors.password?.message}
      >
        <Input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          {...register("password")}
        />
      </FormField>

      <Button
        type="submit"
        variant="orange"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? (
          <>
            <Lock className="size-4 animate-pulse" />
            <span>Verifying...</span>
          </>
        ) : (
          <>
            <LogIn className="size-4" />
            <span>Sign In to Admin Panel</span>
          </>
        )}
      </Button>
    </form>
  );
}
