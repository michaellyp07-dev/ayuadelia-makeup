"use client";

import { PointerEvent, useRef, useState } from "react";

interface PolaroidItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  credit: string;
  isHeroPrimary?: boolean;
}

const HERO_POLAROIDS: PolaroidItem[] = [
  {
    id: "engagement",
    src: "/images/engagement-1.webp.jpeg",
    alt: "Hasil riasan Engagement Warm Mauve oleh AyuAdelia MakeUp",
    caption: "Engagement · Mauve",
    credit: "@makeup_by_ayuadelia",
  },
  {
    id: "wedding",
    src: "/images/wedding-1.webp.jpeg",
    alt: "Hasil riasan Wedding Soft Classic Bridal oleh AyuAdelia MakeUp",
    caption: "Wedding · Soft Classic",
    credit: "@makeup_by_ayuadelia",
    isHeroPrimary: true,
  },
  {
    id: "graduation",
    src: "/images/graduation-1.webp.jpeg",
    alt: "Hasil riasan Graduation Fresh Natural oleh AyuAdelia MakeUp",
    caption: "Graduation · Natural",
    credit: "@makeup_by_ayuadelia",
  },
];

const SWIPE_THRESHOLD_PX = 45;
const DRAG_ACTIVATION_PX = 8;
const MAX_DRAG_OFFSET_PX = 130;

export function HeroSection() {
  const [frontIndex, setFrontIndex] = useState<number>(1);
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const startXRef = useRef<number | null>(null);
  const didDragRef = useRef<boolean>(false);
  const capturedPointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startXRef.current = event.clientX;
    didDragRef.current = false;
    capturedPointerIdRef.current = null;
    setIsDragging(true);
    setDragOffsetX(0);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const deltaX = event.clientX - startXRef.current;

    if (!didDragRef.current && Math.abs(deltaX) > DRAG_ACTIVATION_PX) {
      didDragRef.current = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
        capturedPointerIdRef.current = event.pointerId;
      } catch {
        // Ignore if pointer capture is unavailable on the current browser.
      }
    }

    if (didDragRef.current) {
      const clamped = Math.max(
        -MAX_DRAG_OFFSET_PX,
        Math.min(MAX_DRAG_OFFSET_PX, deltaX)
      );
      setDragOffsetX(clamped);
    }
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;

    if (capturedPointerIdRef.current !== null) {
      try {
        event.currentTarget.releasePointerCapture(capturedPointerIdRef.current);
      } catch {
        // Ignore if capture was already released.
      }
      capturedPointerIdRef.current = null;
    }

    if (didDragRef.current) {
      if (dragOffsetX <= -SWIPE_THRESHOLD_PX) {
        setFrontIndex((prev) => (prev + 1) % HERO_POLAROIDS.length);
      } else if (dragOffsetX >= SWIPE_THRESHOLD_PX) {
        setFrontIndex(
          (prev) => (prev + HERO_POLAROIDS.length - 1) % HERO_POLAROIDS.length
        );
      }
    }

    startXRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  const handleCardClick = (index: number) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setFrontIndex(index);
  };

  const getSlotPositionClass = (index: number): string => {
    if (index === frontIndex) {
      return "left-1/2 -translate-x-1/2 top-2 sm:top-3 z-30 rotate-0 scale-100 tactile-card cursor-grab active:cursor-grabbing";
    }
    const leftIndex = (frontIndex + 2) % HERO_POLAROIDS.length;
    if (index === leftIndex) {
      return "left-0 sm:left-1 top-8 sm:top-10 z-10 -rotate-6 scale-[0.84] sm:scale-[0.86] tactile-card-flat hover:-translate-y-1";
    }
    return "right-0 sm:right-1 top-10 sm:top-12 z-20 rotate-6 scale-[0.84] sm:scale-[0.86] tactile-card-flat hover:-translate-y-1";
  };

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#52525B] tracking-wide mb-4">
              Palangka Raya · Paket mulai Rp350.000{" "}
              <span className="font-normal">(harga contoh)</span>
            </p>

            <h1 className="font-serif font-semibold text-[#18181B] leading-[1.08] tracking-tight text-[clamp(2.25rem,5vw,3.75rem)]">
              Riasan{" "}
              <span className="italic font-medium bg-[#F6EBC8] px-2 -mx-0.5 rounded-md box-decoration-clone">
                personal
              </span>{" "}
              dan tahan lama untuk hari penting Anda.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#52525B] max-w-xl leading-relaxed">
              Layanan makeup oleh AyuAdelia MakeUp untuk Wedding, Engagement,
              Party, dan Graduation di Palangka Raya. Cek jadwal tersedia dan
              kirim detail booking langsung ke WhatsApp tanpa chat dari nol.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#booking"
                className="tactile-btn inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#E5C76B] text-[#18181B] text-sm sm:text-base font-semibold"
              >
                Booking Jadwal
              </a>
              <a
                href="#galeri"
                className="tactile-btn inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-white text-[#18181B] text-sm sm:text-base font-semibold hover:bg-[#F3ECE7]"
              >
                Lihat Galeri
              </a>
            </div>

            <dl className="mt-9 pt-6 border-t border-[#18181B]/20 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <dt className="text-xs font-semibold text-[#52525B]">
                  Area Layanan
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#18181B]">
                  Palangka Raya &amp; Sekitar
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#52525B]">
                  Pilihan Lokasi
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#18181B]">
                  Studio &amp; Home Service
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#52525B]">
                  Konfirmasi Cepat
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#18181B]">
                  Cek Slot + Link WhatsApp
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              className="relative mx-auto w-full max-w-[330px] sm:max-w-[420px] h-[350px] sm:h-[420px] md:h-[440px] touch-pan-y select-none"
            >
              {HERO_POLAROIDS.map((item, index) => {
                const isFront = index === frontIndex;
                const isActiveFrontDrag =
                  isFront && isDragging && dragOffsetX !== 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isFront}
                    aria-label={
                      isFront
                        ? `${item.caption}, sedang tampil di depan`
                        : `Tampilkan ${item.caption} di posisi paling depan`
                    }
                    onClick={() => handleCardClick(index)}
                    style={
                      isActiveFrontDrag
                        ? {
                            transform: `translateX(calc(-50% + ${dragOffsetX}px)) rotate(${(dragOffsetX * 0.04).toFixed(2)}deg)`,
                          }
                        : undefined
                    }
                    className={`absolute w-[210px] sm:w-[252px] md:w-[264px] bg-white p-2.5 sm:p-3 pb-7 sm:pb-8 rounded-md text-left ${
                      isActiveFrontDrag
                        ? "transition-none"
                        : "transition-all duration-300 ease-out motion-reduce:transition-none"
                    } ${getSlotPositionClass(index)}`}
                  >
                    <div className="overflow-hidden rounded-xs border border-[#18181B]/20">
                      <img
                        src={item.src}
                        alt={item.alt}
                        width={800}
                        height={1000}
                        draggable={false}
                        fetchPriority={item.isHeroPrimary ? "high" : undefined}
                        className="w-full aspect-[4/5] object-cover object-top pointer-events-none"
                      />
                    </div>
                    <span className="mt-2.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#18181B] px-0.5">
                      <span className="font-serif italic font-semibold truncate">
                        {item.caption}
                      </span>
                      <span className="text-[#52525B] shrink-0 hidden sm:inline">
                        {item.credit}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-center text-xs text-[#52525B]">
              Ketuk atau geser foto Polaroid untuk melihat tampilan lainnya.
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 rounded-2xl bg-[#F6EBC8] tactile-card px-5 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#18181B] tracking-wide">
              INFO MUSIM ACARA · PALANGKA RAYA
            </p>
            <p className="mt-1 font-serif text-lg sm:text-xl font-semibold text-[#18181B]">
              Slot pagi untuk musim Wisuda &amp; akhir pekan Wedding cepat terisi.
            </p>
            <p className="mt-0.5 text-sm text-[#18181B]/80">
              Pilih tanggal acara di bawah untuk melihat jam yang masih kosong
              secara langsung.
            </p>
          </div>
          <a
            href="#booking"
            className="tactile-btn shrink-0 inline-flex items-center justify-center min-h-[46px] px-5 rounded-full bg-white text-[#18181B] text-sm font-semibold hover:bg-[#FAF7F5]"
          >
            Cek Slot Tersedia
          </a>
        </div>
      </div>
    </section>
  );
}
