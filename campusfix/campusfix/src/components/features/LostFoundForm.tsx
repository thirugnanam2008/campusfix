"use client";
import { Resolver, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { lostFoundSchema } from "@/lib/validators";
import { LF_ITEM_CATEGORIES } from "@/lib/constants";
import { api } from "@/lib/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface Values {
  type: "LOST" | "FOUND"; title: string; description: string; itemCategory: string;
  location: string; dateOccurred: string; contactNote: string;
}

export function LostFoundForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(lostFoundSchema) as unknown as Resolver<Values>,
    defaultValues: { type: "LOST", title: "", description: "", itemCategory: "", location: "", dateOccurred: new Date().toISOString().slice(0, 10), contactNote: "" },
  });
  async function onSubmit(v: Values) {
    try {
      await api("/api/lost-found", { method: "POST", json: v });
      toast.success("Posted to Lost & Found");
      router.push("/lost-found");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  const E = ({ k }: { k: keyof Values }) => (errors[k] ? <p className="err" role="alert">{errors[k]?.message as string}</p> : null);
  return (
    <GlassCard className="mx-auto max-w-2xl p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <fieldset className="flex gap-6 sm:col-span-2">
          <legend className="label">I…</legend>
          <label className="flex items-center gap-2 text-sm"><input type="radio" value="LOST" className="accent-blue-500" {...register("type")} /> lost something</label>
          <label className="flex items-center gap-2 text-sm"><input type="radio" value="FOUND" className="accent-blue-500" {...register("type")} /> found something</label>
        </fieldset>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className="field" placeholder="e.g. Black wallet with ID card" {...register("title")} />
          <E k="title" />
        </div>
        <div>
          <label className="label" htmlFor="itemCategory">Item type</label>
          <select id="itemCategory" className="field" {...register("itemCategory")}>
            <option value="">Select…</option>
            {LF_ITEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <E k="itemCategory" />
        </div>
        <div>
          <label className="label" htmlFor="dateOccurred">Date</label>
          <input id="dateOccurred" type="date" className="field" {...register("dateOccurred")} />
          <E k="dateOccurred" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="location">Where?</label>
          <input id="location" className="field" placeholder="Library, 2nd floor" {...register("location")} />
          <E k="location" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Details</label>
          <textarea id="description" rows={3} className="field" placeholder="Colour, brand, markings…" {...register("description")} />
          <E k="description" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="contactNote">Contact note (optional)</label>
          <input id="contactNote" className="field" placeholder="e.g. Drop it at Admin Block reception" {...register("contactNote")} />
        </div>
        <div className="sm:col-span-2"><MagneticButton type="submit" disabled={isSubmitting}>{isSubmitting ? "Posting…" : "Post item"}</MagneticButton></div>
      </form>
    </GlassCard>
  );
}
