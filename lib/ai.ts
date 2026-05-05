import { ADD_ONS } from "./addons";
import { VENUES, VENUE_TYPE_LABELS } from "./venues";
import { formatKwd } from "./format";
import type { VenueType } from "./types";

export interface AiContext {
  venueId?: string;
  venueType?: VenueType;
  guests?: number;
  dateStart?: string;
  dateEnd?: string;
}

export interface AiReply {
  text: string;
  suggestions?: string[];
}

const TYPE_KEYWORDS: { type: VenueType; keys: string[] }[] = [
  { type: "wedding", keys: ["wedding", "marriage", "henna", "milcha", "bride", "groom"] },
  { type: "conference", keys: ["conference", "summit", "keynote", "launch", "panel"] },
  { type: "meeting", keys: ["meeting", "boardroom", "board room", "executive", "off-site", "offsite"] },
  { type: "training", keys: ["training", "workshop", "class", "course", "certification", "bootcamp"] },
];

export function aiReply(
  raw: string,
  context: AiContext = {}
): AiReply {
  const text = raw.trim().toLowerCase();
  if (!text) {
    return {
      text:
        "Salam! I'm Hala, the Majlis concierge. Tell me what you're planning — wedding, conference, meeting, or training — and I'll help you pick a venue.",
      suggestions: [
        "Show me wedding halls",
        "I need a conference venue",
        "How does pricing work?",
      ],
    };
  }

  if (/^(hi|hello|hey|salam|salaam|marhaba|hala)\b/.test(text)) {
    return {
      text:
        "Hello! I'm Hala, your Majlis concierge. What kind of event are you planning?",
      suggestions: [
        "Wedding for 500 guests",
        "Two-day conference",
        "Boardroom meeting next week",
      ],
    };
  }

  if (/(thank|shukran|appreciate|great|perfect|awesome)/.test(text)) {
    return {
      text:
        "You're welcome — I'm here whenever you need. Pick a date on the calendar and I'll show live availability and pricing.",
    };
  }

  // Capacity-based recommendation
  const guestMatch = text.match(/(\d{2,4})\s*(?:guests?|people|attendees?|pax)/);
  const guests = context.guests ?? (guestMatch ? Number(guestMatch[1]) : undefined);

  if (guests && guests > 0) {
    const fitting = VENUES.filter((v) => v.capacity >= guests).sort(
      (a, b) => a.capacity - b.capacity
    );
    if (fitting.length === 0) {
      return {
        text: `${guests} guests is beyond our largest hall (Al Murjan Grand seats 800). Email events@majlis.com and we'll arrange a custom build-out.`,
      };
    }
    const top = fitting.slice(0, 3);
    return {
      text:
        `For ${guests} guests, I'd recommend:\n` +
        top
          .map(
            (v) =>
              `• ${v.name} — fits ${v.capacity}, from ${formatKwd(v.basePrice)}/day`
          )
          .join("\n"),
      suggestions: top.map((v) => `Tell me about ${v.name}`),
    };
  }

  // Pricing questions
  if (/(price|pricing|cost|how much|rate|budget|kwd)/.test(text)) {
    const min = Math.min(...VENUES.map((v) => v.basePrice));
    const max = Math.max(...VENUES.map((v) => v.basePrice));
    return {
      text:
        `Day rates start at ${formatKwd(min)} for our smallest meeting room and go up to ${formatKwd(max)} for the Al Murjan Grand Hall.\n\n` +
        `Pricing increases automatically on weekends (Fri/Sat, +25%) and on high-demand days (3+ bookings, +15%). You'll see the live total update as you pick dates.`,
      suggestions: ["Are weekends much pricier?", "Show me cheapest options"],
    };
  }

  if (/(weekend|friday|saturday)/.test(text)) {
    return {
      text:
        "Friday and Saturday are weekend days in Kuwait. Bookings on those dates carry a 25% uplift on the venue rate. The breakdown panel always shows you exactly what you're paying for.",
    };
  }

  if (/(demand|busy|popular|peak)/.test(text)) {
    return {
      text:
        "When a date has 3+ confirmed bookings across our venues we apply a 15% high-demand surcharge. Booking earlier almost always saves you money — and locks in the room you want.",
    };
  }

  // Available / availability
  if (/(availab|free|open|book(ed)?\s+(out|already))/.test(text)) {
    return {
      text:
        "Pick a venue and a date range on the calendar — green tiles are open, the booked ones are greyed out. I'll quote you instantly.",
      suggestions: ["Wedding halls available next month", "Boardroom this week"],
    };
  }

  // Add-ons
  if (/(add[\s-]?on|catering|decorat|florist|av|sound|photogra|video|valet|manager)/.test(text)) {
    return {
      text:
        `We offer six add-ons:\n` +
        ADD_ONS.map(
          (a) =>
            `• ${a.name} — ${formatKwd(a.price)}${a.perDay ? "/day" : " flat"}`
        ).join("\n") +
        `\n\nYou can tick any combination on the booking form.`,
    };
  }

  // Type-based recommendations
  const matched = TYPE_KEYWORDS.find((t) => t.keys.some((k) => text.includes(k)));
  if (matched) {
    const candidates = VENUES.filter((v) => v.type === matched.type);
    return {
      text:
        `For ${VENUE_TYPE_LABELS[matched.type].toLowerCase()}, you have:\n` +
        candidates
          .map(
            (v) =>
              `• ${v.name} — ${v.capacity} guests, from ${formatKwd(v.basePrice)}/day`
          )
          .join("\n") +
        `\n\nWant me to narrow down by guest count?`,
      suggestions: candidates.slice(0, 2).map((v) => `Tell me about ${v.name}`),
    };
  }

  // Specific venue mention
  const named = VENUES.find((v) => text.includes(v.name.toLowerCase()));
  if (named) {
    return {
      text:
        `${named.name} — ${named.description}\nCapacity: ${named.capacity} · From ${formatKwd(named.basePrice)}/day.`,
    };
  }

  // Multi-day booking question
  if (/(multi[\s-]?day|multiple days|two days|three days|two-day|three-day|wedding week)/.test(text)) {
    return {
      text:
        "Absolutely — weddings often run 2–3 days (henna, ceremony, walima). Pick a start and end date on the calendar; the breakdown shows each day separately so you can see weekend uplifts at a glance.",
    };
  }

  if (/(cancel|refund|reschedul)/.test(text)) {
    return {
      text:
        "Bookings can be cancelled or rescheduled up to 7 days before the event with a full refund. Within 7 days, our team will work with you on a credit or partial refund.",
    };
  }

  return {
    text:
      "I can help with availability, pricing, venue recommendations, and add-ons. Tell me a bit about your event — type, dates, guest count — and I'll take it from there.",
    suggestions: [
      "Wedding for 400 guests",
      "Conference next month",
      "How does pricing work?",
    ],
  };
}
