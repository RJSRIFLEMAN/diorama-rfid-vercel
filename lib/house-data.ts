/**
 * DATA ENAM RUMAH ADAT — single source of truth untuk website.
 * Harus identik dengan SlotConfig di firmware ESP32 (slot, id, UID).
 * Ubah teks edukatif di sini saja; seluruh UI membaca dari file ini.
 */

export type HouseId = "jateng" | "jakarta" | "bali" | "batak" | "papua" | "aceh";
export type SlotId = 1 | 2 | 3 | 4 | 5 | 6;

export interface HousePalette {
  roof: string;
  roofDark: string;
  wall: string;
  accent: string;
  base: string;
  sky: string;
}

export interface House {
  id: HouseId;
  slotId: SlotId;
  name: string;
  /** Teks daerah asal untuk tampilan (sesuai tabel proyek). */
  origin: string;
  uid: string;
  fact: string;
  /** Petunjuk visual lembut saat rumah salah ditempatkan. */
  hint: string;
  palette: HousePalette;
}

export const SLOT_COUNT = 6;

export const HOUSES: readonly House[] = [
  {
    id: "jateng",
    slotId: 1,
    name: "Rumah Joglo",
    origin: "Jawa Tengah",
    uid: "07B36A05",
    fact: "Rumah tradisional dengan atap khas berbentuk tinggi dan bagian tengah yang disebut pendopo. Rumah ini sering digunakan untuk berkumpul bersama keluarga dan masyarakat.",
    hint: "Cari rumah dengan atap tinggi dan pendopo di bagian tengah.",
    palette: { roof: "#C99A74", roofDark: "#A87C5A", wall: "#F3E4CB", accent: "#8DB596", base: "#D8C4A2", sky: "#E3F0EE" },
  },
  {
    id: "jakarta",
    slotId: 2,
    name: "Rumah Kebaya",
    origin: "Jakarta",
    uid: "63088105",
    fact: "Rumah tradisional Betawi dengan bentuk atap menyerupai lipatan kebaya. Rumah ini memiliki teras yang menjadi tempat menerima tamu.",
    hint: "Cari rumah dengan atap berlipat dan teras di depan.",
    palette: { roof: "#E0A58A", roofDark: "#C4876B", wall: "#FBF1E0", accent: "#7FB7B0", base: "#E5D3B4", sky: "#E8F0F7" },
  },
  {
    id: "bali",
    slotId: 3,
    name: "Rumah Adat Bali",
    origin: "Bali",
    uid: "42CD8005",
    fact: "Rumah tradisional Bali memiliki beberapa bangunan dalam satu area dengan tata letak yang memperhatikan tradisi dan lingkungan.",
    hint: "Cari beberapa bangunan kecil dalam satu halaman dengan gerbang.",
    palette: { roof: "#B9A58A", roofDark: "#9A8668", wall: "#E9D9BD", accent: "#E6B880", base: "#D5C3A1", sky: "#E6F1EA" },
  },
  {
    id: "batak",
    slotId: 4,
    name: "Rumah Bolon",
    origin: "Sumatera Utara (Batak)",
    uid: "91477F05",
    fact: "Rumah tradisional masyarakat Batak dengan bentuk atap besar yang khas dan struktur rumah panggung.",
    hint: "Cari rumah panggung dengan atap besar yang melengkung.",
    palette: { roof: "#B8876B", roofDark: "#96694F", wall: "#EAD3B0", accent: "#86B3C7", base: "#CDB791", sky: "#EAF1F6" },
  },
  {
    id: "papua",
    slotId: 5,
    name: "Honai",
    origin: "Papua",
    uid: "02E07F05",
    fact: "Rumah tradisional masyarakat Papua dengan bentuk bulat dan atap menyerupai kubah. Bentuknya membantu menjaga kehangatan di daerah pegunungan.",
    hint: "Cari rumah bulat kecil dengan atap seperti kubah.",
    palette: { roof: "#D6B77E", roofDark: "#B89A60", wall: "#E8D5B2", accent: "#9CC0A4", base: "#D2C09D", sky: "#E7F0F0" },
  },
  {
    id: "aceh",
    slotId: 6,
    name: "Rumoh Aceh",
    origin: "Aceh",
    uid: "67C97F05",
    fact: "Rumah tradisional berbentuk panggung dengan tiang-tiang kayu. Bentuknya membantu menghadapi kondisi lingkungan dan genangan air.",
    hint: "Cari rumah panggung dengan banyak tiang kayu di bawahnya.",
    palette: { roof: "#C7907A", roofDark: "#A8725D", wall: "#F0DFC2", accent: "#E4B97E", base: "#D6C4A2", sky: "#E9EFF6" },
  },
] as const;

export const HOUSE_BY_ID: Readonly<Record<HouseId, House>> = Object.fromEntries(
  HOUSES.map((h) => [h.id, h]),
) as Record<HouseId, House>;

export const HOUSE_BY_SLOT: Readonly<Record<number, House>> = Object.fromEntries(
  HOUSES.map((h) => [h.slotId, h]),
) as Record<number, House>;

export function getHouseBySlot(slotId: number): House | undefined {
  return HOUSE_BY_SLOT[slotId];
}

export function getHouseByUid(uid: string | null | undefined): House | undefined {
  if (!uid) return undefined;
  const key = uid.toUpperCase();
  return HOUSES.find((h) => h.uid === key);
}

/** Teks umpan balik ramah anak. Tidak ada hukuman, skor, atau hitung mundur. */
export const FEEDBACK_TEXT = {
  correctTitle: "Halo! Benar sekali!",
  correctClosing: "Hebat, kamu berhasil!",
  wrongTitle: "Belum tepat, tidak apa-apa. Yuk coba lagi.",
  emptyTitle: "Yuk, pasang rumah adat di tempatnya.",
  celebrationTitle: "Hebat! Semua Rumah Adat Berhasil Ditemukan!",
  celebrationBody: "Kamu sudah mengenal enam rumah adat Indonesia. Terima kasih sudah belajar bersama!",
  playAgain: "Main Lagi",
} as const;

export function correctMessage(house: House): string {
  return `Ini adalah ${house.name} dari ${house.origin}.`;
}
