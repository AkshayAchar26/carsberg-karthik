export type VehicleSize = 'Hatchback' | 'Sedan' | 'SUV' | 'Luxury';

export type ServiceCategory =
  | 'Car Wash'
  | 'Interior Detailing'
  | 'Exterior Detailing'
  | 'Ceramic Coating'
  | 'Paint Protection'
  | 'Maintenance';

export interface PriceBySize {
  Hatchback: number;
  Sedan: number;
  SUV: number;
  Luxury: number;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceProcessStep {
  title: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  priceFrom: number | null;
  priceBySize: PriceBySize | null;
  requiresInspection: boolean;
  duration: string;
  isActive: boolean;
  isFeatured: boolean;
  warranty?: string;
  tier?: 'Signature' | 'Premium' | 'Essential';
  included: string[];
  process: ServiceProcessStep[];
  benefits: string[];
  conditions: string[];
  faqs: ServiceFaq[];
}

export type ProductCategory =
  | 'Wash & Foam'
  | 'Ceramic & Sealants'
  | 'Interior Care'
  | 'Microfiber & Tools'
  | 'Kits';

export interface ProductItem {
  id: string;
  category: ProductCategory;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  priceFrom: number;
  priceBySize: null;
  requiresInspection: false;
  duration: string;
  volume: string;
  inStock: boolean;
  stockLabel: 'In stock' | 'Limited stock';
  isActive: boolean;
  isFeatured: boolean;
  highlights: string[];
  howToUse: string[];
}

export interface OfferItem {
  id: string;
  category: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  priceFrom: number | null;
  priceBySize: null;
  requiresInspection: boolean;
  duration: string;
  isActive: boolean;
  isFeatured: boolean;
  savingsText: string;
  validUntil: string;
  promoCode: string;
  terms: string[];
}

export interface GalleryItem {
  id: string;
  category: ServiceCategory;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  priceFrom: null;
  priceBySize: null;
  requiresInspection: false;
  duration: string;
  isActive: boolean;
  isFeatured: boolean;
  vehicle: string;
  aspect: 'landscape' | 'portrait' | 'square';
  serviceSlug: string;
}

export interface BeforeAfterItem {
  id: string;
  title: string;
  vehicle: string;
  serviceName: string;
  serviceSlug: string;
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  summary: string;
  metric: string;
  beforeFilter?: string;
}

export interface TestimonialItem {
  id: string;
  category: ServiceCategory;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  images: string[];
  priceFrom: null;
  priceBySize: null;
  requiresInspection: false;
  duration: string;
  isActive: boolean;
  isFeatured: boolean;
  customerName: string;
  neighborhood: string;
  carModel: string;
  serviceTaken: string;
  rating: number;
  date: string;
  outcome: string;
}

export type FaqTopic =
  | 'Services'
  | 'Pricing'
  | 'Timing'
  | 'Payment'
  | 'Care After Detailing';

export interface FaqItem {
  id: string;
  topic: FaqTopic;
  question: string;
  answer: string;
}
