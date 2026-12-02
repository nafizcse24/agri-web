"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-heritage-red-soft text-heritage-red">
        <AlertTriangle className="size-6" />
      </div>
      <h1 className="font-bangla text-2xl font-bold text-foreground">
        দুঃখিত, এই পাতাটি লোড করা যায়নি
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {error.message || "Something went wrong while loading this page."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          onClick={reset}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <RotateCcw className="mr-2 size-4" />
          Try Again
        </Button>
        <Button render={<Link href="/" />} variant="outline">
          Back to Home
        </Button>
      </div>
    </div>
  );
}
