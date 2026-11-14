// Editorial copy for the market landing pages:
//   /properties/<market>/  — "Villas for sale in Koh Samui"
//   /rentals/<market>/     — "Villas for rent in Koh Samui"
//
// Counts and prices are NOT written here — the page computes them from the live
// listings at build time, so this copy never goes stale when stock changes.
// Legal statements mirror the Buying Guide (components/react/BuyingGuide.tsx);
// if that guide changes, update the matching answers here.

export interface AreaNote {
  /** Locality names as they appear in listing `location` (first segment). */
  match: string[];
  name: string;
  body: string;
}

export interface MarketCopy {
  /** Hero image under /assets/imagery/. */
  hero?: string;
  sale?: {
    intro: string;
    /** Longer "about buying here" paragraphs shown under the grid. */
    about?: string[];
    faqs?: { q: string; a: string }[];
  };
  rent?: {
    intro: string;
    about?: string[];
    faqs?: { q: string; a: string }[];
  };
  areas?: AreaNote[];
}

const THAI_VILLA_OWNERSHIP =
  "Yes. Foreigners cannot own land freehold in Thailand, so a villa is typically structured as ownership of the building itself plus a 30-year lease on the land, registered at the Land Office. Thirty years is the legal maximum per term; renewal options are contractual rather than registered rights, so who the lessor is and how the renewal is drafted matters. Condominiums can be owned freehold in a foreigner's own name, within the 49% foreign quota of the building. An independent Thai lawyer should verify title and structure before any money moves.";

export const MARKET_COPY: Record<string, MarketCopy> = {
  "Koh Samui": {
    hero: "/assets/imagery/samui-card.jpg",
    sale: {
      intro:
        "Sea-view, beachfront and hillside villas for sale across Koh Samui — from Bophut and Choeng Mon in the north-east to the sunset coast at Taling Ngam. Every home is personally vetted for design, location and the numbers behind it.",
      about: [
        "Koh Samui is Thailand's second-largest island and the one most of our buyers end up choosing: an international airport ten to twenty minutes from the main villa areas, international schools and hospitals, and a rental season that runs most of the year. The ring road makes almost everywhere reachable within forty-five minutes, so the real decision is less which coast and more which kind of life — a walk to dinner in Fisherman's Village, or a hillside with nothing in front of you but the Gulf.",
        "The villas here are a mix of move-in-ready homes and off-plan projects from developers we have checked ourselves — title, building permits, track record. Prices are listed in US dollars for comparison; hover any price to see the original Thai baht figure.",
      ],
      faqs: [
        { q: "Can foreigners buy a villa in Koh Samui?", a: THAI_VILLA_OWNERSHIP },
        {
          q: "Which areas of Koh Samui are best for buying a villa?",
          a: "It depends on how you plan to use the home. Bophut, Choeng Mon and Plai Laem in the north-east are closest to the airport, restaurants and international schools, and rent well. Chaweng Noi and Lamai sit on the east coast near the island's two largest beaches. Maenam and Bang Por on the north coast are quieter, with views across to Koh Phangan. Taling Ngam and the south-west are the most secluded, facing the sunset.",
        },
        {
          q: "Should I buy off-plan or a move-in-ready villa?",
          a: "Off-plan villas are usually priced below completed homes and paid in stages tied to construction milestones, but you carry build risk — so the developer's licences, permits and track record need checking by an independent lawyer. A move-in-ready villa can be inspected as it stands and can start earning rental income straight away.",
        },
        {
          q: "What is the buying process in Thailand?",
          a: "A reservation agreement and deposit take the property off the market while an independent lawyer carries out due diligence on the title deed, access and building permits — normally one to four weeks. The sale and purchase agreement is then signed, funds are remitted from abroad in foreign currency, and the lease or title is registered at the Land Office on transfer day.",
        },
      ],
    },
    rent: {
      intro:
        "Private pool villas for rent across Koh Samui — beachfront estates, hillside sea-view homes and fully staffed retreats in Bophut, Plai Laem, Choeng Mon, Chaweng and the quiet west coast. Short stays, booked directly with us.",
      about: [
        "Renting a villa on Koh Samui gives you what a hotel can't: your own pool, your own kitchen and chef, and space for the whole family or group under one roof. Our collection runs from four-bedroom hillside homes to beachfront estates that sleep twenty or more, and many come fully staffed — each listing states exactly what is included.",
        "Tell us your dates and group size and we will confirm availability, then arrange the details around the stay — airport transfers, a private chef, the lot.",
      ],
      faqs: [
        {
          q: "When is the best time to rent a villa in Koh Samui?",
          a: "Koh Samui's weather runs on a different calendar from Phuket. The driest, calmest months are roughly January to September, with peak seasons over Christmas and New Year and again in July and August. The heaviest rain usually falls from October to early December.",
        },
        {
          q: "Which part of Koh Samui should I stay in?",
          a: "Bophut and Plai Laem suit families and groups who want restaurants and Fisherman's Village close by, and are only minutes from the airport. Choeng Mon has calm, swimmable beaches. Chaweng and Chaweng Noi are nearest the nightlife and the island's longest beach. Lipa Noi, Taling Ngam and Laem Sor on the west and south coasts are the quietest, with sunset views.",
        },
        {
          q: "Are the villas staffed?",
          a: "Many are. Larger villas typically come with a villa manager, housekeeping and a chef, while some are serviced with daily housekeeping only. Each listing states what is included, and we can arrange a private chef, drivers and childcare on request.",
        },
        {
          q: "How do I book a villa?",
          a: "Send us your dates and group size from any villa page, by email or WhatsApp. We confirm availability and the exact rate for your dates, then handle the booking and everything around it.",
        },
      ],
    },
    areas: [
      { match: ["Bophut", "Bang Rak"], name: "Bophut & Bang Rak", body: "Fisherman's Village, beach clubs and the island's best restaurants, ten minutes from the airport. The most consistently in-demand area for both living and renting." },
      { match: ["Choeng Mon", "Plai Laem", "Thongson Bay"], name: "Choeng Mon & Plai Laem", body: "The quiet north-east headland: calm swimmable bays, large sea-view plots and a short drive to both Chaweng and the airport." },
      { match: ["Chaweng", "Chaweng Noi", "Chaweng Hills", "North Chaweng"], name: "Chaweng & Chaweng Noi", body: "The island's longest beach and its main hub for shopping, hospitals and nightlife, with hillside villas looking down the east coast." },
      { match: ["Lamai"], name: "Lamai", body: "Samui's second-largest beach — more relaxed than Chaweng, with a proper town behind it and hillside homes facing sunrise." },
      { match: ["Maenam", "Mae Nam", "Bang Por", "Bang Po", "Ban Tai"], name: "Maenam & Bang Por", body: "The north coast: long quiet beaches, local seafood restaurants and views across the water to Koh Phangan." },
      { match: ["Taling Ngam", "Lipa Noi", "Nathon", "Laem Yai", "Laem Noi"], name: "Taling Ngam & the west coast", body: "The sunset side — the most secluded part of the island, facing the Five Islands and Ang Thong marine park." },
      { match: ["Laem Sor", "Laem Set", "Bang Kao", "Thong Krut", "Na Muang"], name: "The south coast", body: "Coconut groves and near-empty beaches at the island's southern tip, around twenty to thirty minutes from Lamai." },
    ],
  },
  Phuket: {
    hero: "/assets/imagery/phuket-card.jpg",
    sale: {
      intro:
        "Sea-view and pool villas for sale across Phuket — Layan, Bang Tao, Kamala and Surin on the west coast, and the quiet eastern capes at Yamu and Panwa. Every home is personally vetted for design, location and the numbers behind it.",
      about: [
        "Phuket is Thailand's largest island and its most established resort market: an international airport with direct long-haul flights, marinas, international schools and hospitals, and a road bridge to the mainland. That depth is why buyers who want to live here for much of the year — not only holiday — so often choose it.",
        "The island divides more sharply than most. The west coast has the beaches and the sunsets, and with them the highest prices and the strongest holiday rental demand. The east coast trades beaches for marinas and wide views over Phang Nga Bay, with more land for the money. Our Phuket collection is a mix of move-in-ready villas and off-plan projects from developers we have checked ourselves — title, building permits, track record.",
      ],
      faqs: [
        { q: "Can foreigners buy a villa in Phuket?", a: THAI_VILLA_OWNERSHIP },
        {
          q: "Which areas of Phuket are best for buying a villa?",
          a: "Layan and Bang Tao on the north-west coast are the most in-demand: long beaches, beach clubs and restaurants, around half an hour from the airport. Kamala and Surin, just to the south, are known for headland villas with open sea views. Nai Thon is a quiet beach close to the airport. Cape Yamu on the east coast and Cape Panwa and Ao Yon in the south-east are calmer, with bay views and easy access to the marinas and Phuket Town.",
        },
        {
          q: "Should I buy off-plan or a move-in-ready villa?",
          a: "Off-plan villas are usually priced below completed homes and paid in stages tied to construction milestones, but you carry build risk — so the developer's licences, permits and track record need checking by an independent lawyer. A move-in-ready villa can be inspected as it stands and can start earning rental income straight away.",
        },
        {
          q: "What is the buying process in Thailand?",
          a: "A reservation agreement and deposit take the property off the market while an independent lawyer carries out due diligence on the title deed, access and building permits — normally one to four weeks. The sale and purchase agreement is then signed, funds are remitted from abroad in foreign currency, and the lease or title is registered at the Land Office on transfer day.",
        },
      ],
    },
    rent: {
      intro:
        "Private pool villas for rent in Phuket — sea-view estates in Kamala, beachfront homes at Cape Yamu and Natai, and family villas around Bang Tao and Layan. Short stays, booked directly with us.",
      about: [
        "Renting a villa in Phuket gives you what a hotel can't: your own pool, your own kitchen and chef, and space for the whole family or group under one roof. Our collection runs from family pool villas near Bang Tao to headland estates above Kamala that sleep twenty or more, and many come fully staffed — each listing states exactly what is included.",
        "Tell us your dates and group size and we will confirm availability, then arrange the details around the stay — airport transfers, a private chef, the lot.",
      ],
      faqs: [
        {
          q: "When is the best time to rent a villa in Phuket?",
          a: "Phuket's dry season runs roughly from November to April, with the calmest seas and the highest demand from December to February — Christmas and New Year book out early. May to October is the green season: warm, with more rain and rougher sea on the west coast, and noticeably lower rates.",
        },
        {
          q: "Which part of Phuket should I stay in?",
          a: "Kamala and Surin suit groups who want a large sea-view villa within a short drive of beaches and restaurants. Bang Tao and Layan are the easiest for families, with a long beach, beach clubs and plenty of dining. Kata and Karon in the south-west have classic swimming beaches. Cape Yamu on the east coast and Natai, just north of the island, are the most private.",
        },
        {
          q: "Are the villas staffed?",
          a: "Many are. Larger villas typically come with a villa manager, housekeeping and a chef, while some are serviced with daily housekeeping only. Each listing states what is included, and we can arrange a private chef, drivers and childcare on request.",
        },
        {
          q: "How do I book a villa?",
          a: "Send us your dates and group size from any villa page, by email or WhatsApp. We confirm availability and the exact rate for your dates, then handle the booking and everything around it.",
        },
      ],
    },
    areas: [
      { match: ["Layan", "Bang Tao", "Laguna", "Choeng Thale"], name: "Layan & Bang Tao", body: "The north-west coast's long beach, lined with beach clubs and restaurants and backed by the Laguna lagoons. The island's most active villa market." },
      { match: ["Kamala", "Surin", "Kalim"], name: "Kamala & Surin", body: "Headland villas with open Andaman views and sunsets, a few minutes above two of the west coast's best-kept beaches." },
      { match: ["Nai Thon", "Naithon", "Natai"], name: "Nai Thon & Natai", body: "Quiet, uncrowded sand at the top of the island and just beyond the bridge — close to the airport, far from the crowds." },
      { match: ["Kata", "Kata Noi", "Karon"], name: "Kata & Karon", body: "The south-west's classic swimming beaches, with hillside homes looking straight out to sea." },
      { match: ["Cape Yamu", "Pa Khlok", "East Coast", "Ko Kaeo"], name: "Cape Yamu & the east coast", body: "Marinas and wide views across Phang Nga Bay — calmer and more private than the west, with larger plots." },
      { match: ["Cape Panwa", "Ao Yon", "Chalong"], name: "Cape Panwa & the south-east", body: "A sheltered peninsula near Phuket Town and Chalong pier, with calm bays and views to the offshore islands." },
    ],
  },
  Bangkok: {
    sale: {
      intro:
        "Condominiums for sale in Bangkok's most established neighbourhoods — Thonglor, Langsuan, Lumphini and the riverside.",
      faqs: [
        {
          q: "Can foreigners buy a condominium in Bangkok?",
          a: "Yes. Foreigners can own a condominium in their own name with full freehold title, as long as foreign ownership in the building stays within the 49% quota. Purchase funds must be transferred into Thailand in foreign currency and documented with a Foreign Exchange Transaction (FET) form from the receiving bank.",
        },
      ],
    },
  },
  Bali: {
    hero: "/assets/imagery/bali-card.jpg",
    sale: {
      intro:
        "Villas for sale in Bali — Pererenan, Umalas, Uluwatu and the island's quieter west coast. Every listing personally vetted for design, location and the numbers behind it.",
    },
    rent: {
      intro:
        "Private villas for rent in Bali — Canggu, Seminyak, Uluwatu, Ubud and beyond. The same calibre of home we sell, available for short stays.",
    },
  },
  Dubai: {
    sale: {
      intro:
        "Apartments and residences for sale in Dubai — Palm Jumeirah, Downtown and the city's established waterfront addresses.",
    },
  },
  Lombok: {
    hero: "/assets/imagery/rental-lombok-twinwing.jpg",
    rent: {
      intro:
        "Private villas for rent in Lombok — hillside and beachfront homes on the island's quiet south and south-west coasts, a short flight from Bali.",
    },
  },
};
