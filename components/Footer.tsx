export function Footer() {
  return (
    <footer className="border-t-[1.5px] border-[#18181B] bg-[#18181B] text-[#FAF7F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-serif text-xl font-semibold tracking-tight">
            AyuAdelia MakeUp
          </p>
          <p className="mt-1 text-sm text-[#D4D4D8]">
            Palangka Raya · Instagram{" "}
            <a
              href="https://www.instagram.com/makeup_by_ayuadelia/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#E5C76B] underline-offset-4 hover:text-[#E5C76B]"
            >
              @makeup_by_ayuadelia
            </a>
          </p>
          <p className="mt-2 text-xs text-[#A1A1AA]">
            Demo portofolio dengan izin pemilik. Harga paket dan jadwal bersifat
            contoh.
          </p>
        </div>

        <nav aria-label="Navigasi footer" className="flex flex-wrap gap-5 text-sm">
          <a href="#paket" className="hover:text-[#E5C76B] py-2">
            Paket
          </a>
          <a href="#galeri" className="hover:text-[#E5C76B] py-2">
            Galeri
          </a>
          <a href="#cara-booking" className="hover:text-[#E5C76B] py-2">
            Cara Booking
          </a>
          <a href="#booking" className="hover:text-[#E5C76B] py-2">
            Booking Jadwal
          </a>
        </nav>
      </div>
    </footer>
  );
}
