export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  token: string;
  addresses?: Address[];
}

export interface Address {
  _id: string;
  street: string;
  city: string;
  country: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface Order {
  _id: string;
  userId?: string; // Server format
  user?: string; // Client format
  items?: {
    // Server format
    productId: Product;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }[];
  orderItems?: {
    // Client format
    product: Product;
    quantity: number;
    price: number;
  }[];
  shippingAddress: Address;
  paymentMethod?: string;
  total?: number; // Server format
  totalPrice?: number; // Client format
  shippingPrice?: number;
  taxPrice?: number;
  status?: 'pending' | 'paid' | 'completed' | 'cancelled'; // Server format
  isPaid?: boolean; // Client format
  paidAt?: Date;
  isDelivered?: boolean;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number; // Original price before discount
  discountPercentage?: number; // Discount percentage (0-100)
  image: string;
  category: {
    _id: string;
    name: string;
  };
  brand: string;
  countInStock: number;
  rating: number;
  numReviews: number;
}

export interface Category {
  _id: string;
  name: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  categories: Category[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// Navigation Types
export type RootStackParamList = {
  MainTabs: undefined;
  Login: undefined;
  Signup: undefined;
  SingleProduct: { productId: string };
  ProductList: { categoryId?: string; categoryName?: string };
  Cart: undefined;
  PlaceOrder: undefined;
  Checkout: { orderId: string };
  SingleOrder: { orderId: string };
  Orders: undefined;
  Wishlist: undefined;
};

export type TabParamList = {
  Home: undefined;
  Profile: undefined;
};

// Navigation Props Types
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';

export type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Home'>,
  StackNavigationProp<RootStackParamList>
>;

export type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Profile'>,
  StackNavigationProp<RootStackParamList>
>;

export type LoginScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Login'
>;

export type SignupScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Signup'
>;

export type SingleProductScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'SingleProduct'
>;

export type ProductListScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ProductList'
>;
