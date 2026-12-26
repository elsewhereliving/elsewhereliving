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
  "Yes. Foreigners cannot own land freehold in Thailand, so a villa is typically structured as ownership of the building itself plus a 30-year lease on the land, registered at the Land Office. Thirty years is the legal maximum per term; renewals agreed and prepaid in advance have been ruled void by the Supreme Court, so any renewal is a new agreement when the term ends. Condominiums can be owned freehold in a foreigner's own name, within the 49% foreign quota of the building. An independent Thai lawyer should verify title and structure before any money moves.";

const INDONESIA_VILLA_OWNERSHIP =
  "Yes. Freehold land in Indonesia is reserved for Indonesian citizens, so nearly every foreign-owned villa in Bali is held leasehold: a notarised lease of typically 25 to 30 years, with extension terms negotiated and priced up front. Foreigners holding an Indonesian residence permit (KITAS or KITAP) can instead hold a registered right-to-use title (hak pakai) over one home in their own name, and a foreign-owned company (PT PMA) can hold building rights for a genuine rental business. An independent lawyer and notary should verify the land certificate, zoning and permits before any money moves.";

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
        "Private pool villas for sale in Bali — Pererenan, Umalas and Kedungu on the south-west coast, and the clifftops of Uluwatu. Every home is personally vetted for design, location and the numbers behind it.",
      about: [
        "Bali is the most established villa market in Indonesia and one of the most visited islands in Asia: an international airport with direct flights across the region, international schools, good private hospitals and a restaurant and wellness scene few resort destinations can match. Visitors arrive in every month of the year, which is why so many of our buyers here want a home that earns when they are not using it.",
        "Most foreign-owned villas in Bali are held leasehold, so the years left on the lease, the extension terms and the zoning of the land matter as much as the house itself. Our Bali collection is made up of villas we have checked ourselves — land certificate, zoning, building permits and rental licence — and each listing states whether it is leasehold or freehold. Prices are listed in US dollars for comparison.",
      ],
      faqs: [
        { q: "Can foreigners buy a villa in Bali?", a: INDONESIA_VILLA_OWNERSHIP },
        {
          q: "Which areas of Bali are best for buying a villa?",
          a: "It depends on how you plan to use the home. Canggu and Berawa are the busiest, with surf beaches, cafés and beach clubs, and the strongest short-stay demand. Pererenan, next door, is quieter and greener, with rice fields running down to the beach. Umalas sits between Seminyak and Canggu and suits year-round living — residential lanes, close to schools and restaurants. Kedungu and Seseh, further up the west coast, are less developed and priced below Canggu. Uluwatu and the Bukit peninsula in the south have clifftop sea views and world-class surf, and Ubud in the central hills is the choice for jungle, rice terraces and cooler air.",
        },
        {
          q: "Should I buy leasehold or freehold in Bali?",
          a: "Leasehold is the standard route for foreign buyers: a notarised lease of typically 25 to 30 years, with extension terms negotiated and priced up front. What matters most is how the extension price is fixed — a formula agreed now is far safer than \"market rate\" at renewal — and whether you can sublet and sell the remaining term freely. Freehold land is reserved for Indonesian citizens, so a foreigner buying a freehold-titled villa needs a different legal structure, such as a right-to-use title or a foreign-owned company. Putting freehold in an Indonesian citizen's name on your behalf is void under Indonesian law, and we will not structure a purchase that way.",
        },
        {
          q: "Can I rent out my villa in Bali?",
          a: "Yes, if the land is zoned for it and the villa is licensed. Short-term rental legally requires a tourism-zone location, a pondok wisata (or hotel) licence attached to the property and a local tax number. Rental income is taxed in Indonesia, and professional management typically runs 15 to 20% of revenue. We map the zoning of every listing before it reaches you.",
        },
        {
          q: "What is the buying process in Bali?",
          a: "A letter of intent and a small booking fee, held by the notary, take the villa off the market. The notary and an independent lawyer then verify the land certificate, the seller's ownership, the zoning and the building permits — normally two to three weeks. The lease or sale deed is drafted bilingually by a licensed notary, both parties sign before the notary, and the lease or transfer is then recorded with the land office before handover.",
        },
      ],
    },
    rent: {
      intro:
        "Private pool villas for rent in Bali — beachfront estates in Pererenan, family villas in Canggu and Seminyak, clifftop homes in Uluwatu and jungle retreats near Ubud. Short stays, booked directly with us.",
      about: [
        "Renting a villa in Bali gives you what a hotel can't: your own pool, your own kitchen and chef, and space for the whole family or group under one roof. Our collection runs from three-bedroom pool villas a short walk from the beach to multi-villa estates that sleep thirty or more, and many come with a private chef or full staff — each listing states exactly what is included.",
        "Tell us your dates and group size and we will confirm availability, then arrange the details around the stay — airport transfers, a private chef, the lot.",
      ],
      faqs: [
        {
          q: "When is the best time to rent a villa in Bali?",
          a: "Bali's dry season runs roughly from April to October, with the sunniest weather and the highest demand in July and August. Christmas and New Year are also peak weeks and book out early. November to March is the wet season: warm and green, with short heavy downpours and noticeably lower rates.",
        },
        {
          q: "Which part of Bali should I stay in?",
          a: "Canggu and Berawa suit groups who want surf, cafés, beach clubs and restaurants on the doorstep. Pererenan is next door but quieter, with beachfront villas and rice-field views. Seminyak has the island's most polished dining and shopping. Jimbaran, Nusa Dua and Sanur have calm, sheltered beaches that suit young children. Uluwatu, on the southern Bukit peninsula, has clifftop sea views and some of the island's best beaches and surf. Ubud and the hills around it are for jungle, rice terraces, yoga and a slower pace.",
        },
        {
          q: "Are the villas staffed?",
          a: "Many are. Larger villas typically come with a villa manager, housekeeping and a chef, while some are serviced with daily housekeeping and breakfast only. Each listing states what is included, and we can arrange a private chef, drivers and childcare on request.",
        },
        {
          q: "How do I book a villa?",
          a: "Send us your dates and group size from any villa page, by email or WhatsApp. We confirm availability and the exact rate for your dates, then handle the booking and everything around it.",
        },
      ],
    },
    areas: [
      { match: ["Canggu", "Berawa"], name: "Canggu & Berawa", body: "Bali's liveliest stretch of coast: surf beaches, cafés, beach clubs and restaurants, with villas tucked into the lanes behind them." },
      { match: ["Pererenan"], name: "Pererenan", body: "Canggu's quieter neighbour — rice fields running down to a dark-sand surf beach, with a growing run of very good restaurants." },
      { match: ["Umalas", "Kerobokan"], name: "Umalas", body: "Residential lanes and rice fields between Seminyak and Canggu. Close to both, busy like neither, and popular with people who live in Bali year-round." },
      { match: ["Seminyak", "Petitenget"], name: "Seminyak", body: "The island's most polished dining and shopping district, with a long sunset beach." },
      { match: ["Seseh", "Kedungu", "Cemagi", "Tanah Lot"], name: "Seseh & Kedungu", body: "The coast north-west of Canggu, towards Tanah Lot — open rice fields, black-sand beaches and far fewer people, with land and villas priced below Canggu." },
      { match: ["Uluwatu", "Ungasan", "Bingin", "Pecatu"], name: "Uluwatu & the Bukit", body: "The limestone peninsula at Bali's southern tip: clifftop villas, white-sand coves and world-class surf breaks." },
      { match: ["Jimbaran", "Nusa Dua"], name: "Jimbaran & Nusa Dua", body: "Calm, sheltered beaches minutes from the airport — Jimbaran for its bay and seafood, Nusa Dua for its resort-lined sand. The easiest part of Bali with young children." },
      { match: ["Sanur", "Nusa Lembongan"], name: "Sanur & Nusa Lembongan", body: "The sunrise coast: a reef-protected beach and an unhurried seaside town, with the fast boats to Nusa Lembongan leaving from its harbour." },
      { match: ["Ubud", "Tegallalang"], name: "Ubud & the hills", body: "The island's cultural heart, set among rice terraces and river valleys — cooler, greener and slower than the coast." },
    ],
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
