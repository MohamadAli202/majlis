"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import type { BookingStatus } from "@/lib/types";

const TOAST: Record<BookingStatus, string> = {
  pending: "Booking marked as pending",
  confirmed: "Booking confirmed",
  completed: "Booking marked as completed",
  cancelled: "Booking cancelled",
};

export default function StatusActions({
  id,
  initialStatus,
}: {
  id: string;
  initialStatus: BookingStatus;
}) {
  const [status, setStatus] = useState<BookingStatus>(initialStatus);
  const [pending, setPending] = useState<BookingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { show } = useToast();

  async function update(next: BookingStatus, confirm?: string) {
    if (status === next || pending) return;
    if (confirm && !window.confirm(confirm)) return;

    setPending(next);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      setStatus(data.booking.status);
      show(
        TOAST[next],
        next === "cancelled" ? "info" : "success"
      );
      router.refresh();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Update failed.";
      setError(msg);
      show(msg, "error");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2">
        {status !== "completed" && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => update("completed")}
            className="btn-primary w-full"
          >
            {pending === "completed" ? "Updating…" : "Mark as Done"}
          </button>
        )}

        {status !== "confirmed" && status !== "completed" && status !== "cancelled" && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => update("confirmed")}
            className="btn-secondary w-full"
          >
            {pending === "confirmed" ? "Confirming…" : "Confirm booking"}
          </button>
        )}

        {status !== "cancelled" && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() =>
              update(
                "cancelled",
                "Cancel this booking? The venue will become available again."
              )
            }
            className="inline-flex w-full items-center justify-center rounded-lg border border-red-400/30 bg-transparent px-5 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            {pending === "cancelled" ? "Cancelling…" : "Cancel booking"}
          </button>
        )}

        {status === "cancelled" && (
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => update("confirmed")}
            className="btn-secondary w-full"
          >
            {pending === "confirmed" ? "Restoring…" : "Restore booking"}
          </button>
        )}
      </div>

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
