"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Email dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          "Email atau kata sandi tidak sesuai. Periksa kembali akun admin Supabase Anda."
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage(
        "Tidak dapat terhubung ke layanan autentikasi. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#18181B] flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="max-w-md w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center min-h-[44px] text-sm font-semibold text-[#18181B] hover:underline underline-offset-4 decoration-[#D4AF37] decoration-2"
        >
          Kembali ke Halaman Depan
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto my-8">
        <div className="rounded-2xl bg-white tactile-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E5C76B] border-[1.5px] border-[#18181B] font-serif font-bold text-lg text-[#18181B]"
            >
              AA
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] text-[#52525B]">
                ADMIN PORTAL
              </p>
              <h1 className="font-serif text-2xl font-semibold text-[#18181B] leading-tight">
                Masuk Dashboard MUA
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-[#52525B] leading-relaxed">
            Gunakan akun admin Supabase untuk mengelola pesanan masuk, konfirmasi
            DP, dan mengirim pengingat jadwal ke klien.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-[#18181B] mb-1.5"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full min-h-[46px] px-3.5 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B] placeholder:text-[#71717A]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#18181B] mb-1.5"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full min-h-[46px] px-3.5 rounded-lg border-[1.5px] border-[#18181B] bg-[#FAF7F5] text-sm text-[#18181B] placeholder:text-[#71717A]"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-[#F5E6EA] border-[1.5px] border-[#18181B] px-4 py-3 text-sm font-medium text-[#18181B]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="tactile-btn w-full min-h-[48px] px-6 rounded-full bg-[#E5C76B] text-[#18181B] text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? "Memeriksa Akun..." : "Masuk ke Dashboard"}
            </button>
          </form>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-[#52525B]">
        AyuAdelia MakeUp · Palangka Raya (Demo Portofolio)
      </footer>
    </div>
  );
}
