import {
  BriefcaseBusiness,
  BadgeCheck,
  HandHeart,
  HeartPulse,
  House,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";

export const categoryIcons: Record<string, LucideIcon> = {
  business: BriefcaseBusiness,
  "civil-registry": BadgeCheck,
  taxation: ReceiptText,
  health: HeartPulse,
  social: HandHeart,
  barangay: House,
};
