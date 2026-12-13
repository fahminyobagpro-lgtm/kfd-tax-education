"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
import { VeritaQualityStamp } from "@/components/VeritaLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { LAST_CONTENT_UPDATE, VERITA_PHOTOS } from "@/data/mockData";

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
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-5xl px-5 py-8 flex-1 w-full">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] hover:text-[#0E1F3A]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Kembali ke Dashboard
        </Link>

        <div className="mt-3 grid gap-6 border border-[#0E1F3A]/20 bg-[#EEF1F5] p-5 lg:grid-cols-12 lg:items-center lg:p-6">
          <div className="lg:col-span-7">
            <span className="verita-gold-rule" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Verita Pustaka · Modul Bahan Bacaan
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
              Modul Bahan Bacaan per Bagian
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#4A5568]">
              Terbuka bagi peserta <strong className="text-[#0E1F3A]">Kelas Smith</strong>{" "}
              dan <strong className="text-[#0E1F3A]">Kelas Pacioli</strong>. Untuk jadwal
              Zoom dan rekaman kelas live, buka ruang{" "}
              <Link href="/kelas-live" className="font-semibold text-[#2F5D8C] underline">
                Kelas Live
              </Link>
              .
            </p>
            <div className="mt-4">
              <VeritaQualityStamp
                dasar="UU HPP · PP 58/2023 · PMK 55/2026"
                pembaruan={LAST_CONTENT_UPDATE}
              />
            </div>
          </div>
          <div className="verita-duotone-frame aspect-[16/10] w-full border border-[#0E1F3A]/20 lg:col-span-5">
            <Image
              src={VERITA_PHOTOS.pustaka}
              alt="Ruang baca perpustakaan akademik Verita Pustaka"
              fill
              priority
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="verita-duotone-img object-cover object-[50%_45%]"
            />
          </div>
        </div>

        {/* VIDEO PLAYER EMBED */}
        {activeVideo && (
          <div className="mt-6 rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-serif text-sm font-bold text-[#0E1F3A]">
                {activeVideo.judul}
              </p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="min-h-[36px] rounded border border-[#0E1F3A]/25 bg-[#FAF9F6] px-3 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                Tutup Video
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded bg-[#0E1F3A]">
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
          <div className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center text-sm text-[#4A5568]">
            Memuat modul Verita Pustaka...
          </div>
        )}

        {!loading && sessions.length === 0 && materials.length === 0 && (
          <div className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center">
            <Lock
              className="mx-auto h-9 w-9 text-[#2F5D8C]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <h2 className="mt-3 font-serif text-lg font-bold text-[#0E1F3A]">
              Modul Belum Tersedia atau Khusus Anggota Verita Akademi
            </h2>
            <p className="mt-1.5 mx-auto max-w-[54ch] text-xs leading-relaxed text-[#4A5568]">
              Aktifkan paket Kelas Intensif Verita Akademi untuk membuka jadwal sesi
              daring, rekaman pembelajaran, dan modul PDF Verita Pustaka.
            </p>
            <Link
              href="/paket?pilih=kelas-intensif"
              className="mt-5 inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#FAF9F6] hover:bg-[#2F5D8C]"
            >
              Lihat Paket Verita Akademi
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
                  className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0E1F3A]/12 pb-4">
                    <div>
                      <span className="verita-tabular text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                        Sesi {String(s.nomor_sesi).padStart(2, "0")}
                      </span>
                      <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0E1F3A]">
                        {s.judul}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#4A5568]">
                        {s.pengajar && <span>Pengajar: {s.pengajar}</span>}
                        {s.jadwal && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar
                              className="h-3.5 w-3.5 text-[#2F5D8C]"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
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
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                      >
                        Masuk Kelas Daring
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {sesiMats.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A5568]">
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
                              className="flex min-h-[52px] items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-3.5 text-left transition-colors duration-150 hover:border-[#2F5D8C]"
                            >
                              <span className="flex items-center gap-2.5 text-xs font-bold text-[#0E1F3A]">
                                <Video
                                  className="h-4 w-4 shrink-0 text-[#2F5D8C]"
                                  strokeWidth={1.8}
                                  aria-hidden="true"
                                />
                                {m.judul}
                              </span>
                              <span className="shrink-0 text-xs font-bold text-[#2F5D8C]">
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
                            className="flex min-h-[52px] items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-3.5 transition-colors duration-150 hover:border-[#2F5D8C]"
                          >
                            <span className="flex items-center gap-2.5 text-xs font-bold text-[#0E1F3A]">
                              <FileText
                                className="h-4 w-4 shrink-0 text-[#0E1F3A]"
                                strokeWidth={1.8}
                                aria-hidden="true"
                              />
                              {m.judul}
                            </span>
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0 text-[#2F5D8C]"
                              strokeWidth={1.8}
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
