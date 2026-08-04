export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  aiSummary?: string;
  aiPros?: string[];
  aiCons?: string[];
  price: number;
  discountPrice?: number;
  stock: number;
  brand: string;
  images: string[];
  rating: number;
  reviewCount: number;
  category: string;
  isFeatured?: boolean;
  specifications?: Record<string, string>;
  
  // Wholeseller B2B Fields
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  wholesellerId?: string;
  wholesellerName?: string;
  wholesaleMinQty?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  productCount?: number;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
}

export interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'WHOLESELLER';
  companyName?: string;
  avatarUrl?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  products?: Product;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  total_amount: number;
  status: string;
  payment_status: string;
  shipping_address: string | Record<string, unknown>;
  created_at: string;
  updated_at?: string;
  order_items: OrderItem[];
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  status: 'ACTIVE' | 'EXPIRED';
  usedCount: number;
}
