import { NextRequest, NextResponse } from "next/server";
import { BOOKING_STATUSES, BookingStatus } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    if (!id || id.trim().length < 10) {
      return NextResponse.json(
        { error: "ID booking tidak valid." },
        { status: 400 }
      );
    }

    let body: { status?: string };
    try {
      body = (await request.json()) as { status?: string };
    } catch {
      return NextResponse.json(
        { error: "Format payload tidak valid." },
        { status: 400 }
      );
    }

    const nextStatus = body.status as BookingStatus | undefined;
    if (!nextStatus || !BOOKING_STATUSES.includes(nextStatus)) {
      return NextResponse.json(
        {
          error:
            "Status tidak valid. Pilih pending, confirmed, completed, atau cancelled.",
        },
        { status: 400 }
      );
    }

    const adminClient = createSupabaseAdminClient();
    const { data, error } = await adminClient
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", id)
      .select("id, booking_code, status")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Gagal memperbarui status booking di database." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Data booking tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking: data });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kendala server saat mengubah status booking." },
      { status: 500 }
    );
  }
}
