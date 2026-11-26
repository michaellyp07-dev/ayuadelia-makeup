import { NextRequest, NextResponse } from "next/server";
import { normalizeTimeHHMM } from "@/lib/booking";
import {
  BOOKING_STATUSES,
  BookingRecord,
  BookingStatus,
  LocationType,
} from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface AdminBookingRow {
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

function getServiceFields(rel: AdminBookingRow["services"]): {
  name: string;
  duration_minutes: number;
} {
  if (!rel) return { name: "Layanan", duration_minutes: 60 };
  if (Array.isArray(rel)) {
    return rel[0] ?? { name: "Layanan", duration_minutes: 60 };
  }
  return rel;
}

export async function GET(request: NextRequest) {
  try {
    const authClient = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid. Silakan login kembali." },
        { status: 401 }
      );
    }

    const statusParam = request.nextUrl.searchParams.get("status");
    const dateParam = request.nextUrl.searchParams.get("date");

    const adminClient = createSupabaseAdminClient();
    let query = adminClient
      .from("bookings")
      .select(
        "id, booking_code, client_name, client_whatsapp, service_id, event_date, event_time, location_type, address_or_notes, status, created_at, services(name, duration_minutes)"
      )
      .order("event_date", { ascending: true })
      .order("event_time", { ascending: true });

    if (
      statusParam &&
      statusParam !== "all" &&
      BOOKING_STATUSES.includes(statusParam as BookingStatus)
    ) {
      query = query.eq("status", statusParam);
    }

    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      query = query.eq("event_date", dateParam);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Gagal memuat daftar booking dari Supabase." },
        { status: 500 }
      );
    }

    const rows = (data ?? []) as unknown as AdminBookingRow[];
    const bookings: BookingRecord[] = rows.map((row) => {
      const svc = getServiceFields(row.services);
      return {
        id: row.id,
        booking_code: row.booking_code,
        client_name: row.client_name,
        client_whatsapp: row.client_whatsapp,
        service_id: row.service_id,
        service_name: svc.name,
        event_date: row.event_date,
        event_time: normalizeTimeHHMM(row.event_time),
        duration_minutes: svc.duration_minutes,
        location_type: row.location_type,
        address_or_notes: row.address_or_notes ?? "",
        status: row.status,
        created_at: row.created_at,
      };
    });

    return NextResponse.json({ bookings });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat memuat data admin." },
      { status: 500 }
    );
  }
}
