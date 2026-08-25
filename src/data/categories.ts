export interface CategoryInfo {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  tagline: string;
  description: string;
  image: string;
  itemCount: number;
  featuredFabric: string;
  popularOccasions: string[];
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: "sherwanis",
    slug: "sherwanis",
    name: "Royal Sherwanis",
    subtitle: "Groom & Festive Splendour",
    tagline: "Regal silhouettes, artisanal zardozi embroidery, and timeless silhouettes.",
    description:
      "Crafted for the Indian groom and milestone celebrations. Our Sherwanis combine centuries of Banarasi and Awadhi heritage with contemporary bespoke cuts.",
    image:
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1200&q=80",
    itemCount: 6,
    featuredFabric: "Pure Raw Silk & Micro-Velvet",
    popularOccasions: ["Wedding", "Groom Wear", "Reception"],
  },
  {
    id: "kurta-sets",
    slug: "kurta-sets",
    name: "Kurta Sets",
    subtitle: "Festive & Ritual Elegance",
    tagline: "Effortless festive style in pure silk, georgette chikankari, and breathable linen.",
    description:
      "From intimate puja ceremonies to exuberant Sangeet nights, explore traditional Indian kurta sets crafted in slub silk, Lucknowi chikankari, and modern asymmetric cuts.",
    image:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=80",
    itemCount: 7,
    featuredFabric: "Chanderi Silk, Georgette & Pure Linen",
    popularOccasions: ["Haldi", "Mehendi", "Festive", "Puja"],
  },
  {
    id: "indo-western",
    slug: "indo-western",
    name: "Indo-Western",
    subtitle: "Contemporary Achkans & Draped Sets",
    tagline: "Where structured European tailoring meets traditional Indian royal draping.",
    description:
      "Asymmetric overlaps, cowl necklines, structured tuxedo collars, and modern brocades. Designed for the modern man who commands attention at cocktail receptions.",
    image:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80",
    itemCount: 6,
    featuredFabric: "Wool-Silk Blend & Velvet Satin",
    popularOccasions: ["Reception", "Sangeet", "Cocktail"],
  },
  {
    id: "nehru-jackets",
    slug: "nehru-jackets",
    name: "Nehru Jackets",
    subtitle: "Banarasi Bundis & Waistcoats",
    tagline: "The quintessential Indian layering piece in woven jacquard, suede, and matka silk.",
    description:
      "An effortless way to elevate any kurta set. Explore our signature collection of Banarasi brocade bundis, suede waistcoats, and embroidered silk jackets.",
    image:
      "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1200&q=80",
    itemCount: 6,
    featuredFabric: "Banarasi Jacquard & Raw Silk",
    popularOccasions: ["Wedding Guest", "Festive", "Diwali"],
  },
  {
    id: "wedding",
    slug: "wedding",
    name: "The Wedding Edit",
    subtitle: "Grand Nuptials & Groom Masterpieces",
    tagline: "Curated heirloom ensembles for the groom, groomsmen, and the wedding entourage.",
    description:
      "A dedicated couture curation of handcrafted groom sherwanis, reception bandhgalas, coordinated groomsmen sets, and pure silk accessories.",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80",
    itemCount: 3,
    featuredFabric: "Heirloom Zardozi & Velvet",
    popularOccasions: ["Groom Wear", "Grand Reception", "Groomsmen"],
  },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
