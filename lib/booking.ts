import {
  BookingRecord,
  BookingStatus,
  DEMO_ADMIN_WHATSAPP,
  LocationType,
} from "./data";

export interface CreateBookingInput {
  client_name: string;
  client_whatsapp: string;
  service_id: string;
  event_date: string;
  event_time: string;
  location_type: LocationType;
  address_or_notes: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalizedWhatsapp?: string;
  normalizedTime?: string;
}

export interface OccupiedSlotCheck {
  event_time: string;
  duration_minutes: number;
  service_name: string;
  status: BookingStatus;
}

export function normalizeTimeHHMM(rawTime: string): string {
  const trimmed = rawTime.trim();
  const match = /^(\d{2}):(\d{2})/.exec(trimmed);
  if (!match) return trimmed;
  return `${match[1]}:${match[2]}`;
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function timeToMinutes(timeStr: string): number {
  const normalized = normalizeTimeHHMM(timeStr);
  const [hoursStr, minutesStr] = normalized.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return -1;
  }
  return hours * 60 + minutes;
}

export function hasTimeOverlap(
  startA: string,
  durationA: number,
  startB: string,
  durationB: number
): boolean {
  const aStart = timeToMinutes(startA);
  const bStart = timeToMinutes(startB);
  if (aStart < 0 || bStart < 0) return false;
  const aEnd = aStart + durationA;
  const bEnd = bStart + durationB;
  return aStart < bEnd && bStart < aEnd;
}

export function findConflictingSlot(
  existingSlots: OccupiedSlotCheck[],
  eventTime: string,
  durationMinutes: number
): OccupiedSlotCheck | undefined {
  return existingSlots.find((slot) => {
    if (slot.status !== "pending" && slot.status !== "confirmed") {
      return false;
    }
    return hasTimeOverlap(
      slot.event_time,
      slot.duration_minutes,
      eventTime,
      durationMinutes
    );
  });
}

export function validateBookingInput(input: CreateBookingInput): ValidationResult {
  const trimmedName = input.client_name.trim();
  if (trimmedName.length < 2) {
    return { valid: false, error: "Nama lengkap minimal 2 karakter." };
  }

  const normalizedWhatsapp = normalizeWhatsappNumber(input.client_whatsapp);
  if (!/^628\d{8,12}$/.test(normalizedWhatsapp)) {
    return {
      valid: false,
      error:
        "Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890).",
    };
  }

  if (!input.service_id || input.service_id.trim().length < 5) {
    return { valid: false, error: "Pilih kategori layanan yang tersedia." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.event_date)) {
    return { valid: false, error: "Pilih tanggal acara yang valid." };
  }

  const normalizedTime = normalizeTimeHHMM(input.event_time);
  if (!/^\d{2}:\d{2}$/.test(normalizedTime)) {
    return { valid: false, error: "Pilih jam mulai yang tersedia." };
  }

  if (
    input.location_type !== "studio" &&
    input.location_type !== "home_service"
  ) {
    return { valid: false, error: "Pilih lokasi Studio atau Home Service." };
  }

  if (
    input.location_type === "home_service" &&
    input.address_or_notes.trim().length < 6
  ) {
    return {
      valid: false,
      error:
        "Untuk Home Service, mohon cantumkan alamat singkat di Palangka Raya.",
    };
  }

  return {
    valid: true,
    normalizedWhatsapp,
    normalizedTime,
  };
}

export function generateBookingCode(eventDate: string, sequence: number): string {
  const compactDate = eventDate.replaceAll("-", "");
  const padded = String(sequence).padStart(2, "0");
  return `AA-${compactDate}-${padded}`;
}

export function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildWhatsappConfirmationUrl(
  booking: Pick<
    BookingRecord,
    | "booking_code"
    | "client_name"
    | "service_name"
    | "event_date"
    | "event_time"
    | "location_type"
    | "address_or_notes"
  >,
  adminNumber: string = DEMO_ADMIN_WHATSAPP
): string {
  const locationLabel =
    booking.location_type === "home_service" ? "Home Service" : "Studio";
  const notesText = booking.address_or_notes.trim() || "-";
  const timeText = normalizeTimeHHMM(booking.event_time);

  const message = [
    "Halo Kak AyuAdelia MakeUp, saya ingin konfirmasi booking:",
    "",
    `Kode Booking: ${booking.booking_code}`,
    `Nama: ${booking.client_name}`,
    `Layanan: ${booking.service_name}`,
    `Tanggal: ${booking.event_date}`,
    `Jam Mulai: ${timeText} WIB`,
    `Lokasi: ${locationLabel}`,
    `Alamat/Catatan: ${notesText}`,
    "",
    "Mohon info detail DP untuk konfirmasi jadwal. Terima kasih.",
  ].join("\n");

  return `https://wa.me/${adminNumber}?text=${encodeURIComponent(message)}`;
}

export function buildClientReminderWhatsappUrl(
  booking: Pick<
    BookingRecord,
    | "booking_code"
    | "client_name"
    | "client_whatsapp"
    | "service_name"
    | "event_date"
    | "event_time"
    | "location_type"
    | "status"
  >
): string {
  const locationLabel =
    booking.location_type === "home_service"
      ? "Home Service"
      : "Studio AyuAdelia";
  const timeText = normalizeTimeHHMM(booking.event_time);
  const clientNumber = normalizeWhatsappNumber(booking.client_whatsapp);

  const statusNote =
    booking.status === "pending"
      ? "Saat ini status booking Anda masih Pending. Mohon konfirmasi DP agar slot tetap terkunci."
      : "Ini adalah pengingat untuk jadwal makeup Anda bersama AyuAdelia MakeUp.";

  const message = [
    `Halo Kak ${booking.client_name},`,
    "",
    statusNote,
    "",
    `Kode Booking: ${booking.booking_code}`,
    `Layanan: ${booking.service_name}`,
    `Tanggal: ${booking.event_date}`,
    `Jam Mulai: ${timeText} WIB`,
    `Lokasi: ${locationLabel}`,
    "",
    "Jika ada perubahan jam atau detail tambahan, silakan balas pesan ini ya Kak. Terima kasih.",
  ].join("\n");

  return `https://wa.me/${clientNumber}?text=${encodeURIComponent(message)}`;
}
