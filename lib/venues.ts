import type { Venue, VenueType } from "./types";

/** Build an Unsplash photo URL from a photo id (and optional width). */
const u = (id: string, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const VENUES: Venue[] = [
  {
    id: "al-murjan-grand",
    name: "Al Murjan Grand Hall",
    type: "wedding",
    basePrice: 1500,
    capacity: 800,
    description:
      "Our flagship ballroom — gilded ceilings, a 30-metre chandelier walk, and an outdoor courtyard ideal for henna nights and grand weddings.",
    highlights: [
      "Seats up to 800 guests",
      "Two-storey LED stage backdrop",
      "Bridal suite with private entrance",
      "Outdoor courtyard with majlis seating",
    ],
    image: "murjan",
    gallery: [
      u("1519741497674-611481863552"), // candle-lit reception
      u("1530023367847-a683933f4172"), // chandelier ballroom
      u("1519225421980-715cb0215aed"), // wedding reception
      u("1464366400600-7168b8af9bc3"), // wedding aisle
      u("1535139262971-c51845709a48"), // banquet table
    ],
    supportsTimeSlots: false,
  },
  {
    id: "al-yasmin-pavilion",
    name: "Al Yasmin Wedding Pavilion",
    type: "wedding",
    basePrice: 950,
    capacity: 400,
    description:
      "An intimate pavilion with sweeping arches and warm timber detailing — perfect for engagements, milcha ceremonies, and elegant weddings.",
    highlights: [
      "Seats up to 400 guests",
      "Domed glass ceiling",
      "Dedicated valet & women's entrance",
      "Curated florist preferred-partner list",
    ],
    image: "yasmin",
    gallery: [
      u("1519167758481-83f550bb49b3"), // outdoor wedding setup
      u("1464366400600-7168b8af9bc3"), // aisle with flowers
      u("1492684223066-81342ee5ff30"), // event lighting
      u("1519741497674-611481863552"), // candle reception
    ],
    supportsTimeSlots: false,
  },
  {
    id: "pearl-conference-centre",
    name: "Pearl Conference Centre",
    type: "conference",
    basePrice: 700,
    capacity: 600,
    description:
      "A 600-seat tiered auditorium engineered for keynote events, product launches, and full-day conferences.",
    highlights: [
      "Tiered theatre seating",
      "Dual-feed HD projection & live-stream",
      "Speaker green room and rehearsal stage",
      "On-site media production team",
    ],
    image: "pearl",
    gallery: [
      u("1505373877841-8d25f7d46678"), // auditorium
      u("1540575467063-178a50c2df87"), // modern auditorium
      u("1556761175-5973dc0f32e7"),    // keynote stage
      u("1517245386807-bb43f82c33c4"), // engaged audience
    ],
    supportsTimeSlots: true,
  },
  {
    id: "al-salam-auditorium",
    name: "Al Salam Auditorium",
    type: "conference",
    basePrice: 450,
    capacity: 300,
    description:
      "A flexible 300-seat hall with retractable seating, ideal for symposiums, panels, and government briefings.",
    highlights: [
      "Retractable theatre seating",
      "Simultaneous translation booth",
      "Adjacent breakout foyer",
      "ADA accessible throughout",
    ],
    image: "salam",
    gallery: [
      u("1540575467063-178a50c2df87"), // auditorium
      u("1505373877841-8d25f7d46678"), // theater seating
      u("1515187029135-18ee286d815b"), // speaker on stage
      u("1517245386807-bb43f82c33c4"), // audience
    ],
    supportsTimeSlots: true,
  },
  {
    id: "diwaniya-boardroom",
    name: "Diwaniya Boardroom",
    type: "meeting",
    basePrice: 120,
    capacity: 20,
    description:
      "Executive boardroom in deep walnut and brushed brass — a confidential setting for senior leadership and family-business meetings.",
    highlights: [
      "Seats up to 20 around an oval table",
      "Soundproofed with private lounge",
      "55\" interactive display",
      "Bonded butler service",
    ],
    image: "diwaniya",
    gallery: [
      u("1497366216548-37526070297c"), // boardroom with view
      u("1517457373958-b7bdd4587205"), // executive meeting
      u("1556761175-5973dc0f32e7"),    // meeting in progress
      u("1454165804606-c3d57bc86b40"), // polished table
    ],
    supportsTimeSlots: true,
  },
  {
    id: "falcon-suite",
    name: "Falcon Suite",
    type: "meeting",
    basePrice: 90,
    capacity: 12,
    description:
      "Compact corner suite with floor-to-ceiling glass overlooking Kuwait Bay — bookable by the half-day.",
    highlights: [
      "Seats 12 in U-shape or boardroom",
      "Wireless conferencing & 4K display",
      "Dedicated tea & arabic coffee service",
      "Quiet phone booth adjacent",
    ],
    image: "falcon",
    gallery: [
      u("1517457373958-b7bdd4587205"), // small meeting room
      u("1497366811353-6870744d04b2"), // glass-walled suite
      u("1497366216548-37526070297c"), // executive interior
      u("1454165804606-c3d57bc86b40"), // table close-up
    ],
    supportsTimeSlots: true,
  },
  {
    id: "knowledge-lab-a",
    name: "Knowledge Lab A",
    type: "training",
    basePrice: 180,
    capacity: 40,
    description:
      "A 40-seat training studio with cluster tables, whiteboards on every wall, and modular furniture for workshops.",
    highlights: [
      "Modular cluster seating (5 tables of 8)",
      "Whiteboard surfaces on every wall",
      "Dedicated facilitator station",
      "All-day refreshment package",
    ],
    image: "lab-a",
    gallery: [
      u("1524178232363-1fb2b075b655"), // workshop
      u("1517048676732-d65bc937f952"), // classroom
      u("1531545514256-b1400bc00f31"), // training session
      u("1543269865-cbf427effbad"),    // instructor with laptop
    ],
    supportsTimeSlots: true,
  },
  {
    id: "knowledge-lab-b",
    name: "Knowledge Lab B",
    type: "training",
    basePrice: 130,
    capacity: 25,
    description:
      "Quieter sister-studio for hands-on classes, certifications, and small executive training programmes.",
    highlights: [
      "Seats 25 classroom-style",
      "Loanable laptops on request",
      "Flip-chart and post-it kit included",
      "Adjacent breakout for group work",
    ],
    image: "lab-b",
    gallery: [
      u("1517048676732-d65bc937f952"), // small classroom
      u("1543269865-cbf427effbad"),    // instructor
      u("1555854877-bab0e564b8d5"),    // collaborative workshop
      u("1524178232363-1fb2b075b655"), // breakout session
    ],
    supportsTimeSlots: true,
  },
];

export const VENUE_TYPE_LABELS: Record<VenueType, string> = {
  wedding: "Wedding Halls",
  conference: "Conference Venues",
  meeting: "Meeting Rooms",
  training: "Training Rooms",
};

export const VENUE_TYPE_TAGLINE: Record<VenueType, string> = {
  wedding: "Grand celebrations and intimate ceremonies.",
  conference: "Keynotes, launches, and full-day conferences.",
  meeting: "Boardroom-grade rooms for leadership meetings.",
  training: "Studios designed for workshops and certifications.",
};

export function getVenue(id: string): Venue | undefined {
  return VENUES.find((v) => v.id === id);
}

export function venuesByType(): {
  type: VenueType;
  label: string;
  tagline: string;
  venues: Venue[];
}[] {
  const types: VenueType[] = ["wedding", "conference", "meeting", "training"];
  return types.map((t) => ({
    type: t,
    label: VENUE_TYPE_LABELS[t],
    tagline: VENUE_TYPE_TAGLINE[t],
    venues: VENUES.filter((v) => v.type === t),
  }));
}
