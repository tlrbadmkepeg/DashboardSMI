import { Download, FileText, Info, Target, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { KebijakanMeta, KomitmenGrid, OfficialDocButton, JUDUL_KEBIJAKAN } from "@/components/portal/Kebijakan";
import { PendingContent, SectionHeading } from "@/components/portal/ContentState";
import { PolicyFlow } from "@/components/portal/Diagrams";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortal } from "@/hooks/usePortal";
import { useRouter } from "@/lib/router";
import { KONTEN_KEYS, PORTAL_TABLES } from "@/config/schema";
import { KEBIJAKAN } from "@/content/resmi/dokumen";
import { SumberResmi } from "@/components/portal/Resmi";
import { fmtDate } from "@/lib/format";

/** Penampil PDF bawaan peramban untuk dokumen yang telah dipublikasikan. */
export function PdfViewer({ url, title }: { url: string; title: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 text-[13px]">
        <span className="flex min-w-0 items-center gap-2 font-medium text-navy"><FileText className="size-4 shrink-0 text-accent" /><span className="truncate">{title}</span></span>
        <a href={url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-accent hover:underline">Buka di tab baru</a>
      </div>
      <object data={url} type="application/pdf" className="h-[70vh] w-full">
        <p className="p-6 text-[13px] text-navy-500">Peramban tidak dapat menampilkan PDF di halaman ini. <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline">Buka dokumen</a>.</p>
      </object>
    </div>
  );
}

export function KebijakanPage() {
  const { content, konten } = usePortal();
  const { navigate } = useRouter();
  const k = konten(KONTEN_KEYS.kebijakan);
  const loading = content.konten.status === "loading";

  return (
    <AppShell>
      <div className="relative mb-12 overflow-hidden rounded-3xl bg-navy px-6 py-9 text-white shadow-lift sm:px-10 sm:py-12">
        <div aria-hidden className="bg-grid-navy pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-32 size-[420px] rounded-full bg-accent/30 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.12em] text-navy-900">Kebijakan Mutu</div>
            <h1 className="mt-4 font-display text-[30px] font-extrabold uppercase leading-[1.12] tracking-[0.01em] [text-wrap:balance] sm:text-[42px]">{JUDUL_KEBIJAKAN}</h1>
            <div className="mt-5 h-1 w-16 rounded-full bg-gold" />
            <p className="mt-5 max-w-2xl text-[16px] leading-8 text-white/80">Kerangka penetapan sasaran mutu, sasaran anti penyuapan, dan sasaran organisasi pendidikan, serta pemantauan dan peninjauan pencapaiannya di seluruh unit kerja BPSDMP.</p>
            <div className="mt-7 flex flex-wrap items-start gap-3">
              <Button size="lg" variant="gold" onClick={() => document.getElementById("teks-resmi")?.scrollIntoView({ behavior: "smooth" })}><FileText /> Baca Kebijakan Lengkap</Button>
              <OfficialDocButton url={k?.fileUrl ?? null} variant="glass" />
              {k?.fileUrl && k.bolehUnduh && (
                <a href={k.fileUrl} download className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 px-5 text-sm font-medium text-white hover:bg-white/10"><Download className="size-4" /> Unduh</a>
              )}
              <Button size="lg" variant="glass" onClick={() => navigate("/sasaran")}><Target /> 18 Sasaran Mutu <ArrowRight /></Button>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
            <div className="mb-4 text-[12px] font-bold uppercase tracking-[0.1em] text-gold-light">Identitas dokumen</div>
            <KebijakanMeta dark />
            {k?.resmi && <div className="mt-5 border-t border-white/10 pt-4 text-[12px] leading-5 text-white/55">Judul pada dokumen: “{KEBIJAKAN.judul}” · Sumber {KEBIJAKAN.kode} · Rev. {KEBIJAKAN.revisi}</div>}
          </div>
        </div>
      </div>

      <section className="mb-14">
        <SectionHeading eyebrow="Ringkasan komitmen" title="Tujuh komitmen kebijakan" description="Setiap kartu memuat judul ringkas, ikon, dan kutipan teks resmi. Pengelompokan ke pilar standar adalah penandaan portal untuk navigasi." />
        <KomitmenGrid />
      </section>

      <section id="teks-resmi" className="mb-12 scroll-mt-40">
        <SectionHeading eyebrow="Isi kebijakan" title="Teks resmi kebijakan" description="Dikutip utuh tanpa perubahan redaksi." />
        {loading ? <Skeleton className="h-64 rounded-2xl" /> : k?.resmi ? (
          <article className="relative overflow-hidden rounded-3xl border border-line bg-white px-6 py-9 shadow-card sm:px-12 sm:py-12">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy via-accent to-gold" />
            <div className="mx-auto max-w-[72ch] text-navy">
              <p className="text-[16px] leading-[1.9]">{KEBIJAKAN.pembuka}</p>
              <ol className="mt-5 space-y-3">
                {KEBIJAKAN.komitmen.map((t, i) => (
                  <li key={i} className="grid grid-cols-[36px_1fr] rounded-xl px-2 py-1 text-[16px] leading-[1.85] transition hover:bg-accent-soft/50">
                    <span className="mt-1 grid size-7 place-items-center rounded-lg bg-navy font-display text-[13px] font-bold text-gold">{String.fromCharCode(97 + i)}</span><span>{t}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-[16px] leading-[1.9]">{KEBIJAKAN.penutup}</p>
              <div className="mt-10 flex justify-end">
                <div className="text-left text-[14px] leading-7">
                  <div className="text-navy-500">{KEBIJAKAN.tempatTanggal}</div>
                  <div className="text-navy-500">{KEBIJAKAN.penetap},</div>
                  <div className="mt-6 font-semibold">{KEBIJAKAN.namaPenetap}</div>
                </div>
              </div>
              <p className="mt-8 border-t border-line pt-4 text-[12px] leading-5 text-navy-400">Teks dikutip dari {KEBIJAKAN.kode} · Terbitan/Revisi {KEBIJAKAN.revisi} · {fmtDate(KEBIJAKAN.tanggal)} · {KEBIJAKAN.status}. Berkas resmi belum diunggah ke portal.</p>
            </div>
          </article>
        ) : k?.isi ? (
          <article className="rounded-2xl border border-line bg-white px-6 py-8 sm:px-10">
            <div className="mx-auto max-w-[68ch] whitespace-pre-line text-[15.5px] leading-8 text-navy">{k.isi}</div>
          </article>
        ) : (
          <PendingContent
            title="Teks resmi kebijakan belum dimuat"
            description="Isi lengkap ditampilkan persis sesuai dokumen PM_L2 Kebijakan Mutu setelah administrator memuatnya. Portal tidak menyusun ulang redaksi kebijakan."
            source="PM_L2 Kebijakan Mutu.docx"
            table={`${PORTAL_TABLES.konten} · ${KONTEN_KEYS.kebijakan}`}
          />
        )}
      </section>

      {k?.fileUrl && /\.pdf($|\?)/i.test(k.fileUrl) && (
        <section className="mb-12">
          <SectionHeading eyebrow="Dokumen" title="Penampil dokumen resmi" />
          <PdfViewer url={k.fileUrl} title={k.judul || "Kebijakan SMI"} />
        </section>
      )}

      <section>
        <SectionHeading eyebrow="Keterkaitan" title="Dari kebijakan ke sasaran mutu" action={<Button variant="outline" onClick={() => navigate("/sasaran")}>Lihat 18 sasaran mutu <ArrowRight /></Button>} />
        <PolicyFlow />
      </section>
    </AppShell>
  );
}
