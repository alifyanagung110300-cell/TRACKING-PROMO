import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const roles = {
  admin: { title: "Marketing / Admin", info: "Dashboard dan evaluasi akan tampil di sini." },
  kasir: { title: "Kasir", info: "Daily Tracking akan tampil di sini." },
  owner: { title: "Owner", info: "Monitoring dan laporan akan tampil di sini." },
};

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .single();

  async function logout() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  const view = profile?.is_active ? roles[profile.role as keyof typeof roles] : null;

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold text-[#5b3a29]">{view?.title ?? "Akun belum aktif"}</h1>
      <p className="mt-1 text-sm text-stone-600">{profile?.full_name || user.email}</p>
      <p className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
       {view?.info ?? (error ? `Error: ${error.message}` : "Hubungi admin untuk mengaktifkan akun Anda.")}
      </p>
      <form action={logout}>
        <button className="mt-6 rounded-lg border border-stone-300 px-4 py-2">Keluar</button>
      </form>
    </main>
  );
}
