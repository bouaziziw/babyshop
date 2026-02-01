import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, Order } from '../../types';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';
import { useAuth } from '../hooks/useAuth';
import { orderAPI } from '../services/api';

import { HugeiconsIcon } from '@hugeicons/react-native';
import { ShoppingBag01Icon, AlertCircleIcon } from '@hugeicons/core-free-icons';

type SingleOrderScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'SingleOrder'
>;

interface Props {
  navigation: SingleOrderScreenNavigationProp;
  route: {
    params: {
      orderId: string;
    };
  };
}

const SingleOrderScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const { user } = useAuth();
  const auth_token = user?.token;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper functions to handle both server and client order formats
  const getOrderItems = (orderData: Order) => {
    return orderData.items || orderData.orderItems || [];
  };

  const getTotalPrice = (orderData: Order) => {
    return orderData.total || orderData.totalPrice || 0;
  };

  const getIsPaid = (orderData: Order) => {
    return orderData.status === 'paid' || orderData.isPaid || false;
  };

  const getItemImage = (item: any) => {
    return item.image || item.product?.image || '';
  };

  const getItemName = (item: any) => {
    return item.name || item.product?.name || 'Unknown Product';
  };

  const getItemPrice = (item: any) => {
    return item.price || item.product?.price || 0;
  };

  const fetchOrder = useCallback(async () => {
    if (!auth_token) {
      setLoading(false);
      Alert.alert('Error', 'Please log in to view order details');
      navigation.navigate('Login');
      return;
    }

    if (!orderId) {
      setLoading(false);
      Alert.alert('Error', 'Invalid order ID');
      navigation.goBack();
      return;
    }

    try {
      const response = await orderAPI.getOrderById(auth_token, orderId);

      if (response.success && response.order) {
        setOrder(response.order);
      } else {
        console.error('❌ Order fetch failed:', response.message);
        console.error('❌ Full response:', response);
        Alert.alert(
          'Error',
          response.message || 'Failed to load order details. Please try again.',
        );
        navigation.goBack();
      }
    } catch (error) {
      console.error('❌ Fetch order error:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      Alert.alert(
        'Error',
        'Unable to load order details. Please check your connection and try again.',
      );
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }, [auth_token, orderId, navigation]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <CommonNavbar title="Order Details" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.babyshopSky} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.container}>
        <CommonNavbar
          title="Order Details"
          showIcons={{
            cart: true,
            orders: true,
            wishlist: true,
            profile: true,
          }}
        />
        <View style={styles.errorContainer}>
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={64}
            color={colors.error}
            strokeWidth={1.5}
          />
          <Text style={styles.errorText}>Order not found</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CommonNavbar
        title="Order Details"
        showIcons={{
          cart: true,
          orders: true,
          wishlist: true,
          profile: true,
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <Text style={styles.orderIdText}>
            Order #{order._id.slice(-8).toUpperCase()}
          </Text>
          <Text style={styles.orderDateText}>
            Placed on {formatDate(order.createdAt)}
          </Text>

          {/* Order Status */}
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: getIsPaid(order)
                    ? colors.success
                    : colors.warning,
                },
              ]}
            >
              <Text style={styles.statusText}>
                {getIsPaid(order) ? 'Paid' : 'Pending Payment'}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {getOrderItems(order).map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Image
                source={{
                  uri: getItemImage(item) || 'https://via.placeholder.com/60',
                }}
                style={styles.itemImage}
              />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {getItemName(item)}
                </Text>
                <Text style={styles.itemPrice}>
                  ${getItemPrice(item).toFixed(2)} x {item.quantity}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                ${(getItemPrice(item) * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.totalValue}>
              ${getTotalPrice(order).toFixed(2)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Button */}
      <View style={styles.actionContainer}>
        {!getIsPaid(order) && order.status === 'pending' ? (
          <TouchableOpacity
            style={styles.payNowButton}
            onPress={() =>
              navigation.navigate('Checkout', { orderId: order._id })
            }
          >
            <HugeiconsIcon
              icon={ShoppingBag01Icon}
              size={20}
              color={colors.white}
              strokeWidth={2}
            />
            <Text style={styles.payNowButtonText}>Pay Now</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <HugeiconsIcon
              icon={ShoppingBag01Icon}
              size={20}
              color={colors.white}
              strokeWidth={2}
            />
            <Text style={styles.continueButtonText}>Continue Shopping</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    color: colors.error,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: colors.babyshopSky,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  orderHeader: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderIdText: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    marginBottom: 4,
  },
  orderDateText: {
    fontSize: 14,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
  statusContainer: {
    marginTop: 12,
    alignItems: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: colors.white,
    fontSize: 12,
    fontFamily: 'Poppins-SemiBold',
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
    marginBottom: 16,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightBorder,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.lightGray,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: colors.text,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 12,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
  itemTotal: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
  totalValue: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: colors.babyshopSky,
  },
  actionContainer: {
    padding: 16,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightBorder,
  },
  continueButton: {
    backgroundColor: colors.success,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  continueButtonText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    marginLeft: 8,
  },
  payNowButton: {
    backgroundColor: colors.babyshopSky,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.babyshopSky,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  payNowButtonText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    marginLeft: 8,
  },
});

export default SingleOrderScreen;
