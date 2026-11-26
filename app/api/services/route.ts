import { NextResponse } from "next/server";
import { enrichServiceRow, ServiceRow } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const CATEGORY_ORDER: Record<string, number> = {
  wedding: 1,
  engagement: 2,
  party: 3,
  graduation: 4,
};

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("services")
      .select("id, name, slug, price_start, duration_minutes, description, is_active")
      .eq("is_active", true);

    if (error) {
      return NextResponse.json(
        { error: "Gagal memuat daftar paket layanan dari database." },
        { status: 500 }
      );
    }

    const rows = (data ?? []) as ServiceRow[];
    const sorted = rows
      .map(enrichServiceRow)
      .sort(
        (a, b) =>
          (CATEGORY_ORDER[a.slug.toLowerCase()] ?? 99) -
          (CATEGORY_ORDER[b.slug.toLowerCase()] ?? 99)
      );

    return NextResponse.json({ services: sorted });
  } catch {
    return NextResponse.json(
      { error: "Konfigurasi server database belum siap." },
      { status: 500 }
    );
  }
}
