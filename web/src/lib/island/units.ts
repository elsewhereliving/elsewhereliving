// Unit types shown under a development's 3D card: a typical floor plan and the lowest price still on the list.
export type UnitType = { name: string; size: string; plan: string; freehold?: string; leasehold?: string };

export const unitTypes: Record<string, { note: string; types: UnitType[] }> = {
  // Typical layouts STU2-L, 1B2-L, 1BP1-R and 2B2-R from the sales kit; prices from the Buildings A & C list of 11 December 2026.
  "the-astra-samui-bophut": {
    note: "Typical layouts. Prices in THB for available units in Buildings A and C, fully furnished, as of 11 Dec 2026.",
    types: [
      { name: "Studio", size: "≈ 26 m²", plan: "/assets/imagery/astra-studio-plan.jpg", leasehold: "฿3.43M" },
      {
        name: "1 Bedroom",
        size: "34–37 m²",
        plan: "/assets/imagery/astra-1bed-plan.jpg",
        freehold: "฿4.90M",
        leasehold: "฿4.55M",
      },
      {
        name: "1 Bedroom Plus",
        size: "40–49 m²",
        plan: "/assets/imagery/astra-1bed-plus-plan.jpg",
        freehold: "฿5.62M",
        leasehold: "฿5.21M",
      },
      {
        name: "2 Bedroom",
        size: "62–74 m²",
        plan: "/assets/imagery/astra-2bed-plan.jpg",
        freehold: "฿9.32M",
        leasehold: "฿8.65M",
      },
    ],
  },
};
