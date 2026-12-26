import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export default async function DailyTrackingPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const selectedDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : today;

  const { data: row } = await supabase
    .from("daily_tracking")
    .select("*")
    .eq("tracking_date", selectedDate)
    .maybeSingle();

  const totalKpi1 =
    Number(row?.kode_seliter ?? 0) +
    Number(row?.kode_kaleng ?? 0) +
    Number(row?.kode_signature ?? 0) +
    Number(row?.kode_nugas ?? 0) +
    Number(row?.kode_gajian ?? 0) +
    Number(row?.kode_hampers ?? 0) +
    Number(row?.kode_member ?? 0) +
    Number(row?.kode_repost ?? 0);

  const totalKpi2 = Number(row?.kode_pagi ?? 0);

  async function saveTracking(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const date = String(formData.get("date") || today);
    const post_terbit = Math.max(0, Number(formData.get("post_terbit") || 0));
    const views_reel = Math.max(0, Number(formData.get("views_reel") || 0));
    const klik_link = Math.max(0, Number(formData.get("klik_link") || 0));
    const ulasan_google = Math.max(0, Number(formData.get("ulasan_google") || 0));
    const ulasan_dibalas = Math.max(0, Number(formData.get("ulasan_dibalas") || 0));
    const catatan = String(formData.get("catatan") || "").trim() || null;

    const { data: existing } = await supabase
      .from("daily_tracking")
      .select("id")
      .eq("tracking_date", date)
      .maybeSingle();

    const payload = {
      post_terbit,
      views_reel,
      klik_link,
      ulasan_google,
      ulasan_dibalas,
      catatan,
      updated_at: new Date().toISOString(),
    };

    const { error } = existing?.id
      ? await supabase.from("daily_tracking").update(payload).eq("id", existing.id)
      : await supabase.from("daily_tracking").insert({
          tracking_date: date,
          ...payload,
        });

    if (error) {
      redirect(
        `/tracking?date=${encodeURIComponent(date)}&error=${encodeURIComponent(error.message)}`
      );
    }

    revalidatePath("/tracking");
    revalidatePath("/tally");
    revalidatePath("/");
    redirect(`/tracking?date=${encodeURIComponent(date)}&saved=1`);
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Lini Kopi · Digital Marketing
          </p>
          <h1 className="text-2xl font-semibold text-[#5b3a29]">
            Input Harian KPI
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/tally?date=${selectedDate}`}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            ← Tally Kasir
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <form
        method="GET"
        action="/tracking"
        className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
      >
        <div className="flex items-center gap-2">
          <label htmlFor="date" className="text-sm font-medium text-stone-700">
            Tanggal:
          </label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={selectedDate}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm focus:border-[#5b3a29] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#5b3a29] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#4a2f21]"
        >
          Tampilkan
        </button>
      </form>

      {params.saved === "1" && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          Data Input Harian tanggal <strong>{selectedDate}</strong> berhasil disimpan!
        </div>
      )}

      {params.error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <strong>Gagal menyimpan:</strong> {params.error}
        </div>
      )}

      <div className="mb-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
            Otomatis dari Tally Kasir ({selectedDate})
          </p>
          <Link
            href={`/tally?date=${selectedDate}`}
            className="text-xs font-medium text-[#5b3a29] hover:underline"
          >
            Ubah Tally →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-stone-200 bg-white p-3">
            <p className="text-xs text-stone-500">Total Kode Konten (KPI 1)</p>
            <p className="mt-1 text-2xl font-bold text-[#5b3a29]">{totalKpi1}</p>
          </div>
          <div className="rounded-lg border border-stone-200 bg-white p-3">
            <p className="text-xs text-stone-500">Kode PAGI 07–10 (KPI 2)</p>
            <p className="mt-1 text-2xl font-bold text-[#5b3a29]">{totalKpi2}</p>
          </div>
        </div>
      </div>

      <form
        action={saveTracking}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-6"
      >
        <input type="hidden" name="date" value={selectedDate} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Post Terbit (KPI 5)
            </label>
            <input
              name="post_terbit"
              type="number"
              min="0"
              defaultValue={Number(row?.post_terbit ?? 0)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Views IG Reel (KPI 6)
            </label>
            <input
              name="views_reel"
              type="number"
              min="0"
              defaultValue={Number(row?.views_reel ?? 0)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Klik Link Order (KPI 4)
            </label>
            <input
              name="klik_link"
              type="number"
              min="0"
              defaultValue={Number(row?.klik_link ?? 0)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Ulasan Google Baru (KPI 7)
            </label>
            <input
              name="ulasan_google"
              type="number"
              min="0"
              defaultValue={Number(row?.ulasan_google ?? 0)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Ulasan Dibalas ≤24 Jam
            </label>
            <input
              name="ulasan_dibalas"
              type="number"
              min="0"
              defaultValue={Number(row?.ulasan_dibalas ?? 0)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Catatan
          </label>
          <textarea
            name="catatan"
            rows={3}
            defaultValue={row?.catatan ?? ""}
            placeholder="Catatan harian (misal kendala promo, insight konten, dll.)"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-[#5b3a29] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4a2f21]"
        >
          Simpan Input Harian
        </button>
      </form>
    </main>
  );
}
