import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";
import BookingForm from "./BookingForm";
import { getAddOnSync } from "@/lib/addons";
import { getAddOns } from "@/lib/addons.server";
import { getVenue } from "@/lib/venues.server";
import { calculatePriceSync } from "@/lib/pricing";
import { bookingsForDate } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import { daysBetween } from "@/lib/dates";
import type { TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DetailsPage({
  searchParams,
}: {
  searchParams: {
    venue?: string;
    start?: string;
    end?: string;
    slot?: TimeSlot;
    addons?: string;
  };
}) {
  const venue = searchParams.venue
    ? await getVenue(searchParams.venue)
    : undefined;
  const start = searchParams.start;
  const end = searchParams.end;
  const slot: TimeSlot = (searchParams.slot ?? "full-day") as TimeSlot;
  const addOnIds = (searchParams.addons ?? "")
    .split(",")
    .filter(Boolean)
    .filter((id) => getAddOnSync(id));

  if (
    !venue ||
    !start ||
    !end ||
    !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(end)
  ) {
    redirect("/booking");
  }

  // Pre-fetch booking counts for every day so the sync pricing engine
  // can compute the breakdown without re-querying Supabase per day.
  const days = daysBetween(start, end);
  const counts = new Map<string, number>();
  await Promise.all(
    days.map(async (d) => {
      const list = await bookingsForDate(d);
      counts.set(d, list.length);
    })
  );

  const breakdown = calculatePriceSync({
    venueId: venue.id,
    dateStart: start,
    dateEnd: end,
    timeSlot: venue.supportsTimeSlots ? slot : "full-day",
    addOns: addOnIds,
    bookingsForDateCount: (d) => counts.get(d) ?? 0,
  });

  const [sessionUser, allAddOns] = await Promise.all([
    getSessionUser(),
    getAddOns(),
  ]);
  const initialUser = sessionUser
    ? {
        name: sessionUser.name,
        phone: sessionUser.phone ?? "",
        email: sessionUser.email,
      }
    : null;

  return (
    <>
      <Navbar />
      <main className="bg-navy-300">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
          <header className="mb-10 max-w-3xl space-y-3">
            <span className="pill">Final step</span>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Confirm your details.
            </h1>
            <p className="text-base text-ash-300">
              Tell us who&apos;s booking and any special requests. Your event
              manager will be in touch within five minutes of confirmation.
            </p>
          </header>

          <BookingForm
            venue={venue}
            dateStart={start}
            dateEnd={end}
            timeSlot={slot}
            addOnIds={addOnIds}
            allAddOns={allAddOns}
            breakdown={breakdown}
            initialUser={initialUser}
          />
        </div>
      </main>
      <Footer />
      <AIAssistant
        context={{
          venueId: venue.id,
          venueType: venue.type,
          dateStart: start,
          dateEnd: end,
        }}
      />
    </>
  );
}
