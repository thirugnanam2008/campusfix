import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x pt-40 text-center">
      <h1 className="text-6xl font-bold text-white">404</h1>
      <p className="mt-3 text-slate-400">That page doesn&apos;t exist.</p>
      <Link href="/" className="mt-6 inline-block text-accent">← Back home</Link>
    </div>
  );
}
