import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/features/AuthForm";

export const metadata: Metadata = { title: "Sign up" };
export default function RegisterPage() {
  return (
    <div className="container-x pb-16 pt-32">
      <Suspense><AuthForm mode="register" /></Suspense>
    </div>
  );
}
