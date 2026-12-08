import type { Role } from "@/config/roles";

export type StatusLaporan = "draft" | "diajukan" | "perlu_perbaikan" | "terverifikasi" | "lainnya";

/** Status ketercapaian sebuah nilai terhadap target. */
export type StatusCapaian = "memenuhi" | "mendekati" | "dibawah" | "nodata" | "na";

export type JenisIndikator = "persentase" | "indeks" | "nilai";
export type ArahTarget = "naik" | "turun";

export interface Unit {
  id: string;
  kode: string;
  nama: string;
  singkatan: string;
  urutan: number;
}

export interface Sasaran {
  id: string;
  nomor: number;
  nama: string;
  target: number | null;
  targetLabel: string;
  satuan: string;
  rumus: string;
  periode: string;
  jenis: JenisIndikator;
  arah: ArahTarget;
  standar: string;
  /** Kelompok tematik resmi bila tersedia di basis data. */
  kelompok: string;
}

export interface Kontribusi {
  sasaranId: string;
  unitId: string;
}

export interface Realisasi {
  id: string;
  sasaranId: string;
  unitId: string;
  tahun: number;
  bulan: number;
  pembilang: number | null;
  penyebut: number | null;
  nilaiIndeks: number | null;
  realisasiDb: number | null;
  status: StatusLaporan;
  statusRaw: string;
  kendala: string;
  analisis: string;
  tindakLanjut: string;
  batasWaktu: string | null;
  /** null = kolom status penyelesaian tidak tersedia di basis data. */
  statusTindakLanjut: "selesai" | "belum" | null;
  catatanVerifikator: string;
  diajukanPada: string | null;
  diverifikasiPada: string | null;
  updatedAt: string | null;
}

export interface Bukti {
  id: string;
  realisasiId: string;
  namaFile: string;
  path: string;
  ukuran: number | null;
  tipe: string;
  keterangan: string;
  createdAt: string | null;
}

export interface Profil {
  id: string;
  nama: string;
  email: string;
  peran: Role;
  unitId: string | null;
  aktif: boolean;
  jabatan: string;
}

export interface Dataset {
  units: Unit[];
  sasaran: Sasaran[];
  kontribusi: Kontribusi[];
  realisasi: Realisasi[];
  bukti: Bukti[];
  /** true bila kolom status penyelesaian tindak lanjut ditemukan. */
  hasStatusTindakLanjut: boolean;
  loadedAt: string;
  /** "publik" = dibaca pengunjung tanpa login (hanya data terverifikasi yang dipublikasikan). */
  scope: "publik" | "internal";
  /** false bila view publikasi capaian belum tersedia atau tidak dapat dibaca. */
  publikasiAktif: boolean;
  pesanPublikasi?: string;
  /** true bila berisi DATA SIMULASI pratinjau (bukan data operasional). */
  simulasi?: boolean;
}

export interface Filters {
  tahun: number;
  /** 1–12. Data dibaca sebagai posisi s.d. bulan ini. */
  bulan: number;
  unitId: string | "all";
  includeUnverified: boolean;
}

export interface DraftInput {
  id?: string;
  sasaranId: string;
  unitId: string;
  tahun: number;
  bulan: number;
  pembilang: number | null;
  penyebut: number | null;
  nilaiIndeks: number | null;
  realisasiManual: number | null;
  kendala: string;
  analisis: string;
  tindakLanjut: string;
  batasWaktu: string | null;
}
