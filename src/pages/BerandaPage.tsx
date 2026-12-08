import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight, BarChart3, Building2, CheckCircle2, AlertTriangle, BadgeCheck, Target, ScrollText,
  Network, Workflow, FileStack, Compass, ShieldAlert, ClipboardCheck, Search, Users2, Globe2, Building, ListTodo,
} from "lucide-react";
import { AppShell, MoreLink } from "@/components/layout/AppShell";
import { Band, SectionHeading, PendingContent, SimulasiBadge } from "@/components/portal/ContentState";
import { PillarDiagram } from "@/components/portal/Diagrams";
import { KebijakanPanel } from "@/components/portal/Kebijakan";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AchievementDonut, buildDonut } from "@/components/charts/AchievementDonut";
import { SasaranTargetBars, SasaranTrendLine, UnitComparison } from "@/components/charts/SasaranCharts";
import { useData } from "@/hooks/useData";
import { useAuth } from "@/auth/AuthProvider";
import { usePortal } from "@/hooks/usePortal";
import { useRouter, Link } from "@/lib/router";
import { PILAR, PORTAL, PESAN_AUDIT_KOSONG, STATUS_TL_AUDIT } from "@/content/portal";
import { PORTAL_TABLES } from "@/config/schema";
import { fmtDate, fmtPct, periodeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dbRows } from "@/components/portal/Resmi";
import { ISU_EKSTERNAL, ISU_INTERNAL, PEMANGKU } from "@/content/resmi/konteks";
import { PELUANG, RISIKO_PENYUAPAN, RISIKO_STRATEGIS } from "@/content/resmi/risiko";
import { namaSingkat } from "@/content/resmi/pemetaan";
import { FotoKegiatan, useKegiatan } from "./KegiatanPage";
import { DIAGRAM, DiagramThumb } from "@/components/portal/DiagramViewer";

const QUICK = [
  { label: "Kebijakan SMI", path: "/kebijakan", icon: ScrollText, desc: "Tujuh komitmen dan teks resmi", color: "#142D4E" },
  { label: "Sasaran Mutu", path: "/sasaran", icon: Target, desc: "18 sasaran, target, dan unit", color: "#2563EB" },
  { label: "Struktur Organisasi", path: "/organisasi", icon: Network, desc: "10 unit kerja dan Tim SMI", color: "#0F766E" },
  { label: "Proses Bisnis", path: "/organisasi/proses", icon: Workflow, desc: "Proses manajemen, utama, pendukung", color: "#D9A441" },
  { label: "Dokumen dan SOP", path: "/dokumen", icon: FileStack, desc: "Dokumen terkendali PM.SMI", color: "#2563EB" },
  { label: "Isu Internal dan Eksternal", path: "/konteks", icon: Compass, desc: "Konteks organisasi", color: "#0F766E" },
  { label: "Risiko dan Peluang", path: "/risiko", icon: ShieldAlert, desc: "Register risiko dan peluang", color: "#D9A441" },
  { label: "Audit Internal", path: "/audit", icon: ClipboardCheck, desc: "Temuan dan tindak lanjut", color: "#142D4E" },
];

const TL_COLOR: Record<string, string> = {
  "Belum dimulai": "#94A3B8", "Dalam proses": "#2563EB", "Menunggu verifikasi": "#D9A441", Selesai: "#16A34A", Terlambat: "#E5484D",
};

function Kpi({ label, value, icon, color, hint, progress, onClick }: {
  label: string; value: ReactNode; icon: ReactNode; color: string; hint?: string; progress?: number | null; onClick?: () => void;
}) {
  const Comp: any = onClick ? "button" : "div";
  const kosong = value === "Belum tersedia";
  return (
    <Comp onClick={onClick} className={cn("group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 text-left shadow-card transition", onClick && "hover:-translate-y-0.5 hover:shadow-lift")}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: color }} />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13.5px] font-semibold leading-5 text-navy-600">{label}</span>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-sm [&_svg]:size-[18px]" style={{ background: color }}>{icon}</span>
      </div>
      <span className={cn("mt-3 font-display font-bold leading-none tracking-tight tabular-nums", kosong ? "text-[17px] text-navy-400" : "text-[32px] text-navy")}>{value}</span>
      {progress !== undefined && (
        <span className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(0, Math.min(100, progress ?? 0))}%`, background: color }} /></span>
      )}
      {hint && <span className="mt-2 text-[12px] leading-4 text-navy-400">{hint}</span>}
    </Comp>
  );
}

export function BerandaPage() {
  const { navigate } = useRouter();
  const { model, data, loading, error, filters } = useData();
  const { profile } = useAuth();
  const { content } = usePortal();
  const kegiatan = useKegiatan();
  const isuDb = dbRows(content.isu);
  const pihakDb = dbRows(content.pihak);
  const risikoDb = dbRows(content.risiko);
  const periode = periodeLabel(filters.tahun, filters.bulan);
  const published = !!data && data.publikasiAktif;
  const sim = !!data?.simulasi;
  const k = model?.kpi;
  const relevant = useMemo(() => model?.sasaran.filter((s) => s.status !== "na") ?? [], [model]);
  const hasCapaian = !!k && k.memenuhi + k.belum > 0;
  const [selId, setSelId] = useState<string | null>(null);
  const [unitTren, setUnitTren] = useState("all");
  const selected = relevant.find((s) => s.sasaran.id === selId) ?? relevant.find((s) => s.value !== null) ?? relevant[0];
  const unitsTren = selected ? selected.cells.filter((c) => c.applicable).map((c) => c.unit) : [];
  const audit = content.auditRingkasan.status === "ok" ? content.auditRingkasan.rows[0] ?? null : null;
  const tlPerhatian = profile && k ? k.tindakLanjutLewat : audit?.terlambat ?? null;
  const BT = "Belum tersedia";

  return (
    <AppShell bare>
      {/* 1. HERO */}
      <section className="relative overflow-hidden border-b border-line/60 bg-[linear-gradient(125deg,#0B1C33_0%,#142D4E_45%,#1D3F86_100%)] text-white">
        <div aria-hidden className="bg-grid-navy pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -right-32 top-6 size-[440px] rounded-full bg-accent/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-24 bottom-[-180px] size-[360px] rounded-full bg-teal/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1320px] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-14">
          <div className="min-w-0 animate-fade-up">
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-bold uppercase tracking-[0.12em] text-gold-light">
              {PORTAL.tagline.map((t, i) => <span key={t} className="flex items-center gap-3">{i > 0 && <span className="size-1 rounded-full bg-gold/60" />}{t}</span>)}
            </div>
            <h1 className="mt-4 font-display text-[34px] font-extrabold leading-[1.08] tracking-tight [text-wrap:balance] sm:text-[46px]">
              Portal SMI <span className="bg-gradient-to-r from-gold to-gold-light bg-clip-text text-transparent">BPSDMP</span>
            </h1>
            <p className="mt-4 max-w-xl text-[17.5px] font-medium leading-8 text-white/90">{PORTAL.heroSub}</p>
            <p className="mt-2 max-w-xl text-[15px] leading-7 text-white/70">{PORTAL.heroNarasi}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" variant="gold" onClick={() => document.getElementById("kebijakan")?.scrollIntoView({ behavior: "smooth" })}><ScrollText /> Kebijakan Mutu</Button>
              <Button size="lg" variant="glass" onClick={() => document.getElementById("capaian")?.scrollIntoView({ behavior: "smooth" })}><BarChart3 /> Progres Capaian</Button>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[420px] min-w-0 rounded-3xl bg-white p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)] ring-1 ring-white/20 sm:p-5"><PillarDiagram /></div>
        </div>
      </section>

      {/* 2. TIGA PILAR */}
      <Band tone="tint" className="[&>div]:py-10 lg:[&>div]:py-12">
        <SectionHeading eyebrow="Tiga standar, satu sistem" title="Pilar Sistem Manajemen Terintegrasi" description="Tiga standar yang saling melengkapi dalam satu kebijakan, satu set dokumen, dan satu siklus evaluasi." />
        <div className="grid gap-4 md:grid-cols-3">
          {PILAR.map((p) => (
            <button key={p.key} onClick={() => navigate(`/tentang?bagian=${p.key}`)} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 pt-7 text-left shadow-card transition hover:-translate-y-1 hover:shadow-lift">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: p.warna }} />
              <span className="inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold tracking-[0.04em]" style={{ background: p.soft, color: p.warna }}>{p.standar}</span>
              <span className="mt-4 font-display text-[20px] font-bold text-navy">{p.nama}</span>
              <span className="mt-1 text-[13.5px] font-medium" style={{ color: p.warna }}>{p.fokus}</span>
              <span className="mt-3 flex-1 text-[14.5px] leading-7 text-navy-500">{p.ringkas}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-accent">Baca selengkapnya <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
            </button>
          ))}
        </div>
      </Band>

      {/* 3. KEBIJAKAN — satu panel */}
      <KebijakanPanel />

      {/* 4. RINGKASAN CAPAIAN + GRAFIK */}
      <section id="capaian" className="relative scroll-mt-32 border-b border-line/60 bg-white">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-teal" />
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:py-14">
          <SectionHeading
            eyebrow="Ringkasan capaian SMI"
            title={<span className="inline-flex flex-wrap items-center gap-3">Progres 18 sasaran mutu {sim && <SimulasiBadge />}</span>}
            description={sim ? "Angka dan grafik di bawah adalah DATA SIMULASI pratinjau, bukan capaian BPSDMP." : `Hanya laporan terverifikasi yang dihitung sebagai capaian resmi. Posisi s.d. ${periode}.`}
            action={<Button variant="navy" onClick={() => navigate("/monitoring")}>Lihat Analisis Capaian Lengkap <ArrowRight /></Button>}
          />

          {loading && !model ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[150px] rounded-2xl" />)}</div>
          ) : error ? (
            <PendingContent kind="galat" title="Data sasaran belum dapat dimuat" description={error} />
          ) : !published && data ? (
            <PendingContent title={data.pesanPublikasi ?? "Publikasi capaian belum diaktifkan"} description="Ringkasan capaian tampil setelah view publikasi capaian terverifikasi diaktifkan administrator. Data operasional tidak dibuka untuk pengunjung." table="publik_realisasi_smi" />
          ) : model && k ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
                <Kpi label="Total sasaran mutu" value={data?.sasaran.length ?? BT} icon={<Target />} color="#142D4E" hint="PM.SMI.L3.2026" onClick={() => navigate("/sasaran")} />
                <Kpi label="Total unit kerja" value={data?.units.length ?? BT} icon={<Building2 />} color="#0F766E" hint="Dalam lingkup SMI" onClick={() => navigate("/organisasi")} />
                <Kpi label="Sasaran memenuhi target" value={hasCapaian ? k.memenuhi : BT} icon={<CheckCircle2 />} color="#16A34A" progress={hasCapaian ? (k.memenuhi / relevant.length) * 100 : 0} hint={hasCapaian ? `${fmtPct(k.pctTercapai, 0)} dari sasaran terukur` : "Menunggu laporan terverifikasi"} onClick={() => navigate("/sasaran?status=memenuhi")} />
                <Kpi label="Sasaran belum memenuhi target" value={hasCapaian ? k.belum : BT} icon={<AlertTriangle />} color="#D9A441" progress={hasCapaian ? (k.belum / relevant.length) * 100 : 0} hint={hasCapaian ? `${k.nodata} sasaran belum dilaporkan` : "Menunggu laporan terverifikasi"} onClick={() => navigate("/sasaran?status=belum")} />
                <Kpi label="Laporan terverifikasi" value={k.terverifikasi > 0 ? k.terverifikasi : BT} icon={<BadgeCheck />} color="#2563EB" hint={`Tahun ${filters.tahun} s.d. ${periode.split(" ")[0]}`} />
                <Kpi label="Tindak lanjut memerlukan perhatian" value={tlPerhatian ?? BT} icon={<ListTodo />} color="#E5484D" hint={profile ? "Melewati batas waktu" : audit ? "Tindak lanjut temuan audit terlambat" : "Tersedia setelah ringkasan audit dipublikasikan"} onClick={() => navigate(profile ? "/monitoring/tindak-lanjut" : "/audit/tindak-lanjut")} />
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-12">
                {/* A. Donut */}
                <Card className="lg:col-span-5">
                  <CardHeader title={<span className="inline-flex flex-wrap items-center gap-2">Progres pencapaian sasaran mutu {sim && <SimulasiBadge />}</span>} description={`${relevant.length} sasaran · status per ${periode}`} />
                  <CardBody>
                    <AchievementDonut
                      slices={buildDonut(k.memenuhi, 0, k.belum, k.nodata)}
                      centerValue={hasCapaian ? fmtPct(k.pctTercapai, 0) : String(k.nodata)}
                      centerLabel={hasCapaian ? "sasaran terukur memenuhi" : "sasaran belum dilaporkan"}
                      onSelect={(key) => navigate(`/sasaran?status=${key}`)}
                    />
                    <p className="mt-3 text-[12.5px] leading-5 text-navy-500">Persentase dihitung dari sasaran yang telah memiliki laporan terverifikasi.</p>
                  </CardBody>
                </Card>
                {/* B. Tren */}
                <Card className="lg:col-span-7">
                  <CardHeader title={<span className="inline-flex flex-wrap items-center gap-2">Tren capaian bulanan {sim && <SimulasiBadge />}</span>} description="Per sasaran, dalam satuan aslinya. Garis emas menandai target." />
                  <div className="flex flex-wrap gap-2 px-5 pt-3 sm:px-6">
                    <select aria-label="Sasaran untuk tren" value={selected?.sasaran.id ?? ""} onChange={(e) => { setSelId(e.target.value); setUnitTren("all"); }} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-[13.5px] font-medium text-navy focus:border-accent focus:outline-none sm:max-w-[360px]">
                      {relevant.map((s) => <option key={s.sasaran.id} value={s.sasaran.id}>Sasaran {s.sasaran.nomor} · {namaSingkat(s.sasaran)}</option>)}
                    </select>
                    <select aria-label="Unit kerja untuk tren" value={unitTren} onChange={(e) => setUnitTren(e.target.value)} className="h-10 rounded-xl border border-line bg-white px-3 text-[13.5px] font-medium text-navy focus:border-accent focus:outline-none">
                      <option value="all">Gabungan unit ditugaskan</option>
                      {unitsTren.map((u) => <option key={u.id} value={u.id}>{u.singkatan}</option>)}
                    </select>
                  </div>
                  <CardBody>{selected && data ? <SasaranTrendLine data={data} summary={selected} filters={{ ...filters, unitId: unitTren }} height={270} /> : null}</CardBody>
                </Card>
                {/* C. Target vs realisasi */}
                <Card className="lg:col-span-7">
                  <CardHeader title={<span className="inline-flex flex-wrap items-center gap-2">Target vs realisasi {sim && <SimulasiBadge />}</span>} description="Tujuh sasaran berbentuk persentase, diurutkan dari yang paling memerlukan perhatian. Indeks kepuasan (skala 4) tidak dicampur pada sumbu ini." />
                  <CardBody><SasaranTargetBars items={relevant} onSelect={(id) => navigate(`/sasaran/${id}`)} /></CardBody>
                </Card>
                {/* D. Unit */}
                <Card className="lg:col-span-5">
                  <CardHeader title={<span className="inline-flex flex-wrap items-center gap-2">Kinerja unit kerja {sim && <SimulasiBadge />}</span>} description="Proporsi sasaran yang ditugaskan kepada tiap unit menurut status (penyebut = sasaran yang ditugaskan)." />
                  <CardBody><UnitComparison items={model.units} onSelect={(id) => navigate(`/unit/${id}`)} /></CardBody>
                </Card>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-canvas px-5 py-4">
                <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-navy-600">
                  <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-[#16A34A]" />Memenuhi target</span>
                  <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-[#E59E1F]" />Belum memenuhi target</span>
                  <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-[#CBD5E1]" />Belum dilaporkan</span>
                </span>
                <MoreLink to="/monitoring">Lihat Analisis Capaian Lengkap</MoreLink>
              </div>
            </>
          ) : <Skeleton className="h-80 rounded-2xl" />}
        </div>
      </section>

      {/* 5. ORGANISASI DAN PROSES */}
      <Band tone="tint">
        <SectionHeading eyebrow="Organisasi dan proses" title="Organisasi dan Proses Sistem Manajemen Terintegrasi" description="Bagan resmi dari dokumen PM.SMI. Buka diagram untuk memperbesar, menggeser, dan melihat rinciannya." />
        <div className="grid gap-4 md:grid-cols-3">
          <DiagramThumb diagram={DIAGRAM.strukturOrganisasi} to="/organisasi" deskripsi="Kedudukan sepuluh unit kerja BPSDMP dalam lingkup SMI." />
          <DiagramThumb diagram={DIAGRAM.tataKelola} to="/organisasi/tim" deskripsi="Manajemen Puncak, Tim SMI, FKAP, Auditor Internal, unit kerja, dan pemilik proses." />
          <DiagramThumb diagram={DIAGRAM.petaProses} to="/organisasi/proses" deskripsi="Input, proses manajemen, utama, khusus, pendukung, output, dan umpan balik." />
        </div>
      </Band>

      {/* 6. AKSES CEPAT */}
      <Band tone="canvas">
        <SectionHeading eyebrow="Akses cepat" title="Informasi SMI dalam satu klik" action={<Button variant="outline" onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}><Search /> Cari dokumen</Button>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {QUICK.map((q) => (
            <Link key={q.path} to={q.path} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1 transition-all group-hover:w-1.5" style={{ background: q.color }} />
              <span className="grid size-11 place-items-center rounded-xl text-white shadow-sm" style={{ background: q.color }}><q.icon className="size-5" /></span>
              <span className="mt-4 font-display text-[16px] font-bold text-navy">{q.label}</span>
              <span className="mt-1 text-[13px] leading-5 text-navy-500">{q.desc}</span>
              <ArrowRight className="mt-3 size-4 text-navy-300 transition group-hover:translate-x-1 group-hover:text-accent" />
            </Link>
          ))}
        </div>
      </Band>

      {/* 6. KONTEKS ORGANISASI */}
      <Band>
        <SectionHeading eyebrow="Konteks organisasi" title="Isu, pihak berkepentingan, dan risiko" description="Ringkasan dari dokumen konteks, pemangku kepentingan, dan register risiko SMI." />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {([
            ["Isu internal", isuDb ? isuDb.filter((r) => r.jenis === "internal").length : ISU_INTERNAL.length, "/konteks", Building, "#142D4E", "PM.SMI.L7.2026"],
            ["Isu eksternal", isuDb ? isuDb.filter((r) => r.jenis === "eksternal").length : ISU_EKSTERNAL.length, "/konteks", Globe2, "#2563EB", "PM.SMI.L7.2026"],
            ["Pihak berkepentingan", pihakDb ? pihakDb.length : PEMANGKU.length, "/konteks?tab=pihak", Users2, "#0F766E", "PM.SMI.L8.2026"],
            ["Risiko dan peluang", risikoDb ? risikoDb.length : RISIKO_STRATEGIS.length + RISIKO_PENYUAPAN.length + PELUANG.length, "/risiko", ShieldAlert, "#D9A441", risikoDb ? "Register yang dipublikasikan" : `${RISIKO_STRATEGIS.length} risiko · ${RISIKO_PENYUAPAN.length} risiko penyuapan · ${PELUANG.length} peluang`],
          ] as const).map(([l, n, p, Icon, c, sub]) => (
            <Link key={l} to={p} className="group flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl" style={{ background: `${c}14`, color: c }}><Icon className="size-5" /></span>
                <ArrowRight className="size-4 text-navy-300 transition group-hover:translate-x-1 group-hover:text-accent" />
              </div>
              <span className="mt-4 font-display text-[34px] font-extrabold leading-none text-navy tabular-nums">{n}</span>
              <span className="mt-2 text-[14.5px] font-semibold text-navy">{l}</span>
              <span className="mt-1 text-[12px] leading-4 text-navy-400">{sub}</span>
            </Link>
          ))}
        </div>
      </Band>

      {/* 7. AUDIT */}
      <Band tone="canvas">
        <SectionHeading eyebrow="Audit internal dan tindak lanjut" title="Kondisi audit SMI" description={audit ? `${audit.periode}${audit.statusPelaksanaan ? ` · ${audit.statusPelaksanaan}` : ""}` : PESAN_AUDIT_KOSONG} action={<Button variant="outline" onClick={() => navigate("/audit")}>Lihat Monitoring Audit Lengkap <ArrowRight /></Button>} />
        <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
          <Card>
            <CardHeader title="Temuan audit" description="Periode terakhir yang dipublikasikan" />
            <CardBody>
              <div className="grid grid-cols-3 gap-3">
                {([["OFI", audit?.ofi, "#2563EB"], ["Minor", audit?.minor, "#D9A441"], ["Mayor", audit?.mayor, "#E5484D"]] as const).map(([l, v, c]) => (
                  <div key={l} className="relative overflow-hidden rounded-xl border border-line p-4 text-center">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: c }} />
                    <div className="font-display text-[28px] font-bold tabular-nums" style={{ color: v == null ? "#8E9AAE" : c }}>{v ?? "—"}</div>
                    <div className="text-[13px] font-semibold text-navy-600">{l}</div>
                  </div>
                ))}
              </div>
              {!audit && <p className="mt-4 text-[13px] leading-6 text-navy-500">Jumlah temuan tampil setelah ringkasan audit internal disetujui untuk publikasi. Portal tidak menampilkan angka audit yang belum tercatat resmi.</p>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Status tindak lanjut" description="Proporsi tindak lanjut temuan menurut status" />
            <CardBody>
              {(() => {
                const vals: Record<string, number | null> = {
                  "Belum dimulai": audit?.belumDimulai ?? null, "Dalam proses": audit?.dalamProses ?? null,
                  "Menunggu verifikasi": audit?.menungguVerifikasi ?? null, Selesai: audit?.selesai ?? null, Terlambat: audit?.terlambat ?? null,
                };
                const total = Object.values(vals).reduce<number>((a, v) => a + (v ?? 0), 0);
                return (
                  <>
                    <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
                      {total > 0 && STATUS_TL_AUDIT.map((s) => (vals[s] ? <div key={s} title={`${s}: ${vals[s]}`} style={{ width: `${(vals[s]! / total) * 100}%`, background: TL_COLOR[s] }} /> : null))}
                    </div>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {STATUS_TL_AUDIT.filter((s) => s !== "Belum dimulai").map((s) => (
                        <li key={s} className="flex items-center justify-between rounded-xl bg-canvas px-3.5 py-2.5 text-[13.5px]">
                          <span className="flex items-center gap-2 font-medium text-navy-600"><span className="size-2.5 rounded-full" style={{ background: TL_COLOR[s] }} />{s}</span>
                          <span className="font-display font-bold tabular-nums text-navy">{vals[s] ?? "—"}</span>
                        </li>
                      ))}
                    </ul>
                    {!total && <p className="mt-3 text-[13px] text-navy-500">Belum ada tindak lanjut temuan yang dipublikasikan.</p>}
                  </>
                );
              })()}
            </CardBody>
          </Card>
        </div>
      </Band>

      {/* 8. KEGIATAN */}
      <Band>
        <SectionHeading eyebrow="Kegiatan & informasi" title="Penerapan SMI di BPSDMP" description="Kerja sama, sosialisasi, pelatihan, audit, dan tinjauan manajemen." action={<MoreLink to="/kegiatan">Semua kegiatan</MoreLink>} />
        {kegiatan.loading ? <Skeleton className="h-60 rounded-2xl" /> : kegiatan.rows.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {kegiatan.rows.slice(0, 3).map((g) => (
              <Link key={g.id} to="/kegiatan" className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="aspect-[16/9] max-w-full"><FotoKegiatan g={g} /></div>
                <div className="p-5">
                  <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-teal">{g.kategori} · {fmtDate(g.tanggal)}</div>
                  <div className="mt-1.5 line-clamp-2 font-display text-[16px] font-bold leading-snug text-navy">{g.judul}</div>
                  <p className="mt-2 line-clamp-3 text-[14px] leading-6 text-navy-500">{g.ringkasan}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">Selengkapnya <ArrowRight className="size-3.5" /></span>
                </div>
              </Link>
            ))}
          </div>
        ) : <PendingContent title="Belum ada kegiatan yang dipublikasikan" description="Kartu kegiatan beserta foto dan dokumentasinya tampil setelah administrator mempublikasikan kegiatan SMI." table={PORTAL_TABLES.kegiatan} />}
      </Band>
    </AppShell>
  );
}
