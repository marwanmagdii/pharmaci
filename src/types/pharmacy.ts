export type Language = 'ar' | 'en';

export type NavTab = 'home' | 'categories' | 'loyalty' | 'blog' | 'account';

export type CategoryId =
  | 'all'
  | 'medicines'
  | 'skincare'
  | 'vitamins'
  | 'mother-baby'
  | 'devices';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface Product {
  id: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  brand: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  isBestSeller?: boolean;
  isOffer?: boolean;
  dosageInfo: LocalizedText;
  activeIngredient: LocalizedText;
  description: LocalizedText;
  image?: string;
  illustrationKey?: 'baby' | 'device' | 'omega' | 'cleanser';
  pointsEarned: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OfferSlide {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  cta: LocalizedText;
  promoCode?: string;
  targetCategory?: CategoryId;
  image?: string;
  accentBg: string;
  accentText: string;
  visualType: 'image' | 'bogo' | 'express';
}

export interface MedicationReminder {
  id: string;
  medicineName: LocalizedText;
  dosage: LocalizedText;
  time: LocalizedText;
  taken: boolean;
}

export interface Article {
  id: string;
  type: 'blog' | 'news';
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText[];
  author: LocalizedText;
  date: LocalizedText;
  readTime: LocalizedText;
  category: LocalizedText;
  image?: string;
  relatedProductIds: string[];
}

export interface LoyaltyReward {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  pointsCost: number;
  discountValue: number;
  code: string;
}

export interface LoyaltyTransaction {
  id: string;
  title: LocalizedText;
  date: LocalizedText;
  points: number;
}

export interface ChatMessage {
  id: string;
  sender: 'pharmacist' | 'user';
  text: string;
  time: string;
  recommendedProductId?: string;
}

export interface OrderTrackingInfo {
  orderNumber: string;
  statusStep: number; // 0..3
  etaMinutes: number;
  courierName: LocalizedText;
  branchName: LocalizedText;
  itemsSummary: LocalizedText;
  totalEgp: number;
}
