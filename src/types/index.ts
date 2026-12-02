export type ProductCategory = 'vinyl' | 'turntables' | 'headphones' | 'accessories';

export type VinylGenre = 'Jazz' | 'Rock' | 'Electronic' | 'Hip-Hop' | 'Soul / Funk' | 'Ambient';
export type VinylSpeed = '33 RPM' | '45 RPM';
export type VinylCondition = 'Mint (M)' | 'Near Mint (NM)' | 'Very Good Plus (VG+)';

export interface Product {
  id: string;
  slug: string;
  title: string;
  artistOrBrand: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  stock: number;
  coverImage: string;
  description: string;
  releaseYear: number;
  isFeatured?: boolean;
  vinylDetails?: {
    genre: VinylGenre;
    label: string;
    speed: VinylSpeed;
    condition: VinylCondition;
    color: string;
    tracklist: { position: string; title: string; duration: string }[];
  };
  gearDetails?: {
    type: string;
    specs: Record<string, string>;
  };
}

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'year_desc';

export interface CatalogFilters {
  search: string;
  category: ProductCategory | 'all';
  genres: VinylGenre[];
  conditions: VinylCondition[];
  maxPrice: number;
  inStockOnly: boolean;
  sortBy: SortOption;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'processing' | 'packed' | 'shipped' | 'delivered';

export interface Order {
  id: string; // Например, "AN-482910"
  createdAt: string; // ISO-дата создания
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    deliveryMethod: 'courier' | 'pickup';
    city?: string;
    address?: string;
    paymentMethod: 'card' | 'cash';
  };
}