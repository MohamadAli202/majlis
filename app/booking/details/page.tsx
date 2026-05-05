import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";
import BookingForm from "./BookingForm";
import { ADD_ONS, getAddOn } from "@/lib/addons";
import { getVenue } from "@/lib/venues";
import { calculatePriceSync } from "@/lib/pricing";
import { bookingsForDate } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import type { TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function DetailsPage({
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
  const venue = searchParams.venue ? getVenue(searchParams.venue) : undefined;
  const start = searchParams.start;
  const end = searchParams.end;
  const slot: TimeSlot = (searchParams.slot ?? "full-day") as TimeSlot;
  const addOnIds = (searchParams.addons ?? "")
    .split(",")
    .filter(Boolean)
    .filter((id) => getAddOn(id));

  if (
    !venue ||
    !start ||
    !end ||
    !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(end)
  ) {
    redirect("/booking");
  }

  const breakdown = calculatePriceSync({
    venueId: venue.id,
    dateStart: start,
    dateEnd: end,
    timeSlot: venue.supportsTimeSlots ? slot : "full-day",
    addOns: addOnIds,
    bookingsForDateCount: (d) => bookingsForDate(d).length,
  });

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
            allAddOns={ADD_ONS}
            breakdown={breakdown}
            initialUser={
              (() => {
                const u = getSessionUser();
                return u
                  ? { name: u.name, phone: u.phone ?? "", email: u.email }
                  : null;
              })()
            }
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
