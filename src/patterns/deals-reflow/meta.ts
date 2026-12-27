import type { PatternMeta } from "@/patterns/types";

export const meta = {
  slug: "deals-reflow",
  name: "Deals Reflow",
  problem:
    "A table squeezed into a narrower space either scrolls sideways or snaps to a different layout, and people lose the row they were reading.",
  category: "layout",
  domains: ["dashboard", "productivity"],
  tags: ["table", "resize", "responsive", "stagger"],
  difficulty: "advanced",
  keyboard: true,
  touch: false,
  reducedMotion: true,
  responsive: true,
  featured: false,
  dependencies: ["motion", "lucide-react"],
  stage: "wide",
  added: "2026-12-27",
  status: "stable",
} as const satisfies PatternMeta;

export default meta;
