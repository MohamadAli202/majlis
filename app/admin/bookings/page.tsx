import { listBookings } from "@/lib/store";
import BookingsTable from "./BookingsTable";

export const dynamic = "force-dynamic";

export default async function BookingsListPage() {
  const bookings = await listBookings();
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <span className="pill">All bookings</span>
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Bookings
        </h1>
        <p className="text-sm text-ash-300">
          Filter by date or status. Click any row for the full record.
        </p>
      </header>

      <BookingsTable initialBookings={bookings} />
    </div>
  );
}
