import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const CODES = [
  { key: "kode_pagi", label: "PAGI", desc: "Lini Pagi 07.00–10.00 (KPI 2)", kpi: "KPI 2" },
  { key: "kode_seliter", label: "SELITER", desc: "Seliter Lini · 11.11 · Tahun Baru", kpi: "KPI 1" },
  { key: "kode_kaleng", label: "KALENG", desc: "Which Lini are you? · 12.12", kpi: "KPI 1" },
  { key: "kode_signature", label: "SIGNATURE", desc: "Signature Dessert Latte + Mocktail", kpi: "KPI 1" },
  { key: "kode_nugas", label: "NUGAS", desc: "Spot Nugas / WFA (KTM 13–16)", kpi: "KPI 1" },
  { key: "kode_gajian", label: "GAJIAN", desc: "Kartu Langganan / Payday", kpi: "KPI 1" },
  { key: "kode_hampers", label: "HAMPERS", desc: "Hampers Nataru (PO kasir)", kpi: "KPI 1" },
  { key: "kode_member", label: "MEMBER", desc: "Penukaran / Promo Member", kpi: "KPI 1" },
  { key: "kode_repost", label: "REPOST", desc: "Repost Story = Diskon", kpi: "KPI 1" },
] as const;

export default async function TallyPage({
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

  const current: Record<string, number> = {};
  for (const c of CODES) {
    current[c.key] = Number(row?.[c.key] ?? 0);
  }

  const totalKpi1 =
    current.kode_seliter +
    current.kode_kaleng +
    current.kode_signature +
    current.kode_nugas +
    current.kode_gajian +
    current.kode_hampers +
    current.kode_member +
    current.kode_repost;
  const totalKpi2 = current.kode_pagi;

  async function saveTally(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const date = String(formData.get("date") || today);

    const payload: Record<string, string | number> = {
      updated_at: new Date().toISOString(),
    };

    for (const c of CODES) {
      payload[c.key] = Math.max(0, Number(formData.get(c.key) || 0));
    }

    const { data: existing } = await supabase
      .from("daily_tracking")
      .select("*")
      .eq("tracking_date", date)
      .maybeSingle();

    const { error } = existing?.id
      ? await supabase.from("daily_tracking").update(payload).eq("id", existing.id)
      : await supabase.from("daily_tracking").insert({
          tracking_date: date,
          ...payload,
        });

    if (error) {
      redirect(
        `/tally?date=${encodeURIComponent(date)}&error=${encodeURIComponent(error.message)}`
      );
    }

    revalidatePath("/tally");
    revalidatePath("/tracking");
    revalidatePath("/");
    redirect(`/tally?date=${encodeURIComponent(date)}&saved=1`);
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Lini Kopi · Kasir
          </p>
          <h1 className="text-2xl font-semibold text-[#5b3a29]">
            Tally Kode Kasir
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/tracking?date=${selectedDate}`}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Input Harian →
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            ← Dashboard
          </Link>
        </div>
      </div>

      {/* Pilih Tanggal */}
      <form
        method="GET"
        action="/tally"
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
          Data Tally Kasir tanggal <strong>{selectedDate}</strong> berhasil disimpan!
        </div>
      )}

      {params.error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <strong>Gagal menyimpan:</strong> {params.error}
        </div>
      )}

      {/* Ringkasan Cepat */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Total Kode Konten (KPI 1)</p>
          <p className="mt-1 text-3xl font-bold text-[#5b3a29]">{totalKpi1}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Kode PAGI 07–10 (KPI 2)</p>
          <p className="mt-1 text-3xl font-bold text-[#5b3a29]">{totalKpi2}</p>
        </div>
      </div>

      {/* Form Tally Kasir dengan Tombol Simpan */}
      <form
        action={saveTally}
        className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
      >
        <input type="hidden" name="date" value={selectedDate} />

        {CODES.map((c) => (
          <div
            key={c.key}
            className="flex items-center justify-between gap-4 border-b border-stone-100 pb-3 last:border-b-0 last:pb-0"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#5b3a29]">{c.label}</span>
                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                  {c.kpi}
                </span>
              </div>
              <p className="text-xs text-stone-500">{c.desc}</p>
            </div>

            <input
              name={c.key}
              type="number"
              min="0"
              defaultValue={current[c.key]}
              className="w-24 rounded-lg border border-stone-300 px-3 py-2 text-center text-base font-semibold text-stone-800 focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
        ))}

        <div className="pt-3">
          <button
            type="submit"
            className="w-full rounded-lg bg-[#5b3a29] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4a2f21]"
          >
            Simpan Tally Kasir
          </button>
        </div>
      </form>
    </main>
  );
}
