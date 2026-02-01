import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  FlatList,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, Order } from '../../types';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';
import { useCart } from '../hooks/useCart';
import { useOrders } from '../hooks/useOrders';
import { useAuth } from '../hooks/useAuth';

import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  CalendarIcon,
  CreditCardIcon,
  CheckmarkCircle01Icon,
} from '@hugeicons/core-free-icons';

type OrdersScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Orders'
>;

interface Props {
  navigation: OrdersScreenNavigationProp;
}

const OrdersScreen: React.FC<Props> = ({ navigation }) => {
  const { cartCount } = useCart();
  const { orders, isLoading, syncOrdersFromServer } = useOrders();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Sync orders when component mounts if user is authenticated
    if (user?.token) {
      syncOrdersFromServer();
    }
  }, [user?.token, syncOrdersFromServer]);

  const onRefresh = async () => {
    if (!user?.token) return;

    setRefreshing(true);
    try {
      await syncOrdersFromServer();
    } catch (error) {
      console.error('Error refreshing orders:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Helper functions to handle both server and client order formats
  const getOrderItems = (order: Order) => {
    return order.items || order.orderItems || [];
  };

  const getTotalPrice = (order: Order) => {
    return order.total || order.totalPrice || 0;
  };

  const getIsPaid = (order: Order) => {
    return order.status === 'paid' || order.isPaid || false;
  };

  // Helper to get item display properties
  const getItemImage = (item: any) => {
    return item.image || item.product?.image || '';
  };

  const getItemName = (item: any) => {
    return item.name || item.product?.name || 'Unknown Product';
  };

  const formatDate = (date: Date | string) => {
    const orderDate = new Date(date);
    return orderDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleOrderPress = (order: Order) => {
    // if (!getIsPaid(order) && order.status === 'pending') {
    //   // Navigate to payment for pending orders
    //   navigation.navigate('Checkout', { orderId: order._id });
    // } else {
    // Navigate to order details for paid/other orders
    navigation.navigate('SingleOrder', { orderId: order._id });
    // }
  };

  const renderOrderItem = ({ item: order }: { item: Order }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleOrderPress(order)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>
            Order #{order._id.slice(-8).toUpperCase()}
          </Text>
          <View style={styles.dateContainer}>
            <HugeiconsIcon
              icon={CalendarIcon}
              size={14}
              color={colors.mutedText}
              strokeWidth={2}
            />
            <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
          </View>
        </View>
        <View style={styles.statusContainer}>
          <HugeiconsIcon
            icon={getIsPaid(order) ? CheckmarkCircle01Icon : CreditCardIcon}
            size={20}
            color={getIsPaid(order) ? colors.success : colors.warning}
            strokeWidth={2}
          />
          <Text
            style={[
              styles.statusText,
              { color: getIsPaid(order) ? colors.success : colors.warning },
            ]}
          >
            {getIsPaid(order) ? 'Paid' : 'Pending'}
          </Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.totalAmount}>
          ${getTotalPrice(order).toFixed(2)}
        </Text>
        <Text style={styles.itemCount}>
          {getOrderItems(order).length} item
          {getOrderItems(order).length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Show first few items */}
      <View style={styles.itemsPreview}>
        {getOrderItems(order)
          .slice(0, 2)
          .map((item, index) => (
            <View key={index} style={styles.previewItem}>
              <Image
                source={{ uri: getItemImage(item) }}
                style={styles.itemImage}
              />
              <Text style={styles.itemName} numberOfLines={1}>
                {getItemName(item)}
              </Text>
            </View>
          ))}
        {getOrderItems(order).length > 2 && (
          <Text style={styles.moreItems}>
            +{getOrderItems(order).length - 2} more
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <CommonNavbar
          title="Your Orders"
          cartCount={cartCount}
          showIcons={{ cart: true, wishlist: true, profile: true }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.babyshopSky} />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      </View>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <View style={styles.container}>
        <CommonNavbar
          title="Your Orders"
          cartCount={cartCount}
          showIcons={{ cart: true, wishlist: true, profile: true }}
        />
        <View style={styles.content}>
          <Text style={styles.icon}>📋</Text>
          <Text style={styles.title}>Your Orders</Text>
          <Text style={styles.subtitle}>No orders yet</Text>
          <Text style={styles.description}>
            Your order history will appear here once you make your first
            purchase
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <Text style={styles.buttonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CommonNavbar
        title="Your Orders"
        cartCount={cartCount}
        showIcons={{ cart: true, wishlist: true, profile: true }}
      />
      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.ordersList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.babyshopSky]}
            tintColor={colors.babyshopSky}
            title="Pull to refresh orders..."
            titleColor={colors.mutedText}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  icon: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: colors.secondaryText,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  button: {
    backgroundColor: colors.babyshopSky,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.babyWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  ordersList: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
    marginBottom: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 14,
    color: colors.mutedText,
    marginLeft: 4,
    fontFamily: 'Poppins-Regular',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    marginLeft: 4,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalAmount: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: colors.babyshopSky,
  },
  itemCount: {
    fontSize: 14,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
  itemsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  itemImage: {
    width: 24,
    height: 24,
    borderRadius: 4,
    marginRight: 6,
  },
  itemName: {
    fontSize: 12,
    color: colors.text,
    fontFamily: 'Poppins-Regular',
    maxWidth: 80,
  },
  moreItems: {
    fontSize: 12,
    color: colors.mutedText,
    fontFamily: 'Poppins-Regular',
  },
});

export default OrdersScreen;
