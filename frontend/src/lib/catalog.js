import {
  Briefcase,
  Calculator,
  Clock,
  Code2,
  Eye,
  Factory,
  GraduationCap,
  Handshake,
  Megaphone,
  Palette,
  Sparkles,
  Stethoscope,
  Truck,
  UtensilsCrossed,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export const CATEGORY_META = {
  "IT va dasturlash": { icon: Code2, color: "#2f54eb", soft: "#eef2ff" },
  "Marketing va SMM": { icon: Megaphone, color: "#c2410c", soft: "#fff2e8" },
  "Sotuv va mijozlar bilan ishlash": { icon: Handshake, color: "#0f766e", soft: "#e6f7f4" },
  "Moliya va buxgalteriya": { icon: Calculator, color: "#0e7a4b", soft: "#e7f7ee" },
  "Ta'lim va repetitorlik": { icon: GraduationCap, color: "#6d28d9", soft: "#f3edff" },
  "Dizayn va kreativ": { icon: Palette, color: "#be185d", soft: "#fdeef5" },
  "Logistika va yetkazib berish": { icon: Truck, color: "#0369a1", soft: "#e7f4fd" },
  "Muhandislik va ishlab chiqarish": { icon: Factory, color: "#475569", soft: "#eef1f6" },
  "Tibbiyot va sog'liqni saqlash": { icon: Stethoscope, color: "#dc2626", soft: "#fdeeee" },
  "Xizmat ko'rsatish va restoran": { icon: UtensilsCrossed, color: "#b45309", soft: "#fff5e0" },
  "Ma'muriyat va ofis": { icon: Briefcase, color: "#1d4ed8", soft: "#eaf1ff" },
  Boshqa: { icon: Sparkles, color: "#7c3aed", soft: "#f3edff" },
};

export function categoryMeta(name) {
  return CATEGORY_META[name] || CATEGORY_META["Boshqa"];
}

export const STATUS_META = {
  new: {
    label: "Yangi",
    className: "badge badge-blue",
    icon: Sparkles,
    hint: "Ariza yuborilgan, ish beruvchi hali ko'rib chiqmagan.",
  },
  reviewed: {
    label: "Ko'rib chiqilgan",
    className: "badge badge-amber",
    icon: Eye,
    hint: "Ish beruvchi arizangiz bilan tanishib chiqdi.",
  },
  accepted: {
    label: "Qabul qilingan",
    className: "badge badge-green",
    icon: CheckCircle2,
    hint: "Tabriklaymiz! Ish beruvchi sizni tanladi.",
  },
  rejected: {
    label: "Rad etilgan",
    className: "badge badge-red",
    icon: XCircle,
    hint: "Bu safar mos kelmadi — boshqa e'lonlarga ham ariza yuborib ko'ring.",
  },
  closed: {
    label: "Yopilgan",
    className: "badge badge-gray",
    icon: Clock,
    hint: "Bu e'lon bo'yicha arizalar qabul qilish yakunlangan.",
  },
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Eng yangi e'lonlar" },
  { value: "salary_desc", label: "Maosh: yuqoridan pastga" },
  { value: "salary_asc", label: "Maosh: pastdan yuqoriga" },
];

export const SALARY_FILTER_OPTIONS = [
  { value: "", label: "Farqi yo'q" },
  { value: "3000000", label: "3 mln so'mdan yuqori" },
  { value: "5000000", label: "5 mln so'mdan yuqori" },
  { value: "10000000", label: "10 mln so'mdan yuqori" },
  { value: "15000000", label: "15 mln so'mdan yuqori" },
];

export const POPULAR_SEARCHES = ["Dasturchi", "SMM", "Buxgalter", "O'qituvchi", "Haydovchi"];
