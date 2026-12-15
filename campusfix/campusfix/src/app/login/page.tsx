import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/features/AuthForm";

export const metadata: Metadata = { title: "Log in" };
export default function LoginPage() {
  return (
    <div className="container-x pb-16 pt-32">
      <Suspense><AuthForm mode="login" /></Suspense>
    </div>
  );
}
