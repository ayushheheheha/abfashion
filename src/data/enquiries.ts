export interface Enquiry {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  productName: string;
  productId: string;
  productSlug: string;
  productImage: string;
  selectedSize: string;
  selectedColour: string;
  productPrice: number;
  ceremonyDate?: string;
  enquiryType: "availability" | "custom-fit" | "bulk-order" | "consultation";
  message: string;
  createdAt: string;
  status: "New" | "Contacted" | "In Discussion" | "Closed";
}

export const MOCK_ENQUIRIES: Enquiry[] = [
  {
    id: "enq-101",
    customerName: "Vikramaditya Singhania",
    customerPhone: "+91 98201 44552",
    customerEmail: "vikram.singhania@gmail.com",
    productName: "Royal Ivory Zardozi Silk Sherwani",
    productId: "ab-sh-001",
    productSlug: "royal-ivory-zardozi-silk-sherwani",
    productImage:
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80",
    selectedSize: "XL",
    selectedColour: "Royal Ivory",
    productPrice: 24999,
    ceremonyDate: "2026-11-15",
    enquiryType: "custom-fit",
    message:
      "Looking for groom sherwani for destination wedding in Udaipur. Need custom sleeve length and matching turban fabric.",
    createdAt: "2026-08-25T18:30:00Z",
    status: "New",
  },
  {
    id: "enq-102",
    customerName: "Karan Oberoi",
    customerPhone: "+91 98112 33441",
    customerEmail: "karan.oberoi@yahoo.com",
    productName: "Deep Wine Velvet Embroidered Sherwani",
    productId: "ab-sh-002",
    productSlug: "deep-wine-velvet-embroidered-sherwani",
    productImage:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80",
    selectedSize: "L",
    selectedColour: "Deep Wine",
    productPrice: 28999,
    ceremonyDate: "2026-10-20",
    enquiryType: "availability",
    message: "Is this piece available for immediate dispatch to South Delhi?",
    createdAt: "2026-08-25T16:15:00Z",
    status: "Contacted",
  },
  {
    id: "enq-103",
    customerName: "Aman Kapoor",
    customerPhone: "+91 97170 88992",
    customerEmail: "aman.kapoor@outlook.com",
    productName: "Maroon Textured Silk Kurta Set",
    productId: "ab-ks-001",
    productSlug: "maroon-textured-silk-kurta-set",
    productImage:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80",
    selectedSize: "M",
    selectedColour: "Rich Maroon",
    productPrice: 4999,
    ceremonyDate: "2026-09-10",
    enquiryType: "bulk-order",
    message:
      "Need 6 matching sets for groomsmen entourage in sizes M, L, and XL with coordinated dupattas.",
    createdAt: "2026-08-24T14:20:00Z",
    status: "In Discussion",
  },
  {
    id: "enq-104",
    customerName: "Devendra Rathore",
    customerPhone: "+91 99280 11223",
    customerEmail: "devendra.rathore@gmail.com",
    productName: "Midnight Blue Indo-Western Set",
    productId: "ab-iw-001",
    productSlug: "midnight-blue-indo-western-set",
    productImage:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80",
    selectedSize: "XXL",
    selectedColour: "Midnight Navy",
    productPrice: 12999,
    ceremonyDate: "2026-12-05",
    enquiryType: "consultation",
    message:
      "Would like to book a private showroom styling appointment in New Delhi flagship atelier.",
    createdAt: "2026-08-23T11:00:00Z",
    status: "Closed",
  },
  {
    id: "enq-105",
    customerName: "Rohan Malhotra",
    customerPhone: "+91 98990 77881",
    customerEmail: "rohan.m@gmail.com",
    productName: "Banarasi Gold Jacquard Nehru Jacket",
    productId: "ab-nj-001",
    productSlug: "banarasi-gold-jacquard-nehru-jacket",
    productImage:
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80",
    selectedSize: "L",
    selectedColour: "Antique Gold",
    productPrice: 6499,
    ceremonyDate: "2026-10-02",
    enquiryType: "availability",
    message: "Can you confirm if pocket square is included with this bundi?",
    createdAt: "2026-08-25T12:45:00Z",
    status: "New",
  },
  {
    id: "enq-106",
    customerName: "Sameer Joshi",
    customerPhone: "+91 98450 66778",
    customerEmail: "sameer.joshi@techcorp.in",
    productName: "Ivory Lucknowi Chikankari Kurta Set",
    productId: "ab-ks-002",
    productSlug: "ivory-lucknowi-chikankari-kurta-set",
    productImage:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
    selectedSize: "M",
    selectedColour: "Royal Ivory",
    productPrice: 5999,
    ceremonyDate: "2026-09-28",
    enquiryType: "availability",
    message: "Need this for Haldi ritual in Bangalore. Expedited shipping needed.",
    createdAt: "2026-08-25T09:10:00Z",
    status: "New",
  },
];
