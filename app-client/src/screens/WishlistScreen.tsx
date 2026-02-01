import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';
import { useCart } from '../hooks/useCart';

type WishlistScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Wishlist'
>;

interface Props {
  navigation: WishlistScreenNavigationProp;
}

const WishlistScreen: React.FC<Props> = ({ navigation }) => {
  const { cartCount } = useCart();

  return (
    <View style={styles.container}>
      <CommonNavbar
        title="Your Wishlist"
        cartCount={cartCount}
        showIcons={{ cart: true, orders: true, profile: true }}
      />
      <View style={styles.content}>
        <Text style={styles.icon}>❤️</Text>
        <Text style={styles.title}>Your Wishlist</Text>
        <Text style={styles.subtitle}>No items in wishlist</Text>
        <Text style={styles.description}>
          Save your favorite products here to buy them later
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('MainTabs')}
        >
          <Text style={styles.buttonText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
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
});

export default WishlistScreen;
