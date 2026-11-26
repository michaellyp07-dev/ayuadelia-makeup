"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  BookingRecord,
  FALLBACK_SERVICES,
  formatRupiah,
  LocationType,
  PORTFOLIO_PHOTOS,
  PortfolioPhoto,
  ServiceCategory,
  ServiceItem,
  TIME_SLOTS,
} from "@/lib/data";
import { hasTimeOverlap } from "@/lib/booking";

interface OccupiedSlot {
  event_time: string;
  duration_minutes: number;
  service_name: string;
  status: "pending" | "confirmed";
}

interface BookingSuccessState {
  booking: BookingRecord;
  whatsappUrl: string;
}

const CATEGORIES: Array<"Semua" | ServiceCategory> = [
  "Semua",
  "Wedding",
  "Engagement",
  "Party",
  "Graduation",
];

const LOCATION_FILTERS: Array<{ value: "all" | LocationType; label: string }> = [
  { value: "all", label: "Semua Lokasi" },
  { value: "studio", label: "Studio" },
  { value: "home_service", label: "Home Service" },
];

const BOOKING_STEPS = [
  {
    number: "01",
    title: "Pilih Paket & Cek Tanggal",
    body: "Tentukan kategori acara (Wedding, Engagement, Party, atau Graduation) lalu cek slot jam yang masih kosong.",
  },
  {
    number: "02",
    title: "Isi Detail Jadwal",
    body: "Masukkan nama, nomor WhatsApp aktif, jam mulai, dan pilihan Studio atau Home Service beserta alamat singkat.",
  },
  {
    number: "03",
    title: "Sistem Kunci Slot & Buat Kode",
    body: "Server memeriksa bentrok jadwal secara otomatis. Jika kosong, kode booking unik (AA-YYYYMMDD-XX) langsung terbit.",
  },
  {
    number: "04",
    title: "Kirim Konfirmasi ke WhatsApp",
    body: "Tekan satu tombol untuk membuka WhatsApp admin dengan rincian pesanan terisi rapi dan lanjut konfirmasi DP.",
  },
];

export function LandingInteractive() {
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [servicesLoading, setServicesLoading] = useState<boolean>(true);
  const [servicesError, setServicesError] = useState<string | null>(null);

  const [locationFilter, setLocationFilter] = useState<"all" | LocationType>("all");
  const [galleryCategory, setGalleryCategory] = useState<"Semua" | ServiceCategory>("Semua");
  const [activePhoto, setActivePhoto] = useState<PortfolioPhoto | null>(null);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    FALLBACK_SERVICES[0].id
  );
  const [eventDate, setEventDate] = useState<string>("");
  const [eventTime, setEventTime] = useState<string>("09:30");
  const [locationType, setLocationType] = useState<LocationType>("studio");
  const [clientName, setClientName] = useState<string>("");
  const [clientWhatsapp, setClientWhatsapp] = useState<string>("");
  const [addressOrNotes, setAddressOrNotes] = useState<string>("");

  const [occupiedSlots, setOccupiedSlots] = useState<OccupiedSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState<boolean>(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slotRefreshNonce, setSlotRefreshNonce] = useState<number>(0);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<BookingSuccessState | null>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const bookingSectionRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);

  const selectedService =
    services.find((s) => s.id === selectedServiceId) ?? services[0];

  useEffect(() => {
    let cancelled = false;
    fetch("/api/services", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Gagal memuat paket layanan.");
        }
        return (await response.json()) as { services: ServiceItem[] };
      })
      .then((data) => {
        if (cancelled) return;
        if (data.services && data.services.length > 0) {
          setServices(data.services);
          setSelectedServiceId((prev) =>
            data.services.some((item) => item.id === prev)
              ? prev
              : data.services[0].id
          );
          setServicesError(null);
        } else {
          setServicesError(
            "Tabel services di Supabase belum memiliki layanan aktif."
          );
        }
        setServicesLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setServicesError(
          "Tidak dapat memuat data paket dari Supabase. Menampilkan contoh layanan sementara."
        );
        setServicesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDateChange = (nextDate: string) => {
    setEventDate(nextDate);
    setSlotsLoading(true);
    setSlotsError(null);
  };

  const handleReloadSlots = () => {
    setSlotsLoading(true);
    setSlotsError(null);
    setSlotRefreshNonce((n) => n + 1);
  };

  useEffect(() => {
    let cancelled = false;
    const url = eventDate
      ? `/api/bookings?date=${encodeURIComponent(eventDate)}`
      : "/api/bookings";

    fetch(url, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Gagal memuat jadwal.");
        }
        return (await response.json()) as {
          date: string;
          occupiedSlots: OccupiedSlot[];
        };
      })
      .then((data) => {
        if (cancelled) return;
        if (!eventDate && data.date) {
          setEventDate(data.date);
        }
        setOccupiedSlots(data.occupiedSlots);
        setSlotsError(null);
        setSlotsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSlotsError(
          "Tidak dapat mengecek jadwal saat ini. Coba muat ulang slot."
        );
        setOccupiedSlots([]);
        setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [eventDate, slotRefreshNonce]);

  useEffect(() => {
    if (!activePhoto) return;
    modalCloseRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePhoto(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePhoto]);

  const filteredServices = services.filter((service) => {
    if (locationFilter === "all") return true;
    return service.locations.includes(locationFilter);
  });

  const filteredPhotos =
    galleryCategory === "Semua"
      ? PORTFOLIO_PHOTOS
      : PORTFOLIO_PHOTOS.filter((photo) => photo.category === galleryCategory);

  const handleSelectPackage = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setBookingSuccess(null);
    setSubmitError(null);
    if (locationFilter !== "all") {
      setLocationType(locationFilter);
    }
    bookingSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  const isSlotBlocked = (slotTime: string): OccupiedSlot | undefined => {
    return occupiedSlots.find((occ) =>
      hasTimeOverlap(
        occ.event_time,
        occ.duration_minutes,
        slotTime,
        selectedService.duration_minutes
      )
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName,
          client_whatsapp: clientWhatsapp,
          service_id: selectedServiceId,
          event_date: eventDate,
          event_time: eventTime,
          location_type: locationType,
          address_or_notes: addressOrNotes,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        booking?: BookingRecord;
        whatsappUrl?: string;
      };

      if (!response.ok || !data.booking || !data.whatsappUrl) {
        setSubmitError(
          data.error ?? "Booking gagal diproses. Periksa kembali isian Anda."
        );
        return;
      }

      setBookingSuccess({
        booking: data.booking,
        whatsappUrl: data.whatsappUrl,
      });
      handleReloadSlots();
    } catch {
      setSubmitError(
        "Koneksi terganggu saat menyimpan booking. Silakan coba beberapa saat lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const flagshipService = filteredServices.find((s) => s.slug === "wedding");
  const otherServices = filteredServices.filter((s) => s.slug !== "wedding");

  return (
    <>
      <section
        id="paket"
        className="py-12 sm:py-16 lg:py-20 border-t-[1.5px] border-[#18181B] bg-[#F3ECE7]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-tight text-[#18181B]">
                Katalog Paket Layanan
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#52525B]">
                Empat kategori utama sesuai kebutuhan acara. Harga di bawah
                bersifat contoh untuk demo dan dapat disesuaikan saat konsultasi.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter lokasi layanan"
              className="flex flex-wrap gap-2"
            >
              {LOCATION_FILTERS.map((loc) => {
                const active = locationFilter === loc.value;
                return (
                  <button
                    key={loc.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLocationFilter(loc.value)}
                    className={`tactile-chip min-h-[44px] px-4 rounded-full text-sm font-semibold ${active
                      ? "bg-[#18181B] text-[#FAF7F5]"
                      : "bg-white text-[#18181B] hover:bg-[#F6EBC8]"
                      }`}
                  >
                    {loc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {flagshipService && (
              <article className="rounded-2xl bg-white tactile-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18181B]">
                      {flagshipService.name}
                    </h3>
                    <span className="px-3 py-1 rounded-md bg-[#F5E6EA] border border-[#18181B] text-xs font-semibold text-[#18181B]">
                      Estimasi {flagshipService.duration_minutes} menit
                    </span>
                  </div>
                  <p className="mt-3 text-sm sm:text-base text-[#52525B] leading-relaxed">
                    {flagshipService.description}
                  </p>
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#18181B]">
                    {flagshipService.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#18181B] shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-[#18181B]/15 lg:pl-7 flex flex-col justify-between h-full">
                  <div>
                    <p className="text-xs font-semibold text-[#52525B]">
                      Kisaran harga mulai (contoh)
                    </p>
                    <p className="mt-1 font-serif text-3xl font-bold text-[#18181B]">
                      {formatRupiah(flagshipService.price_start)}
                    </p>
                    <p className="mt-1.5 text-xs text-[#52525B]">
                      Tersedia untuk Studio &amp; Home Service area Palangka Raya.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(flagshipService.id)}
                    className="tactile-btn mt-5 w-full sm:w-auto min-h-[46px] px-6 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold"
                  >
                    Pilih Paket Wedding
                  </button>
                </div>
              </article>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {otherServices.map((service) => (
                <article
                  key={service.id}
                  className="rounded-2xl bg-[#FAF7F5] tactile-card-flat p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl font-semibold text-[#18181B]">
                        {service.name}
                      </h3>
                      <span className="text-xs font-semibold text-[#52525B]">
                        {service.duration_minutes} menit
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-xl font-bold text-[#18181B]">
                      Mulai {formatRupiah(service.price_start)}
                      <span className="ml-1.5 font-sans text-xs font-normal text-[#52525B]">
                        (contoh)
                      </span>
                    </p>
                    <p className="mt-3 text-sm text-[#52525B] leading-relaxed">
                      {service.description}
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-[#18181B]">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#18181B] shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(service.id)}
                    className="tactile-btn mt-6 w-full min-h-[44px] px-4 rounded-full bg-white text-[#18181B] text-sm font-semibold hover:bg-[#F6EBC8]"
                  >
                    Pilih Paket {service.name}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="galeri" className="py-12 sm:py-16 lg:py-20 bg-[#FAF7F5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-tight text-[#18181B]">
                Galeri Portofolio
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#52525B]">
                Saring look berdasarkan kategori acara. Seluruh foto merupakan
                hasil riasan asli dari Instagram @makeup_by_ayuadelia dengan
                izin pemilik.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter kategori galeri"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const active = galleryCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGalleryCategory(category)}
                    className={`tactile-chip min-h-[44px] px-4 rounded-full text-sm font-semibold ${active
                      ? "bg-[#D8A7B1] text-[#18181B]"
                      : "bg-white text-[#18181B] hover:bg-[#F5E6EA]"
                      }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredPhotos.length === 0 ? (
            <div className="mt-8 rounded-2xl bg-white tactile-card-flat p-8 text-center">
              <p className="font-serif text-lg font-semibold text-[#18181B]">
                Belum ada foto untuk kategori {galleryCategory}.
              </p>
              <p className="mt-1 text-sm text-[#52525B]">
                Reset filter untuk melihat seluruh contoh portofolio.
              </p>
              <button
                type="button"
                onClick={() => setGalleryCategory("Semua")}
                className="tactile-btn mt-4 min-h-[44px] px-5 rounded-full bg-[#E5C76B] text-sm font-semibold text-[#18181B]"
              >
                Tampilkan Semua Foto
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPhotos.map((photo) => (
                <article
                  key={photo.id}
                  className="rounded-xl bg-white tactile-card-flat overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActivePhoto(photo)}
                    aria-label={`Perbesar pratinjau ${photo.title} (${photo.category})`}
                    className="group text-left block w-full focus-visible:outline-offset-[-3px]"
                  >
                    <div className="p-3 pb-0">
                      <div className="overflow-hidden rounded-lg border border-[#18181B]/20">
                        <img
                          src={photo.image_url}
                          alt={`${photo.title}, kategori ${photo.category}`}
                          width={800}
                          height={1000}
                          loading="lazy"
                          className="w-full aspect-[4/5] object-cover object-top transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-[#18181B] group-hover:underline decoration-[#D4AF37] underline-offset-4">
                          {photo.title}
                        </h3>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F3ECE7] border border-[#18181B]/30 text-[#18181B]">
                          {photo.category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#52525B]">
                        {photo.style_note}
                      </p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        id="cara-booking"
        className="py-12 sm:py-16 border-y-[1.5px] border-[#18181B] bg-white"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-tight text-[#18181B]">
              Alur Pemesanan Tanpa Chat Berulang
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#52525B]">
              Empat tahap ringkas dari cek jadwal hingga konfirmasi DP dengan
              admin.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BOOKING_STEPS.map((step) => (
              <li
                key={step.number}
                className="pt-4 border-t-[1.5px] border-[#18181B] flex flex-col"
              >
                <span className="font-serif italic text-2xl font-bold text-[#18181B]">
                  {step.number}
                </span>
                <h3 className="mt-2 font-semibold text-base text-[#18181B]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="booking"
        ref={bookingSectionRef}
        className="py-12 sm:py-16 lg:py-20 bg-[#FAF7F5]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-tight text-[#18181B]">
              Cek Slot &amp; Form Booking
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#52525B]">
              Sistem memeriksa ketersediaan jadwal langsung ke database Supabase
              dan menolak otomatis jika jam bentrok dengan status Pending atau
              Confirmed.
            </p>
            {servicesError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#F5E6EA] border border-[#18181B] px-3.5 py-2 text-xs font-medium text-[#18181B]"
              >
                {servicesError}
              </p>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <aside
              aria-label="Ketersediaan slot jadwal"
              className="lg:col-span-5 rounded-2xl bg-[#F3ECE7] tactile-card-flat p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-[#18181B]">
                  Status Slot Tanggal
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-[#18181B] text-[#18181B]">
                  {eventDate}
                </span>
              </div>

              <p className="mt-1.5 text-xs sm:text-sm text-[#52525B]">
                Paket dipilih:{" "}
                <strong className="text-[#18181B]">
                  {selectedService.name} ({selectedService.duration_minutes}{" "}
                  menit)
                </strong>
              </p>

              {slotsLoading ? (
                <div
                  role="status"
                  className="mt-5 rounded-xl bg-white border border-[#18181B]/20 p-5 text-sm text-[#52525B]"
                >
                  Memeriksa ketersediaan jam untuk tanggal {eventDate}...
                </div>
              ) : slotsError ? (
                <div
                  role="alert"
                  className="mt-5 rounded-xl bg-[#F5E6EA] border-[1.5px] border-[#18181B] p-4"
                >
                  <p className="text-sm font-medium text-[#18181B]">
                    {slotsError}
                  </p>
                  <button
                    type="button"
                    onClick={handleReloadSlots}
                    className="tactile-btn mt-3 min-h-[44px] px-4 rounded-full bg-white text-xs font-semibold text-[#18181B]"
                  >
                    Coba Muat Ulang Slot
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const blocked = isSlotBlocked(slot);
                      const isSelected = eventTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setEventTime(slot)}
                          className={`min-h-[48px] px-3 py-2 rounded-xl text-left ${blocked
                            ? "border-[1.5px] border-[#18181B]/35 bg-[#E7DFD9] text-[#52525B]"
                            : isSelected
                              ? "tactile-chip bg-[#E5C76B] text-[#18181B] font-semibold"
                              : "tactile-chip bg-white text-[#18181B] hover:bg-[#F6EBC8]"
                            }`}
                        >
                          <span className="block text-sm font-semibold">
                            {slot} WIB
                          </span>
                          <span className="block text-[11px]">
                            {blocked
                              ? `Terisi (${blocked.service_name})`
                              : "Tersedia"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {occupiedSlots.length === 0 ? (
                    <p className="mt-4 text-xs text-[#52525B]">
                      Semua slot jam pada tanggal ini masih kosong. Pilih jam di
                      atas untuk langsung mengisi formulir.
                    </p>
                  ) : (
                    <p className="mt-4 text-xs text-[#52525B]">
                      Tip: Anda tetap bisa mencoba klik jam berlabel{" "}
                      <strong>Terisi</strong> dan submit form untuk menguji
                      validasi anti double-booking di server.
                    </p>
                  )}
                </>
              )}
            </aside>

            <div className="lg:col-span-7 rounded-2xl bg-white tactile-card p-5 sm:p-8">
              {bookingSuccess ? (
                <div role="status" className="space-y-5">
                  <div className="inline-block px-3 py-1 rounded-md bg-[#F6EBC8] border border-[#18181B] text-xs font-semibold text-[#18181B]">
                    BOOKING TERSIMPAN · STATUS PENDING
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#18181B]">
                      Jadwal Anda berhasil dicatat.
                    </h3>
                    <p className="mt-1.5 text-sm text-[#52525B]">
                      Langkah terakhir: kirim rincian di bawah ke WhatsApp admin
                      agar jadwal segera dikonfirmasi.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FAF7F5] border-[1.5px] border-[#18181B] p-4 space-y-2.5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#18181B]/15">
                      <span className="text-[#52525B]">Kode Booking</span>
                      <div className="flex items-center gap-2">
                        <strong className="font-mono text-base text-[#18181B]">
                          {bookingSuccess.booking.booking_code}
                        </strong>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyCode(
                              bookingSuccess.booking.booking_code
                            )
                          }
                          className="tactile-chip min-h-[36px] px-3 rounded-md bg-white text-xs font-semibold text-[#18181B] hover:bg-[#F3ECE7]"
                        >
                          {copiedCode ? "Tersalin" : "Salin"}
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#52525B]">Nama Klien</span>
                      <span className="font-semibold text-[#18181B] text-right">
                        {bookingSuccess.booking.client_name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#52525B]">Paket</span>
                      <span className="font-semibold text-[#18181B] text-right">
                        {bookingSuccess.booking.service_name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#52525B]">Jadwal</span>
                      <span className="font-semibold text-[#18181B] text-right">
                        {bookingSuccess.booking.event_date},{" "}
                        {bookingSuccess.booking.event_time} WIB
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#52525B]">Lokasi</span>
                      <span className="font-semibold text-[#18181B] text-right">
                        {bookingSuccess.booking.location_type === "home_service"
                          ? "Home Service"
                          : "Studio"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={bookingSuccess.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-btn inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold text-center"
                    >
                      Kirim Konfirmasi ke WhatsApp Admin
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingSuccess(null);
                        setClientName("");
                        setClientWhatsapp("");
                        setAddressOrNotes("");
                      }}
                      className="tactile-btn min-h-[48px] px-5 rounded-full bg-white text-[#18181B] text-sm font-semibold hover:bg-[#F3ECE7]"
                    >
                      Buat Booking Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="client-name"
                        className="block text-sm font-semibold text-[#18181B] mb-1.5"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        ref={nameInputRef}
                        id="client-name"
                        name="client_name"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Nama lengkap Anda"
                        className="w-full min-h-[46px] px-3.5 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B] placeholder:text-[#71717A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="client-whatsapp"
                        className="block text-sm font-semibold text-[#18181B] mb-1.5"
                      >
                        Nomor WhatsApp
                      </label>
                      <input
                        id="client-whatsapp"
                        name="client_whatsapp"
                        type="tel"
                        required
                        value={clientWhatsapp}
                        onChange={(e) => setClientWhatsapp(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="w-full min-h-[46px] px-3.5 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B] placeholder:text-[#71717A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label
                        htmlFor="service-select"
                        className="block text-sm font-semibold text-[#18181B] mb-1.5"
                      >
                        Paket Layanan
                      </label>
                      <select
                        id="service-select"
                        name="service_id"
                        disabled={servicesLoading}
                        value={selectedServiceId}
                        onChange={(e) => setSelectedServiceId(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B]"
                      >
                        {services.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name} ({service.duration_minutes} mnt)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-1">
                      <label
                        htmlFor="event-date"
                        className="block text-sm font-semibold text-[#18181B] mb-1.5"
                      >
                        Tanggal Acara
                      </label>
                      <input
                        id="event-date"
                        name="event_date"
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B]"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label
                        htmlFor="event-time"
                        className="block text-sm font-semibold text-[#18181B] mb-1.5"
                      >
                        Jam Mulai (WIB)
                      </label>
                      <select
                        id="event-time"
                        name="event_time"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B]"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot} WIB
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <fieldset>
                    <legend className="text-sm font-semibold text-[#18181B] mb-2">
                      Lokasi Makeup
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`min-h-[48px] px-4 py-2.5 rounded-xl border-[1.5px] border-[#18181B] flex items-center gap-3 ${locationType === "studio"
                          ? "bg-[#F6EBC8] font-semibold"
                          : "bg-[#FAF7F5]"
                          }`}
                      >
                        <input
                          type="radio"
                          name="location_type"
                          value="studio"
                          checked={locationType === "studio"}
                          onChange={() => setLocationType("studio")}
                          className="accent-[#18181B] w-4 h-4"
                        />
                        <span className="text-sm text-[#18181B]">
                          Studio AyuAdelia
                        </span>
                      </label>

                      <label
                        className={`min-h-[48px] px-4 py-2.5 rounded-xl border-[1.5px] border-[#18181B] flex items-center gap-3 ${locationType === "home_service"
                          ? "bg-[#F6EBC8] font-semibold"
                          : "bg-[#FAF7F5]"
                          }`}
                      >
                        <input
                          type="radio"
                          name="location_type"
                          value="home_service"
                          checked={locationType === "home_service"}
                          onChange={() => setLocationType("home_service")}
                          className="accent-[#18181B] w-4 h-4"
                        />
                        <span className="text-sm text-[#18181B]">
                          Home Service (Palangka Raya)
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="address-notes"
                      className="block text-sm font-semibold text-[#18181B] mb-1.5"
                    >
                      {locationType === "home_service"
                        ? "Alamat Lengkap & Catatan Look (wajib untuk Home Service)"
                        : "Catatan Tambahan (opsional)"}
                    </label>
                    <textarea
                      id="address-notes"
                      name="address_or_notes"
                      rows={3}
                      value={addressOrNotes}
                      onChange={(e) => setAddressOrNotes(e.target.value)}
                      placeholder={
                        locationType === "home_service"
                          ? "Tulis nama jalan/komplek di Palangka Raya dan preferensi look..."
                          : "Contoh: request soft glam, jenis kulit, atau jam selesai acara..."
                      }
                      className="w-full p-3.5 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B] placeholder:text-[#71717A]"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#F5E6EA] border-[1.5px] border-[#18181B] px-4 py-3 text-sm font-medium text-[#18181B]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#52525B]">
                      Estimasi mulai{" "}
                      <strong className="text-[#18181B]">
                        {formatRupiah(selectedService.price_start)}
                      </strong>{" "}
                      (contoh) · Durasi {selectedService.duration_minutes} menit
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="tactile-btn min-h-[48px] px-7 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold disabled:opacity-60"
                    >
                      {submitting
                        ? "Memeriksa Slot..."
                        : "Kirim Booking & Cek Slot"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 bg-[#18181B]/75 p-4 flex items-center justify-center"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#FAF7F5] tactile-card p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3
                  id="lightbox-title"
                  className="font-serif text-xl font-semibold text-[#18181B]"
                >
                  {activePhoto.title}
                </h3>
                <p className="text-xs font-semibold text-[#52525B]">
                  Kategori {activePhoto.category}
                </p>
              </div>
              <button
                ref={modalCloseRef}
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Tutup pratinjau foto"
                className="tactile-chip min-h-[44px] min-w-[44px] px-3 rounded-lg bg-white text-xs font-semibold text-[#18181B] hover:bg-[#F3ECE7]"
              >
                Tutup
              </button>
            </div>

            <img
              src={activePhoto.image_url}
              alt={`${activePhoto.title}, kategori ${activePhoto.category}`}
              width={800}
              height={1000}
              className="w-full aspect-[4/5] object-cover object-top rounded-lg border border-[#18181B]/25"
            />
            <p className="mt-3 text-sm text-[#52525B]">
              {activePhoto.style_note}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
