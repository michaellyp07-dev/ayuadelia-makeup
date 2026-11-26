"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildClientReminderWhatsappUrl } from "@/lib/booking";
import { BOOKING_STATUSES, BookingRecord, BookingStatus } from "@/lib/data";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminDashboardProps {
  initialBookings: BookingRecord[];
  adminEmail: string;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-[#F6EBC8] text-[#18181B] border-[#18181B]",
  confirmed: "bg-[#DCFCE7] text-[#18181B] border-[#18181B]",
  completed: "bg-[#E4E4E7] text-[#18181B] border-[#18181B]",
  cancelled: "bg-[#F5E6EA] text-[#18181B] border-[#18181B]",
};

export function AdminDashboard({
  initialBookings,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState<boolean>(false);

  const counts: Record<BookingStatus, number> = {
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const visibleBookings = bookings.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (dateFilter && item.event_date !== dateFilter) return false;
    return true;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    setLoadError(null);
    setActionFeedback(null);
    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!response.ok) {
        throw new Error("Gagal memuat data booking.");
      }
      const data = (await response.json()) as { bookings: BookingRecord[] };
      setBookings(data.bookings);
    } catch {
      setLoadError(
        "Tidak dapat memuat ulang data booking dari Supabase. Coba lagi."
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (
    bookingId: string,
    bookingCode: string,
    nextStatus: BookingStatus
  ) => {
    setUpdatingId(bookingId);
    setLoadError(null);
    setActionFeedback(null);

    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setLoadError(data.error ?? "Gagal mengubah status booking.");
        return;
      }

      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId ? { ...item, status: nextStatus } : item
        )
      );
      setActionFeedback(
        `Status ${bookingCode} diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`
      );
    } catch {
      setLoadError("Koneksi terganggu saat memperbarui status booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5] text-[#18181B]">
      <header className="sticky top-0 z-30 bg-[#FAF7F5]/95 backdrop-blur-xs border-b-[1.5px] border-[#18181B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E5C76B] border-[1.5px] border-[#18181B] font-serif font-bold text-base text-[#18181B]"
            >
              AA
            </span>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-semibold leading-tight text-[#18181B]">
                Dashboard Booking Admin
              </h1>
              <p className="text-xs text-[#52525B] truncate max-w-[220px] sm:max-w-none">
                Masuk sebagai {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="tactile-chip inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-white text-xs sm:text-sm font-semibold text-[#18181B] hover:bg-[#F3ECE7]"
            >
              Halaman Depan
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={() => void handleLogout()}
              className="tactile-chip inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-[#18181B] text-[#FAF7F5] text-xs sm:text-sm font-semibold disabled:opacity-60"
            >
              {signingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <section aria-label="Ringkasan status booking">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {BOOKING_STATUSES.map((statusKey) => {
              const active = statusFilter === statusKey;
              return (
                <button
                  key={statusKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setStatusFilter((prev) =>
                      prev === statusKey ? "all" : statusKey
                    )
                  }
                  className={`rounded-2xl p-4 sm:p-5 text-left transition-transform active:translate-x-[2px] active:translate-y-[2px] ${
                    active ? "tactile-card" : "tactile-card-flat hover:bg-white"
                  } ${
                    statusKey === "pending"
                      ? "bg-[#F6EBC8]"
                      : statusKey === "confirmed"
                        ? "bg-white"
                        : statusKey === "completed"
                          ? "bg-[#F3ECE7]"
                          : "bg-[#F5E6EA]"
                  }`}
                >
                  <span className="block text-xs font-semibold text-[#52525B]">
                    {STATUS_LABELS[statusKey]}
                  </span>
                  <span className="mt-1.5 block font-serif text-3xl sm:text-4xl font-bold text-[#18181B]">
                    {counts[statusKey]}
                  </span>
                  <span className="mt-1 block text-xs text-[#52525B]">
                    {active ? "Filter aktif (klik untuk semua)" : "Klik untuk saring"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Filter daftar booking"
          className="rounded-2xl bg-[#F3ECE7] tactile-card-flat p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div
            role="group"
            aria-label="Filter status"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
              className={`tactile-chip min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold ${
                statusFilter === "all"
                  ? "bg-[#18181B] text-[#FAF7F5]"
                  : "bg-white text-[#18181B] hover:bg-[#F6EBC8]"
              }`}
            >
              Semua ({bookings.length})
            </button>
            {BOOKING_STATUSES.map((statusKey) => (
              <button
                key={statusKey}
                type="button"
                aria-pressed={statusFilter === statusKey}
                onClick={() => setStatusFilter(statusKey)}
                className={`tactile-chip min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold ${
                  statusFilter === statusKey
                    ? "bg-[#18181B] text-[#FAF7F5]"
                    : "bg-white text-[#18181B] hover:bg-[#F6EBC8]"
                }`}
              >
                {STATUS_LABELS[statusKey]} ({counts[statusKey]})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="admin-date-filter" className="sr-only">
              Filter tanggal acara
            </label>
            <input
              id="admin-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-lg border-[1.5px] border-[#18181B] bg-white text-sm text-[#18181B]"
            />
            {(statusFilter !== "all" || dateFilter) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setDateFilter("");
                }}
                className="tactile-chip min-h-[44px] px-3.5 rounded-full bg-white text-xs sm:text-sm font-semibold text-[#18181B]"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void handleRefresh()}
              className="tactile-btn min-h-[44px] px-4 rounded-full bg-[#E5C76B] text-xs sm:text-sm font-semibold text-[#18181B] disabled:opacity-60"
            >
              {refreshing ? "Memuat..." : "Muat Ulang"}
            </button>
          </div>
        </section>

        {loadError && (
          <div
            role="alert"
            className="rounded-xl bg-[#F5E6EA] border-[1.5px] border-[#18181B] px-4 py-3 text-sm font-medium text-[#18181B] flex flex-wrap items-center justify-between gap-3"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="tactile-chip min-h-[40px] px-3.5 rounded-full bg-white text-xs font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {actionFeedback && (
          <div
            role="status"
            className="rounded-xl bg-[#F6EBC8] border-[1.5px] border-[#18181B] px-4 py-3 text-sm font-semibold text-[#18181B]"
          >
            {actionFeedback}
          </div>
        )}

        <section aria-label="Daftar pesanan booking">
          {visibleBookings.length === 0 ? (
            <div className="rounded-2xl bg-white tactile-card-flat p-8 sm:p-10 text-center">
              <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                {bookings.length === 0
                  ? "Belum ada booking masuk di Supabase."
                  : "Tidak ada booking yang cocok dengan filter saat ini."}
              </h2>
              <p className="mt-1.5 text-sm text-[#52525B]">
                {bookings.length === 0
                  ? "Pesanan baru dari halaman depan akan otomatis muncul di sini."
                  : "Reset filter status atau tanggal untuk melihat semua pesanan."}
              </p>
              {bookings.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setDateFilter("");
                  }}
                  className="tactile-btn mt-4 min-h-[44px] px-5 rounded-full bg-[#E5C76B] text-sm font-semibold text-[#18181B]"
                >
                  Tampilkan Semua Booking
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleBookings.map((booking) => {
                const isUpdating = updatingId === booking.id;
                const reminderUrl = buildClientReminderWhatsappUrl(booking);

                return (
                  <article
                    key={booking.id}
                    className="rounded-2xl bg-white tactile-card p-5 sm:p-6 flex flex-col gap-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#18181B]/15">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`px-3 py-1 rounded-md border text-xs font-semibold ${STATUS_STYLES[booking.status]}`}
                          >
                            {STATUS_LABELS[booking.status]}
                          </span>
                          <span className="font-mono text-sm font-semibold text-[#18181B]">
                            {booking.booking_code}
                          </span>
                        </div>
                        <h2 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#18181B]">
                          {booking.client_name}
                        </h2>
                        <p className="text-sm text-[#52525B]">
                          WA: +{booking.client_whatsapp}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-base font-bold text-[#18181B]">
                          {booking.event_date} · {booking.event_time} WIB
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-[#18181B]">
                          {booking.service_name} ({booking.duration_minutes}{" "}
                          menit)
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#52525B]">
                          {booking.location_type === "home_service"
                            ? "Home Service"
                            : "Studio AyuAdelia"}
                        </p>
                      </div>
                    </div>

                    {booking.address_or_notes && (
                      <p className="text-sm text-[#52525B] bg-[#FAF7F5] rounded-xl px-4 py-3 border border-[#18181B]/15">
                        <span className="font-semibold text-[#18181B]">
                          Alamat / Catatan:
                        </span>{" "}
                        {booking.address_or_notes}
                      </p>
                    )}

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {booking.status === "pending" && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              void handleStatusChange(
                                booking.id,
                                booking.booking_code,
                                "confirmed"
                              )
                            }
                            className="tactile-btn min-h-[44px] px-4 rounded-full bg-[#E5C76B] text-xs sm:text-sm font-semibold text-[#18181B] disabled:opacity-60"
                          >
                            {isUpdating ? "Menyimpan..." : "Konfirmasi DP"}
                          </button>
                        )}

                        {booking.status === "confirmed" && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              void handleStatusChange(
                                booking.id,
                                booking.booking_code,
                                "completed"
                              )
                            }
                            className="tactile-btn min-h-[44px] px-4 rounded-full bg-[#DCFCE7] text-xs sm:text-sm font-semibold text-[#18181B] disabled:opacity-60"
                          >
                            {isUpdating ? "Menyimpan..." : "Tandai Selesai"}
                          </button>
                        )}

                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`status-${booking.id}`}
                            className="text-xs font-semibold text-[#52525B]"
                          >
                            Status:
                          </label>
                          <select
                            id={`status-${booking.id}`}
                            disabled={isUpdating}
                            value={booking.status}
                            onChange={(e) =>
                              void handleStatusChange(
                                booking.id,
                                booking.booking_code,
                                e.target.value as BookingStatus
                              )
                            }
                            className="min-h-[44px] px-3 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-xs sm:text-sm font-semibold text-[#18181B]"
                          >
                            {BOOKING_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {STATUS_LABELS[statusOption]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <a
                        href={reminderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tactile-chip inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-white text-xs sm:text-sm font-semibold text-[#18181B] hover:bg-[#F6EBC8]"
                      >
                        Kirim Pengingat WA
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
