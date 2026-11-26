export type ServiceCategory = "Wedding" | "Engagement" | "Party" | "Graduation";

export type LocationType = "studio" | "home_service";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface ServiceRow {
  id: string;
  name: string;
  slug: string;
  price_start: number;
  duration_minutes: number;
  description: string | null;
  is_active: boolean;
}

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  price_start: number;
  duration_minutes: number;
  description: string;
  highlights: string[];
  locations: LocationType[];
  is_active: boolean;
}

export interface PortfolioPhoto {
  id: string;
  title: string;
  category: ServiceCategory;
  style_note: string;
  image_url: string;
}

export interface BookingRecord {
  id: string;
  booking_code: string;
  client_name: string;
  client_whatsapp: string;
  service_id: string;
  service_name: string;
  event_date: string;
  event_time: string;
  duration_minutes: number;
  location_type: LocationType;
  address_or_notes: string;
  status: BookingStatus;
  created_at: string;
}

export const DEMO_ADMIN_WHATSAPP =
  process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "6281200000000";

const SERVICE_META_BY_SLUG: Record<
  string,
  { highlights: string[]; locations: LocationType[]; fallbackDescription: string }
> = {
  wedding: {
    highlights: [
      "Konsultasi look & skin prep intensif",
      "Riasan akad/pemberkatan + retouch resepsi",
      "Pemasangan hijab do atau hair do pengantin",
    ],
    locations: ["home_service", "studio"],
    fallbackDescription:
      "Riasan pengantin tahan lama dari akad hingga resepsi, disesuaikan dengan karakter wajah dan pencahayaan acara.",
  },
  engagement: {
    highlights: [
      "Skin prep & complexion natural glowing",
      "Pilihan soft glam atau flawless matte",
      "Termasuk penataan hijab/rambut dasar",
    ],
    locations: ["home_service", "studio"],
    fallbackDescription:
      "Tampilan lembut, segar, dan fotogenik untuk momen lamaran maupun sangjit di rumah atau venue.",
  },
  party: {
    highlights: [
      "Bisa request nuansa warna sesuai busana",
      "Bulu mata ringan dan nyaman",
      "Tersedia booking studio atau home service",
    ],
    locations: ["studio", "home_service"],
    fallbackDescription:
      "Riasan pesta, bridesmaid, atau acara keluarga dengan hasil rapi dan nyaman dipakai berjam-jam.",
  },
  graduation: {
    highlights: [
      "Slot pagi tersedia mulai pukul 05.00 WIB",
      "Finish anti-cakey untuk acara seharian",
      "Cocok untuk studio maupun datang ke rumah",
    ],
    locations: ["studio", "home_service"],
    fallbackDescription:
      "Makeup wisuda ringan, tahan keringat di aula, dan tetap terlihat natural di foto outdoor bersama keluarga.",
  },
};

export function enrichServiceRow(row: ServiceRow): ServiceItem {
  const meta = SERVICE_META_BY_SLUG[row.slug.toLowerCase()] ?? {
    highlights: [
      "Konsultasi look sebelum sesi makeup",
      "Tersedia untuk Studio & Home Service",
    ],
    locations: ["studio", "home_service"] as LocationType[],
    fallbackDescription: "Layanan makeup profesional di Palangka Raya.",
  };

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price_start: row.price_start,
    duration_minutes: row.duration_minutes,
    description: row.description?.trim() || meta.fallbackDescription,
    highlights: meta.highlights,
    locations: meta.locations,
    is_active: row.is_active,
  };
}

export const FALLBACK_SERVICES: ServiceItem[] = [
  enrichServiceRow({
    id: "fallback-wedding",
    name: "Wedding",
    slug: "wedding",
    price_start: 2500000,
    duration_minutes: 180,
    description: SERVICE_META_BY_SLUG.wedding.fallbackDescription,
    is_active: true,
  }),
  enrichServiceRow({
    id: "fallback-engagement",
    name: "Engagement",
    slug: "engagement",
    price_start: 650000,
    duration_minutes: 90,
    description: SERVICE_META_BY_SLUG.engagement.fallbackDescription,
    is_active: true,
  }),
  enrichServiceRow({
    id: "fallback-party",
    name: "Party",
    slug: "party",
    price_start: 400000,
    duration_minutes: 60,
    description: SERVICE_META_BY_SLUG.party.fallbackDescription,
    is_active: true,
  }),
  enrichServiceRow({
    id: "fallback-graduation",
    name: "Graduation",
    slug: "graduation",
    price_start: 350000,
    duration_minutes: 60,
    description: SERVICE_META_BY_SLUG.graduation.fallbackDescription,
    is_active: true,
  }),
];

export const PORTFOLIO_PHOTOS: PortfolioPhoto[] = [
  {
    id: "photo-wedding-1",
    title: "Soft Classic Bridal",
    category: "Wedding",
    style_note: "Complexion satin lembut dengan riasan mata hangat.",
    image_url: "/images/wedding-1.webp.jpeg",
  },
  {
    id: "photo-engagement-1",
    title: "Warm Mauve Engagement",
    category: "Engagement",
    style_note: "Nuansa rose-mauve segar untuk lamaran siang hari.",
    image_url: "/images/engagement-1.webp.jpeg",
  },
  {
    id: "photo-graduation-1",
    title: "Fresh Natural Graduation",
    category: "Graduation",
    style_note: "Ringan, tahan lama di aula, dan rapi saat sesi foto.",
    image_url: "/images/graduation-1.webp.jpeg",
  },
  {
    id: "photo-party-1",
    title: "Evening Soft Glam",
    category: "Party",
    style_note: "Dimensi mata tegas dengan bibir nude hangat.",
    image_url: "/images/party-1.webp.jpeg",
  },
  {
    id: "photo-wedding-2",
    title: "Modern Traditional Akad",
    category: "Wedding",
    style_note: "Riasan akad cerah dengan ketahanan ekstra.",
    image_url: "/images/wedding-2.webp.jpeg",
  },
  {
    id: "photo-graduation-2",
    title: "Peachy Glow Wisuda",
    category: "Graduation",
    style_note: "Sentuhan peach lembut untuk kulit hangat.",
    image_url: "/images/graduation-2.webp.jpeg",
  },
];

export const TIME_SLOTS = [
  "05:00",
  "06:30",
  "08:00",
  "09:30",
  "11:00",
  "13:00",
  "15:00",
  "17:00",
] as const;

export const BOOKING_STATUSES: BookingStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
