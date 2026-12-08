/**
 * SUMBER DATA PRATINJAU DESAIN — hanya untuk melihat tampilan tanpa koneksi Supabase.
 * Definisi sasaran mengikuti PM.SMI.L3.2026 dan pemetaan unit mengikuti PEMETAAN_KONTRIBUSI.
 * Secara bawaan TIDAK ada realisasi (keadaan "Belum dilaporkan"). Realisasi hanya dibuat bila
 * pengguna menyalakan DATA SIMULASI, dan seluruh tampilan diberi label DATA SIMULASI.
 * Mode ini hanya aktif bila VITE_ENABLE_DESIGN_PREVIEW=true dan tidak dapat menulis data.
 */
import type { AuthApi, DataSource } from "./dataSource";
import { PreviewWriteError } from "./dataSource";
import type { Bukti, Dataset, Kontribusi, Profil, Realisasi, Sasaran, Unit } from "@/types/domain";
import type { Role } from "@/config/roles";
import { shortUnitName } from "./normalize";
import { SASARAN_RESMI } from "@/content/resmi/dokumen";
import { PEMETAAN_KONTRIBUSI, SEMUA } from "@/content/resmi/pemetaan";

/** Nama dan kode unit pratinjau. Kode Sekretariat di basis data dapat berbeda. */
const UNITS: [string, string][] = [
  ["SEKRETARIAT", "Sekretariat BPSDMP"],
  ["PUS01", "Pusat Pengembangan Kompetensi Aparatur Perdagangan (Pusbangkom)"],
  ["PUS02", "Pusat Pembinaan Jabatan Fungsional Perdagangan (Pusbin)"],
  ["PUS03", "Pusat Pengembangan SDM Ekspor dan Jasa Perdagangan (PPEJP)"],
  ["BAL01", "Balai Pengembangan Kompetensi Perdagangan Padang"],
  ["BAL02", "Balai Pengembangan Kompetensi Perdagangan Yogyakarta"],
  ["BAL03", "Balai Pengembangan Kompetensi Perdagangan Makassar"],
  ["BAL04", "Balai Pelatihan Aparatur Metrologi dan Mutu (BPAMM)"],
  ["BAL05", "Balai Pelatihan Sumber Daya Manusia Metrologi, Mutu, dan Jasa Perdagangan (BPMJP)"],
  ["AKMET", "Akademi Metrologi dan Instrumentasi (Akmet)"],
];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PREVIEW_YEAR = 2026;

const STANDAR_KELOMPOK: Record<string, string> = {
  "Sasaran mutu": "SNI ISO 9001:2015",
  "Sasaran anti penyuapan": "SNI ISO 37001:2025",
  "Sasaran organisasi pendidikan": "SNI ISO 21001:2025",
};
const PREVIEW_LAST_MONTH = 9;

function build(): Dataset {
  const rand = rng(20261022);
  const units: Unit[] = UNITS.map(([kode, nama], i) => ({
    id: `u${i + 1}`, kode, nama, singkatan: shortUnitName(nama), urutan: i + 1,
  }));

  const sasaran: Sasaran[] = Array.from({ length: 18 }, (_, i) => {
    const nomor = i + 1;
    const r = SASARAN_RESMI[i];
    const indeks = r.jenis === "indeks";
    rand();
    return {
      id: `s${nomor}`,
      nomor,
      nama: r.nama,
      target: r.target,
      targetLabel: r.targetLabel,
      satuan: indeks ? "indeks" : "%",
      // PM.SMI.L3.2026 tidak memuat rumus dan periode; keduanya dibaca dari sasaran_smi pada website mandiri.
      rumus: "",
      periode: "",
      jenis: indeks ? "indeks" : "persentase",
      arah: "naik",
      standar: STANDAR_KELOMPOK[r.kelompok] ?? "",
      kelompok: "",
    };
  });

  // Pemetaan kontribusi sesuai ketetapan; tidak ada perkalian seluruh unit × seluruh sasaran.
  const kontribusi: Kontribusi[] = [];
  sasaran.forEach((s) => {
    const m = PEMETAAN_KONTRIBUSI[s.nomor];
    units.forEach((u) => { if (m === SEMUA || m.includes(u.kode)) kontribusi.push({ sasaranId: s.id, unitId: u.id }); });
  });

  const realisasi: Realisasi[] = [];
  let id = 1;
  for (const k of kontribusi) {
    const s = sasaran.find((x) => x.id === k.sasaranId)!;
    const skill = 0.95 + rand() * 0.16;
    for (let bulan = 1; bulan <= PREVIEW_LAST_MONTH + 1; bulan++) {
      if (rand() < 0.06) continue;
      const drift = 0.94 + bulan * 0.009 + (rand() - 0.5) * 0.08;
      let pembilang: number | null = null, penyebut: number | null = null, nilaiIndeks: number | null = null, value: number;
      if (s.jenis === "indeks") {
        nilaiIndeks = Math.min(4, +((s.target as number) * skill * drift).toFixed(2));
        value = nilaiIndeks;
      } else {
        penyebut = 20 + Math.floor(rand() * 80);
        pembilang = Math.min(penyebut, Math.round(penyebut * Math.min(1, ((s.target as number) / 100) * skill * drift)));
        value = +((pembilang / penyebut) * 100).toFixed(2);
      }
      const isLast = bulan === PREVIEW_LAST_MONTH + 1;
      const r = rand();
      const status: Realisasi["status"] = isLast
        ? r < 0.45 ? "diajukan" : r < 0.75 ? "draft" : "perlu_perbaikan"
        : bulan === PREVIEW_LAST_MONTH && r < 0.25 ? "diajukan" : "terverifikasi";
      const met = value >= (s.target as number);
      const needsTL = !met && (bulan >= PREVIEW_LAST_MONTH - 2 || rand() < 0.15);
      const due = new Date(PREVIEW_YEAR, bulan + 1, needsTL ? 10 + Math.floor(rand() * 50) : 1);
      realisasi.push({
        id: `r${id++}`,
        sasaranId: s.id,
        unitId: k.unitId,
        tahun: PREVIEW_YEAR,
        bulan,
        pembilang, penyebut, nilaiIndeks,
        realisasiDb: value,
        status,
        statusRaw: status,
        kendala: needsTL ? "[SIMULASI] Contoh kendala untuk menguji tampilan." : "",
        analisis: needsTL ? "[SIMULASI] Contoh analisis penyebab." : "",
        tindakLanjut: needsTL ? "[SIMULASI] Contoh rencana tindak lanjut." : "",
        batasWaktu: needsTL ? due.toISOString().slice(0, 10) : null,
        statusTindakLanjut: null,
        catatanVerifikator: status === "perlu_perbaikan" ? "[SIMULASI] Contoh catatan verifikator." : status === "terverifikasi" ? "[SIMULASI] Contoh catatan verifikasi." : "",
        diajukanPada: status !== "draft" ? new Date(PREVIEW_YEAR, bulan, 3).toISOString() : null,
        diverifikasiPada: status === "terverifikasi" ? new Date(PREVIEW_YEAR, bulan, 8).toISOString() : null,
        updatedAt: new Date(PREVIEW_YEAR, Math.min(bulan, 9), Math.min(21, 3 + bulan)).toISOString(),
      });
    }
  }

  const bukti: Bukti[] = realisasi
    .filter((r) => r.status !== "draft" && rand() < 0.7)
    .map((r, i) => ({
      id: `b${i + 1}`,
      realisasiId: r.id,
      namaFile: `contoh-bukti-${r.id}.pdf`,
      path: `ilustrasi/${r.id}.pdf`,
      ukuran: 120000 + Math.floor(rand() * 900000),
      tipe: "application/pdf",
      keterangan: "Berkas ilustrasi",
      createdAt: r.diajukanPada,
    }));

  return {
    units, sasaran, kontribusi, realisasi, bukti, hasStatusTindakLanjut: false, loadedAt: new Date().toISOString(),
    scope: "internal", publikasiAktif: true, simulasi: true,
  };
}

let cache: Dataset | null = null;

/** Bawaan: tanpa realisasi ("Belum dilaporkan"). DATA SIMULASI hanya bila dinyalakan pengguna. */
let sampleOn = false;
export const previewSample = {
  get: () => sampleOn,
  set: (v: boolean) => { sampleOn = v; },
};

function withSample(d: Dataset): Dataset {
  return sampleOn ? d : { ...d, realisasi: [], bukti: [], simulasi: false };
}

export const previewSource: DataSource = {
  kind: "preview",
  async loadDataset() {
    await new Promise((r) => setTimeout(r, 350));
    cache ??= build();
    return withSample(cache);
  },
  async loadPublicDataset() {
    await new Promise((r) => setTimeout(r, 350));
    cache ??= build();
    const d = withSample(cache);
    return {
      ...d,
      scope: "publik",
      bukti: [],
      realisasi: d.realisasi
        .filter((r) => r.status === "terverifikasi")
        .map((r) => ({ ...r, kendala: "", analisis: "", tindakLanjut: "", catatanVerifikator: "", batasWaktu: null })),
    };
  },
  async saveDraft() { throw new PreviewWriteError(); },
  async submit() { throw new PreviewWriteError(); },
  async verify() { throw new PreviewWriteError(); },
  async uploadBukti() { throw new PreviewWriteError(); },
  async signedUrl() { throw new Error("Berkas ilustrasi tidak memiliki isi. Pada website mandiri, tautan dibuat dari penyimpanan privat Supabase."); },
};

export const PREVIEW_PERIOD = { tahun: PREVIEW_YEAR, bulan: PREVIEW_LAST_MONTH + 1 };

let previewProfile: Profil | null = null;
const listeners = new Set<() => void>();

export const previewAuth: AuthApi & { signInAs(role: Role): Profil } = {
  signInAs(role) {
    previewProfile = {
      id: "preview",
      nama: role === "pic_unit" ? "PIC Unit (simulasi)" : role === "verifikator" ? "Verifikator (simulasi)" : "Administrator (simulasi)",
      email: "pratinjau@contoh.go.id",
      peran: role,
      unitId: role === "pic_unit" || role === "pimpinan_unit" ? "u5" : null,
      aktif: true,
      jabatan: "",
    };
    listeners.forEach((l) => l());
    return previewProfile;
  },
  async signIn() { throw new Error("Pada mode pratinjau desain, gunakan akun uji pratinjau."); },
  async signOut() { previewProfile = null; listeners.forEach((l) => l()); },
  async currentProfile() { return previewProfile; },
  onChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
};
