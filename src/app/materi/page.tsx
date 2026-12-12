"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Video,
  FileText,
  ExternalLink,
  Calendar,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createSupabaseBrowserClient } from "@/lib/supabase";

interface SessionItem {
  id: string;
  nomor_sesi: number;
  judul: string;
  pengajar: string | null;
  jadwal: string | null;
  link_zoom: string | null;
}

interface MaterialItem {
  id: string;
  session_id: string;
  judul: string;
  tipe: "video" | "pdf";
  url: string;
  is_free: boolean;
}

function toYoutubeEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
      if (u.pathname.startsWith("/embed/")) {
        return `https://www.youtube-nocookie.com${u.pathname}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export default function MateriPage() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<{ judul: string; embedUrl: string } | null>(
    null
  );

  useEffect(() => {
    async function load() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [sesRes, matRes] = await Promise.all([
        supabase
          .from("sessions")
          .select("id, nomor_sesi, judul, pengajar, jadwal, link_zoom")
          .order("nomor_sesi"),
        supabase
          .from("materials")
          .select("id, session_id, judul, tipe, url, is_free")
          .order("created_at"),
      ]);

      if (sesRes.data) setSessions(sesRes.data);
      if (matRes.data) setMaterials(matRes.data as MaterialItem[]);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 flex-1 w-full">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Dashboard
        </Link>

        <h1 className="mt-2 text-2xl font-extrabold text-[#0B1F3A] sm:text-3xl">
          Materi Pembelajaran &amp; Jadwal Live
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tonton rekaman video pembelajaran dan unduh modul PDF per sesi.
        </p>

        {/* VIDEO PLAYER EMBED */}
        {activeVideo && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#0B1F3A]">{activeVideo.judul}</p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="min-h-[36px] rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup Video
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
              <iframe
                src={activeVideo.embedUrl}
                title={activeVideo.judul}
                width="100%"
                height="100%"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {loading && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Memuat materi pembelajaran dari Supabase...
          </div>
        )}

        {!loading && sessions.length === 0 && materials.length === 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Lock className="mx-auto h-9 w-9 text-slate-500" aria-hidden="true" />
            <h2 className="mt-3 text-base font-bold text-[#0B1F3A]">
              Materi Belum Tersedia atau Khusus Peserta Berbayar
            </h2>
            <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
              Aktifkan paket Kelas Intensif untuk membuka seluruh jadwal Zoom, video
              rekaman, dan modul PDF Batch 1.
            </p>
            <Link
              href="/paket?pilih=kelas-intensif"
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Lihat Paket Kelas Intensif
            </Link>
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <div className="mt-6 space-y-5">
            {sessions.map((s) => {
              const sesiMats = materials.filter((m) => m.session_id === s.id);
              return (
                <section
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        SESI {String(s.nomor_sesi).padStart(2, "0")}
                      </span>
                      <h2 className="mt-0.5 text-lg font-bold text-[#0B1F3A]">
                        {s.judul}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        {s.pengajar && <span>Pengajar: {s.pengajar}</span>}
                        {s.jadwal && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {new Date(s.jadwal).toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                        )}
                      </p>
                    </div>
                    {s.link_zoom && (
                      <a
                        href={s.link_zoom}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#13325C]"
                      >
                        Masuk Kelas Zoom
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {sesiMats.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-600">
                      Rekaman dan modul PDF akan diunggah setelah sesi berlangsung.
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {sesiMats.map((m) => {
                        const embed = m.tipe === "video" ? toYoutubeEmbedUrl(m.url) : null;
                        if (embed) {
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() =>
                                setActiveVideo({ judul: m.judul, embedUrl: embed })
                              }
                              className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition-colors duration-150 hover:border-emerald-600 hover:bg-emerald-50/40"
                            >
                              <span className="flex items-center gap-2.5 text-xs font-bold text-[#0B1F3A]">
                                <Video className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                                {m.judul}
                              </span>
                              <span className="shrink-0 text-xs font-bold text-emerald-700">
                                Tonton
                              </span>
                            </button>
                          );
                        }

                        return (
                          <a
                            key={m.id}
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition-colors duration-150 hover:border-[#0B1F3A]"
                          >
                            <span className="flex items-center gap-2.5 text-xs font-bold text-[#0B1F3A]">
                              <FileText className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                              {m.judul}
                            </span>
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0 text-slate-600"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
