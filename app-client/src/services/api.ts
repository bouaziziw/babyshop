import {
  Product,
  User,
  Category,
  Brand,
  CategoriesResponse,
  Order,
  Address,
} from '../../types';
import { Platform } from 'react-native';

// API Configuration for different environments
const getApiBaseUrl = () => {
  // For development, use localhost
  // For Android emulator, use 10.0.2.2 instead of localhost
  // For iOS simulator, use localhost

  if (__DEV__) {
    // Check if running on Android emulator
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:8000/api';
    }
    return 'http://localhost:8000/api';
  }

  // Production server
  return 'http://localhost:8000/api';
};

const API_BASE_URL = getApiBaseUrl();

// Debug: Log the API base URL being used
console.log('🌐 API Base URL:', API_BASE_URL);

export interface ProductsResponse {
  products: Product[];
  total: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

// Modern API request function
const makeRequest = async (
  endpoint: string,
  options: RequestInit = {},
): Promise<any> => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;

    // Ensure proper headers structure
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    // Add additional headers from options
    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    const requestOptions: RequestInit = {
      method: options.method || 'GET',
      headers,
      ...options,
    };

    // Debug logging for payment and order requests
    if (endpoint.includes('payment') || endpoint.includes('orders')) {
      console.log('🔍 API Request DEBUG:');
      console.log('  URL:', url);
      console.log('  Method:', requestOptions.method);
      console.log('  Headers:', headers);
      if (options.body) {
        console.log('  Body:', options.body);
        console.log('  Body type:', typeof options.body);
        if (typeof options.body === 'string') {
          console.log('  Body length:', options.body.length);
        }
      }
      console.log('  Full request options:', requestOptions);
    }

    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      let errorMessage = 'An error occurred';
      try {
        const errorData = await response.json();
        errorMessage =
          errorData.message || `HTTP error! status: ${response.status}`;
      } catch {
        errorMessage = `HTTP error! status: ${response.status}`;
      }

      console.error('API Error:', response.status, errorMessage);
      throw new Error(errorMessage);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Network Error:', error);
    if (
      error instanceof TypeError &&
      error.message === 'Network request failed'
    ) {
      throw new Error(
        'Unable to connect to server. Please check if the server is running.',
      );
    }
    throw error;
  }
};

// Modern functional API methods
export const authAPI = {
  login: async (loginData: LoginData): Promise<User> =>
    makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginData),
    }),

  register: async (registerData: RegisterData): Promise<User> =>
    makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerData),
    }),

  getUserProfile: async (token: string): Promise<User> =>
    makeRequest('/auth/profile', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  logout: async (token: string): Promise<void> =>
    makeRequest('/auth/logout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
};

export const productAPI = {
  getProducts: async (
    page: number = 1,
    limit: number = 20,
    filters?: {
      category?: string;
      brand?: string;
      priceMin?: number;
      priceMax?: number;
      search?: string;
      sortOrder?: 'asc' | 'desc';
    },
  ): Promise<ProductsResponse> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    if (filters) {
      if (filters.category) params.append('category', filters.category);
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.priceMin)
        params.append('priceMin', filters.priceMin.toString());
      if (filters.priceMax)
        params.append('priceMax', filters.priceMax.toString());
      if (filters.search) params.append('search', filters.search);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
    }

    return makeRequest(`/products?${params.toString()}`);
  },

  getProductById: async (id: string): Promise<Product> =>
    makeRequest(`/products/${id}`),

  // Get product name suggestions for search
  getProductNameSuggestions: async (searchTerm: string): Promise<string[]> => {
    if (!searchTerm || searchTerm.length < 2) {
      return [];
    }

    try {
      const response = await makeRequest(
        `/products?page=1&limit=10&search=${encodeURIComponent(searchTerm)}`,
      );

      // Extract unique product names from the response
      const productNames = response.products
        .map((product: Product) => product.name)
        .filter(
          (name: string, index: number, array: string[]) =>
            array.indexOf(name) === index,
        )
        .slice(0, 5); // Limit to 5 suggestions

      return productNames;
    } catch (error) {
      console.error('Error fetching product name suggestions:', error);
      return [];
    }
  },
};

export const categoryAPI = {
  getCategories: async (
    page: number = 1,
    perPage: number = 20,
  ): Promise<CategoriesResponse> =>
    makeRequest(`/categories?page=${page}&perPage=${perPage}`),

  getCategoryById: async (id: string): Promise<Category> =>
    makeRequest(`/categories/${id}`),
};

export const brandAPI = {
  getBrands: async (): Promise<Brand[]> => makeRequest('/brands'),

  getBrandById: async (id: string): Promise<Brand> =>
    makeRequest(`/brands/${id}`),
};

// Cart API functions
export interface CartItem {
  productId: {
    _id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    category: {
      _id: string;
      name: string;
    };
    brand: string;
    countInStock: number;
    rating: number;
    numReviews: number;
  };
  quantity: number;
}

export interface CartResponse {
  success: boolean;
  cart: CartItem[];
  message: string;
}

export const cartAPI = {
  getUserCart: async (token: string): Promise<CartResponse> => {
    try {
      // Direct fetch call for consistency
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Get cart response error:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        cart: data.cart || [],
        message: data.message || 'Cart retrieved successfully',
      };
    } catch (error) {
      console.error('Get cart error:', error);
      return {
        success: false,
        cart: [],
        message: 'Failed to get cart',
      };
    }
  },

  addToCart: async (
    token: string,
    productId: string,
    quantity: number = 1,
  ): Promise<CartResponse> => {
    try {
      // Direct fetch call like the client
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Response error:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        cart: data.cart || [],
        message: data.message || 'Item added to cart successfully',
      };
    } catch (error) {
      console.error('❌ Cart API - Error:', error);
      return {
        success: false,
        cart: [],
        message:
          error instanceof Error ? error.message : 'Failed to add to cart',
      };
    }
  },

  updateCartItem: async (
    token: string,
    productId: string,
    quantity: number,
  ): Promise<CartResponse> => {
    try {
      // Direct fetch call like addToCart for consistency
      const response = await fetch(`${API_BASE_URL}/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Update cart response error:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        cart: data.cart || [],
        message: data.message || 'Cart item updated successfully',
      };
    } catch (error) {
      console.error('Update cart item error:', error);
      return {
        success: false,
        cart: [],
        message: 'Failed to update cart item',
      };
    }
  },

  removeFromCart: async (
    token: string,
    productId: string,
  ): Promise<CartResponse> => {
    try {
      // Direct fetch call for consistency
      const response = await fetch(`${API_BASE_URL}/cart/${productId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Remove cart response error:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        cart: data.cart || [],
        message: data.message || 'Item removed from cart successfully',
      };
    } catch (error) {
      console.error('Remove from cart error:', error);
      return {
        success: false,
        cart: [],
        message: 'Failed to remove from cart',
      };
    }
  },

  clearCart: async (token: string): Promise<CartResponse> => {
    try {
      // Direct fetch call for consistency
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Clear cart response error:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        cart: [],
        message: data.message || 'Cart cleared successfully',
      };
    } catch (error) {
      console.error('Clear cart error:', error);
      return {
        success: false,
        cart: [],
        message: 'Failed to clear cart',
      };
    }
  },
};

// Order API
export const orderAPI = {
  // Create a new order
  createOrder: async (
    token: string,
    orderData: {
      items: {
        _id: string;
        name: string;
        price: number;
        quantity: number;
        image: string;
      }[];
      shippingAddress: Address;
      paymentMethod: string;
      totalPrice: number;
      shippingPrice: number;
      taxPrice: number;
    },
  ): Promise<{ success: boolean; order?: Order; message: string }> => {
    try {
      // Use direct fetch like address API for better control
      const endpoint = `${API_BASE_URL}/orders`;
      const requestBody = JSON.stringify(orderData);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: requestBody,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Server error response:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        order: data.order,
        message: data.message || 'Order created successfully',
      };
    } catch (error) {
      console.error('❌ Create order error details:', error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to create order',
      };
    }
  },

  // Get order by ID
  getOrderById: async (
    token: string,
    orderId: string,
  ): Promise<{ success: boolean; order?: Order; message: string }> => {
    try {
      const data = await makeRequest(`/orders/${orderId}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Server returns order directly, not wrapped in an object
      return {
        success: true,
        order: data, // The order is the direct response
        message: 'Order fetched successfully',
      };
    } catch (error) {
      console.error('Get order error:', error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to fetch order',
      };
    }
  },

  // Get user orders
  getUserOrders: async (
    token: string,
  ): Promise<{ success: boolean; orders?: Order[]; message: string }> => {
    try {
      const data = await makeRequest('/orders', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return {
        success: true,
        orders: Array.isArray(data) ? data : data.orders || [], // Handle direct array response
        message: data.message || 'Orders fetched successfully',
      };
    } catch (error) {
      console.error('Get user orders error:', error);
      return {
        success: false,
        orders: [],
        message:
          error instanceof Error ? error.message : 'Failed to fetch orders',
      };
    }
  },

  // Update order status
  updateOrderStatus: async (
    token: string,
    orderId: string,
    status: 'pending' | 'paid' | 'completed' | 'cancelled',
    paymentIntentId?: string,
    stripeSessionId?: string,
  ): Promise<{ success: boolean; order?: Order; message: string }> => {
    try {
      console.log('🔄 Updating order status:', {
        orderId,
        status,
        paymentIntentId,
      });

      const data = await makeRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          paymentIntentId,
          stripeSessionId,
        }),
      });

      console.log('✅ Order status updated:', data);

      return {
        success: true,
        order: data.order || data, // Handle direct order response
        message: data.message || 'Order status updated successfully',
      };
    } catch (error) {
      console.error('❌ Update order status error:', error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Failed to update order status',
      };
    }
  },
};

// Address API
export const addressAPI = {
  // Get user addresses
  getUserAddresses: async (
    token: string,
  ): Promise<{ success: boolean; addresses?: Address[]; message: string }> => {
    try {
      // Get user profile to access addresses
      const data = await makeRequest('/auth/profile', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return {
        success: true,
        addresses: data.addresses || [],
        message: 'Addresses fetched successfully',
      };
    } catch (error) {
      console.error('Get addresses error:', error);
      return {
        success: false,
        addresses: [],
        message:
          error instanceof Error ? error.message : 'Failed to fetch addresses',
      };
    }
  },

  // Add new address
  addAddress: async (
    token: string,
    addressData: Omit<Address, '_id'>,
  ): Promise<{ success: boolean; address?: Address; message: string }> => {
    try {
      // First get the user profile to get the user ID using direct fetch

      const profileResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!profileResponse.ok) {
        const errorData = await profileResponse.json();
        throw new Error(
          errorData.message ||
            `Profile fetch failed: ${profileResponse.status}`,
        );
      }

      const profileData = await profileResponse.json();

      if (!profileData._id) {
        throw new Error('Could not get user ID from profile');
      }

      const userId = profileData._id;

      // Now add the address using direct fetch (like cart API)
      const endpoint = `${API_BASE_URL}/users/${userId}/addresses`;
      const requestBody = JSON.stringify(addressData);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: requestBody,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Server error response:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      // The server returns { success: true, addresses: [...], message: "..." }
      // We need to extract the newly added address (the last one)
      const newAddress =
        data.addresses && data.addresses.length > 0
          ? data.addresses[data.addresses.length - 1]
          : null;

      return {
        success: true,
        address: newAddress,
        message: data.message || 'Address added successfully',
      };
    } catch (error) {
      console.error('❌ Add address error details:', error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to add address',
      };
    }
  },

  // Delete address
  deleteAddress: async (
    token: string,
    addressId: string,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      // First get the user profile to get the user ID

      const profileResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!profileResponse.ok) {
        const errorData = await profileResponse.json();
        throw new Error(
          errorData.message ||
            `Profile fetch failed: ${profileResponse.status}`,
        );
      }

      const profileData = await profileResponse.json();

      if (!profileData._id) {
        throw new Error('Could not get user ID from profile');
      }

      const userId = profileData._id;

      // Now delete the address
      const endpoint = `${API_BASE_URL}/users/${userId}/addresses/${addressId}`;

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Delete server error response:', errorData);
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const data = await response.json();

      return {
        success: true,
        message: data.message || 'Address deleted successfully',
      };
    } catch (error) {
      console.error('❌ Delete address error details:', error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to delete address',
      };
    }
  },
};

// Payment API
export const paymentAPI = {
  // Create payment intent
  createPaymentIntent: async (
    token: string,
    orderId: string,
    amount: number,
    currency: string = 'usd',
  ): Promise<{
    success: boolean;
    clientSecret?: string;
    paymentIntentId?: string;
    message: string;
  }> => {
    try {
      console.log('💳 Creating payment intent:', { orderId, amount, currency });
      console.log(
        '🌐 Payment API URL:',
        `${API_BASE_URL}/payment/create-intent`,
      );

      const data = await makeRequest('/payment/create-intent', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          amount,
          currency,
        }),
      });

      console.log('✅ Payment intent created:', data);

      return {
        success: true,
        clientSecret: data.clientSecret,
        paymentIntentId: data.paymentIntentId,
        message: data.message || 'Payment intent created successfully',
      };
    } catch (error) {
      console.error('❌ Create payment intent error:', error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Failed to create payment intent',
      };
    }
  },
};

// Legacy export for backward compatibility
export const apiService = {
  ...authAPI,
  getProducts: async (
    page: number = 1,
    limit: number = 20,
    filters?: any,
  ): Promise<Product[]> => {
    const response = await productAPI.getProducts(page, limit, filters);
    return response.products;
  },
  getProductById: productAPI.getProductById,
  getCategories: categoryAPI.getCategories,
  getBrands: brandAPI.getBrands,
  ...cartAPI,
};
