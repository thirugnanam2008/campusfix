import type { Metadata } from "next";
import { LostFoundForm } from "@/components/features/LostFoundForm";

export const metadata: Metadata = { title: "Post lost or found item" };
export default function NewLostFoundPage() {
  return (
    <div className="container-x pb-16 pt-28">
      <h1 className="mb-6 text-center text-4xl font-bold text-white">Post an item</h1>
      <LostFoundForm />
    </div>
  );
}
