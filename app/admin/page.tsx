import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { normalizeTimeHHMM } from "@/lib/booking";
import { BookingRecord, BookingStatus, LocationType } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Dashboard | AyuAdelia MakeUp",
  description: "Dashboard pengelolaan jadwal dan status booking AyuAdelia MakeUp.",
};

interface InitialBookingRow {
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

async function AdminSessionGate() {
  const authClient = await createSupabaseServerClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const adminClient = createSupabaseAdminClient();
  const { data } = await adminClient
    .from("bookings")
    .select(
      "id, booking_code, client_name, client_whatsapp, service_id, event_date, event_time, location_type, address_or_notes, status, created_at, services(name, duration_minutes)"
    )
    .order("event_date", { ascending: true })
    .order("event_time", { ascending: true });

  const rows = (data ?? []) as unknown as InitialBookingRow[];
  const initialBookings: BookingRecord[] = rows.map((row) => {
    const svc = Array.isArray(row.services)
      ? row.services[0]
      : row.services;

    return {
      id: row.id,
      booking_code: row.booking_code,
      client_name: row.client_name,
      client_whatsapp: row.client_whatsapp,
      service_id: row.service_id,
      service_name: svc?.name ?? "Layanan",
      event_date: row.event_date,
      event_time: normalizeTimeHHMM(row.event_time),
      duration_minutes: svc?.duration_minutes ?? 60,
      location_type: row.location_type,
      address_or_notes: row.address_or_notes ?? "",
      status: row.status,
      created_at: row.created_at,
    };
  });

  return (
    <AdminDashboard
      initialBookings={initialBookings}
      adminEmail={user.email ?? "Admin"}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F5] text-[#18181B] flex items-center justify-center p-6">
          <div className="rounded-2xl bg-white tactile-card px-6 py-5 text-sm font-semibold">
            Memverifikasi sesi admin dan memuat jadwal...
          </div>
        </div>
      }
    >
      <AdminSessionGate />
    </Suspense>
  );
}
