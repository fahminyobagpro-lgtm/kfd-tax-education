"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Video, ExternalLink, Calendar, ArrowLeft, Lock } from "lucide-react";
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

interface VideoMaterial {
  id: string;
  session_id: string;
  judul: string;
  url: string;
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

export default function KelasLivePage() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [videos, setVideos] = useState<VideoMaterial[]>([]);
  const [hasLiveAccess, setHasLiveAccess] = useState(false);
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

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const [{ data: profile }, { data: enrollment }] = await Promise.all([
          supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
          supabase
            .from("enrollments")
            .select("packages(slug)")
            .eq("user_id", user.id)
            .eq("status", "aktif")
            .gt("berakhir", new Date().toISOString())
            .order("berakhir", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        const pkgSlug = (enrollment?.packages as unknown as { slug?: string } | null)?.slug;
        const isStaff = profile?.role === "admin" || profile?.role === "pengajar";
        const canAccessLive =
          isStaff || pkgSlug === "kelas-pacioli" || pkgSlug === "kelas-intensif";
        setHasLiveAccess(canAccessLive);

        if (canAccessLive) {
          const [sesRes, vidRes] = await Promise.all([
            supabase
              .from("sessions")
              .select("id, nomor_sesi, judul, pengajar, jadwal, link_zoom")
              .order("nomor_sesi"),
            supabase
              .from("materials")
              .select("id, session_id, judul, url")
              .eq("tipe", "video")
              .order("created_at"),
          ]);
          if (sesRes.data) setSessions(sesRes.data);
          if (vidRes.data) setVideos(vidRes.data);
        }
      }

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
              Tingkat 03 · Verita Akademi — Kelas Pacioli
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
              Jadwal Kelas Live &amp; Rekaman Sesi
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#4A5568]">
              Ruang khusus peserta Kelas Pacioli (UKP Tingkat B · Batch 1) untuk mengakses
              tautan Zoom kelas daring, rekaman video tiap sesi, dan pendampingan pengajar.
            </p>
            <div className="mt-4">
              <VeritaQualityStamp
                dasar="PMK Nomor 55 Tahun 2026"
                pembaruan={LAST_CONTENT_UPDATE}
              />
            </div>
          </div>
          <div className="verita-duotone-frame aspect-[16/10] w-full border border-[#0E1F3A]/20 lg:col-span-5">
            <Image
              src={VERITA_PHOTOS.pendampingan}
              alt="Sesi pendampingan dan diskusi kelas live Verita Indonesia"
              fill
              priority
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="verita-duotone-img object-cover object-[50%_25%]"
            />
          </div>
        </div>

        {activeVideo && (
          <div className="mt-6 border border-[#0E1F3A]/20 bg-[#EEF1F5] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-serif text-sm font-bold text-[#0E1F3A]">
                {activeVideo.judul}
              </p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="min-h-[36px] rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-3 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                Tutup Video
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden bg-[#0E1F3A]">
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
          <div className="mt-8 border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center text-sm text-[#4A5568]">
            Memuat jadwal Kelas Pacioli...
          </div>
        )}

        {!loading && !hasLiveAccess && (
          <div className="mt-8 border border-[#0E1F3A]/20 border-l-4 border-l-[#C9A227] bg-[#EEF1F5] p-8 text-center">
            <Lock
              className="mx-auto h-8 w-8 text-[#2F5D8C]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0E1F3A]">
              Ruang Khusus Peserta Kelas Pacioli (Tingkat 03)
            </h2>
            <p className="mt-2 mx-auto max-w-[56ch] text-sm leading-relaxed text-[#4A5568]">
              Jadwal 8 sesi Live Teaching, rekaman video kelas, dan grup diskusi langsung
              bersama pengajar terbuka untuk peserta{" "}
              <strong className="text-[#0E1F3A]">Verita Akademi — Kelas Pacioli</strong>.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/paket?pilih=kelas-pacioli"
                className="inline-flex min-h-[44px] items-center rounded-[2px] bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#FAF9F6] hover:bg-[#2F5D8C]"
              >
                Daftar / Upgrade ke Kelas Pacioli
              </Link>
              <Link
                href="/materi"
                className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                Buka Modul Bacaan
              </Link>
            </div>
          </div>
        )}

        {!loading && hasLiveAccess && sessions.length === 0 && (
          <div className="mt-8 border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center text-sm text-[#4A5568]">
            Jadwal sesi kelas live sedang disiapkan oleh tim pengajar Verita Akademi.
          </div>
        )}

        {!loading && hasLiveAccess && sessions.length > 0 && (
          <div className="mt-6 divide-y divide-[#0E1F3A]/15 border border-[#0E1F3A]/20 bg-[#FAF9F6]">
            {sessions.map((s) => {
              const sesiVideos = videos.filter((v) => v.session_id === s.id);
              return (
                <section key={s.id} className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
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
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                      >
                        Masuk Ruang Zoom
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {sesiVideos.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {sesiVideos.map((v) => {
                        const embed = toYoutubeEmbedUrl(v.url);
                        if (embed) {
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setActiveVideo({ judul: v.judul, embedUrl: embed })}
                              className="flex min-h-[48px] items-center justify-between gap-3 border border-[#0E1F3A]/15 bg-[#EEF1F5] px-4 py-3 text-left text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                            >
                              <span className="flex items-center gap-2">
                                <Video className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                                {v.judul}
                              </span>
                              <span className="text-[#2F5D8C]">Putar</span>
                            </button>
                          );
                        }
                        return (
                          <a
                            key={v.id}
                            href={v.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[48px] items-center justify-between gap-3 border border-[#0E1F3A]/15 bg-[#EEF1F5] px-4 py-3 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                          >
                            <span className="flex items-center gap-2">
                              <Video className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                              {v.judul}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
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
