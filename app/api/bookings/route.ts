import { NextRequest, NextResponse } from "next/server";
import {
  buildWhatsappConfirmationUrl,
  CreateBookingInput,
  findConflictingSlot,
  generateBookingCode,
  getTomorrowDateString,
  normalizeTimeHHMM,
  OccupiedSlotCheck,
  validateBookingInput,
} from "@/lib/booking";
import { BookingRecord, BookingStatus, LocationType } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface SupabaseBookingWithService {
  id: string;
  booking_code: string;
  client_name: string;
  client_whatsapp: string;
  service_id: string;
  event_date: string;
  event_time: string;
  location_type: LocationType;
  address_or_notes: string | null;
  status: BookingStatus;
  created_at: string;
  services:
    | { name: string; duration_minutes: number }
    | Array<{ name: string; duration_minutes: number }>
    | null;
}

function extractServiceInfo(
  rel: SupabaseBookingWithService["services"]
): { name: string; duration_minutes: number } {
  if (!rel) return { name: "Layanan", duration_minutes: 60 };
  if (Array.isArray(rel)) {
    return rel[0] ?? { name: "Layanan", duration_minutes: 60 };
  }
  return rel;
}

export async function GET(request: NextRequest) {
  const requestedDate = request.nextUrl.searchParams.get("date");
  const date = requestedDate || getTomorrowDateString();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Format tanggal harus YYYY-MM-DD." },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select(
        "event_time, status, services(name, duration_minutes)"
      )
      .eq("event_date", date)
      .in("status", ["pending", "confirmed"]);

    if (error) {
      return NextResponse.json(
        { error: "Gagal mengambil data jadwal dari database." },
        { status: 500 }
      );
    }

    const rows = (data ?? []) as unknown as Array<{
      event_time: string;
      status: "pending" | "confirmed";
      services: SupabaseBookingWithService["services"];
    }>;

    const occupiedSlots = rows.map((row) => {
      const svc = extractServiceInfo(row.services);
      return {
        event_time: normalizeTimeHHMM(row.event_time),
        duration_minutes: svc.duration_minutes,
        service_name: svc.name,
        status: row.status,
      };
    });

    return NextResponse.json({
      date,
      occupiedSlots,
      source: "supabase",
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kendala koneksi ke database jadwal." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let payload: CreateBookingInput;

  try {
    payload = (await request.json()) as CreateBookingInput;
  } catch {
    return NextResponse.json(
      { error: "Format data booking tidak valid." },
      { status: 400 }
    );
  }

  const validation = validateBookingInput(payload);
  if (
    !validation.valid ||
    !validation.normalizedWhatsapp ||
    !validation.normalizedTime
  ) {
    return NextResponse.json(
      { error: validation.error ?? "Data booking belum lengkap." },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();

    const { data: serviceRow, error: serviceError } = await supabase
      .from("services")
      .select("id, name, duration_minutes, is_active")
      .eq("id", payload.service_id)
      .eq("is_active", true)
      .maybeSingle();

    if (serviceError || !serviceRow) {
      return NextResponse.json(
        { error: "Paket layanan tidak ditemukan atau sedang tidak aktif." },
        { status: 400 }
      );
    }

    const { data: existingRows, error: existingError } = await supabase
      .from("bookings")
      .select("event_time, status, services(name, duration_minutes)")
      .eq("event_date", payload.event_date)
      .in("status", ["pending", "confirmed"]);

    if (existingError) {
      return NextResponse.json(
        { error: "Gagal memeriksa ketersediaan jadwal di database." },
        { status: 500 }
      );
    }

    const occupiedChecks: OccupiedSlotCheck[] = (
      (existingRows ?? []) as unknown as Array<{
        event_time: string;
        status: BookingStatus;
        services: SupabaseBookingWithService["services"];
      }>
    ).map((row) => {
      const svc = extractServiceInfo(row.services);
      return {
        event_time: normalizeTimeHHMM(row.event_time),
        duration_minutes: svc.duration_minutes,
        service_name: svc.name,
        status: row.status,
      };
    });

    const conflict = findConflictingSlot(
      occupiedChecks,
      validation.normalizedTime,
      serviceRow.duration_minutes
    );

    if (conflict) {
      return NextResponse.json(
        {
          error: `Slot pukul ${validation.normalizedTime} WIB bentrok dengan jadwal ${conflict.service_name} (${conflict.event_time} WIB, status ${conflict.status}). Silakan pilih jam atau tanggal lain.`,
        },
        { status: 409 }
      );
    }

    const { count: sameDateCount } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("event_date", payload.event_date);

    let bookingCode = generateBookingCode(
      payload.event_date,
      (sameDateCount ?? 0) + 1
    );

    // Retry once with incremented sequence if a concurrent insert claimed the same code.
    let insertedRow: SupabaseBookingWithService | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: created, error: insertError } = await supabase
        .from("bookings")
        .insert({
          booking_code: bookingCode,
          client_name: payload.client_name.trim(),
          client_whatsapp: validation.normalizedWhatsapp,
          service_id: serviceRow.id,
          event_date: payload.event_date,
          event_time: `${validation.normalizedTime}:00`,
          location_type: payload.location_type,
          address_or_notes: payload.address_or_notes.trim(),
          status: "pending",
        })
        .select(
          "id, booking_code, client_name, client_whatsapp, service_id, event_date, event_time, location_type, address_or_notes, status, created_at"
        )
        .single();

      if (!insertError && created) {
        insertedRow = {
          ...(created as Omit<SupabaseBookingWithService, "services">),
          services: {
            name: serviceRow.name,
            duration_minutes: serviceRow.duration_minutes,
          },
        };
        break;
      }

      if (insertError?.code === "23505") {
        bookingCode = generateBookingCode(
          payload.event_date,
          (sameDateCount ?? 0) + 2 + attempt
        );
        continue;
      }

      return NextResponse.json(
        { error: "Gagal menyimpan booking ke database. Silakan coba lagi." },
        { status: 500 }
      );
    }

    if (!insertedRow) {
      return NextResponse.json(
        { error: "Gagal membuat kode booking unik. Silakan coba lagi." },
        { status: 500 }
      );
    }

    const booking: BookingRecord = {
      id: insertedRow.id,
      booking_code: insertedRow.booking_code,
      client_name: insertedRow.client_name,
      client_whatsapp: insertedRow.client_whatsapp,
      service_id: insertedRow.service_id,
      service_name: serviceRow.name,
      event_date: insertedRow.event_date,
      event_time: normalizeTimeHHMM(insertedRow.event_time),
      duration_minutes: serviceRow.duration_minutes,
      location_type: insertedRow.location_type,
      address_or_notes: insertedRow.address_or_notes ?? "",
      status: insertedRow.status,
      created_at: insertedRow.created_at,
    };

    return NextResponse.json(
      {
        booking,
        whatsappUrl: buildWhatsappConfirmationUrl(booking),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Terjadi kendala server saat memproses booking." },
      { status: 500 }
    );
  }
}
