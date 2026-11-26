import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login | AyuAdelia MakeUp",
  description: "Halaman masuk khusus admin AyuAdelia MakeUp.",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
