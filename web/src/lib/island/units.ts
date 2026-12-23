// Unit types shown under a development's 3D card: a typical floor plan and the lowest price still on the list.
export type UnitType = {
  name: string;
  size: string;
  plan: string;
  freehold?: string;
  leasehold?: string;
  // Replaces the freehold and leasehold lines when a development needs its own wording.
  lines?: string[];
};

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
  // ETRO sales sheets for B202 and B301 (leasehold list prices); freehold is the leasehold price plus 10%.
  "etro-residences-phuket-gardens-of-eden": {
    note: "Two units on offer in Building B, each with one parking space. Prices in THB. Freehold is 10% above leasehold.",
    types: [
      {
        name: "B202 · Residence",
        size: "221 m² · level 2",
        plan: "/assets/listings/etro-residences/plan-b202.jpg",
        lines: ["3 bedrooms · beach-facing terrace", "Leasehold ฿183.43M", "Freehold ฿201.77M"],
      },
      {
        name: "B301 · Penthouse",
        size: "438 m² · level 3 + rooftop",
        plan: "/assets/listings/etro-residences/plan-b301.jpg",
        lines: ["3 bedrooms · private rooftop pool", "Leasehold ฿363.54M", "Freehold ฿399.89M"],
      },
    ],
  },
  // Villa Peninsula brochure, pp. 9–13: typical plans, areas and list prices per villa type.
  "plai-laem-beachside-seaview-2-3bed-pool-villas": {
    note: "Brochure plans and list prices in THB. 30-year registered lease. Completion Q4 2027.",
    types: [
      {
        name: "Sea view 2 bed",
        size: "187 m² · land 300 m²",
        plan: "/assets/imagery/peninsula-seaview-2bed-plan.jpg",
        lines: ["Villas 6 & 7 · ฿12.99M each", "Sea view, beach access · single level"],
      },
      {
        name: "Sea view 3 bed",
        size: "241 m² · land 260 m²",
        plan: "/assets/imagery/peninsula-seaview-3bed-plan.jpg",
        lines: ["Villas 8 & 9 · ฿16.49M each", "Sea view, beach access · two levels"],
      },
      {
        name: "2nd row 2 bed",
        size: "168 m² · land 300 m²",
        plan: "/assets/imagery/peninsula-second-2bed-plan.jpg",
        lines: ["Villas 4 & 5 · ฿9.99M each", "Beachfront second row · single level"],
      },
      {
        name: "Beachfront 2 bed",
        size: "181 m² · land 320 m²",
        plan: "/assets/imagery/peninsula-front-2bed-plan.jpg",
        lines: ["Villa 2 · sold (listed ฿15.99M)", "Beachfront first row · single level"],
      },
      {
        name: "Beachfront 3 bed",
        size: "217 m² · land 345 m²",
        plan: "/assets/imagery/peninsula-front-3bed-plan.jpg",
        lines: ["Villas 1 & 3 · sold (listed ฿19.99M)", "Beachfront first row · single level"],
      },
    ],
  },
};
