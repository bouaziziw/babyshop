import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { SingleProductScreenNavigationProp } from '../../types';
import { useProduct } from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';
import { SingleProductSkeleton } from '../components/skeletons';
import AddToCartButton from '../components/common/AddToCartButton';

const { width } = Dimensions.get('window');

interface Props {
  navigation: SingleProductScreenNavigationProp;
  route: {
    params: {
      productId: string;
    };
  };
}

const SingleProductScreen: React.FC<Props> = ({ navigation, route }) => {
  const { productId } = route.params;
  const { product, loading, error, refetch } = useProduct(productId);
  const { user } = useAuth();
  const { cartCount } = useCart();

  // Early error check for invalid route params
  if (!route || !route.params) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>Navigation error: Invalid route</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Check if productId is missing
  if (!productId) {
    console.error('SingleProductScreen: Missing productId');
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>Invalid product ID</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBuyNow = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to make a purchase', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }

    // TODO: Implement buy now functionality
    Alert.alert('Buy Now', `Proceeding to checkout for ${product?.name}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <CommonNavbar
          title="Product Details"
          showIcons={{
            cart: true,
            orders: true,
            wishlist: true,
            profile: true,
          }}
        />
        <SingleProductSkeleton />
      </SafeAreaView>
    );
  }

  if (error) {
    console.error('SingleProductScreen: Error state:', error);
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Text style={styles.debugText}>Product ID: {productId}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.errorText}>Product not found</Text>
        <Text style={styles.debugText}>Product ID: {productId}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CommonNavbar
        title="Product Details"
        cartCount={cartCount}
        showIcons={{ cart: true, orders: true }}
      />
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} />
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.headerSection}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>${product.price}</Text>
          </View>

          <View style={styles.metaSection}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Rating:</Text>
              <Text style={styles.ratingText}>
                ⭐ {product.rating} ({product.numReviews} reviews)
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Stock:</Text>
              <Text
                style={[
                  styles.stockText,
                  product.countInStock > 0 ? styles.inStock : styles.outOfStock,
                ]}
              >
                {product.countInStock > 0
                  ? `${product.countInStock} available`
                  : 'Out of stock'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Category:</Text>
              <Text style={styles.metaValue}>
                {typeof product.category === 'object' &&
                (product.category as any)?.name
                  ? (product.category as any).name
                  : product.category || 'N/A'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Brand:</Text>
              <Text style={styles.metaValue}>
                {typeof product.brand === 'object' &&
                (product.brand as any)?.name
                  ? (product.brand as any).name
                  : product.brand || 'N/A'}
              </Text>
            </View>
          </View>

          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          <View style={styles.actionSection}>
            <AddToCartButton
              product={product}
              customStyle={styles.addToCartButton}
            />
            {/* <TouchableOpacity
              style={[
                styles.addToCartButton,
                product.countInStock === 0 && styles.disabledButton,
              ]}
              onPress={handleAddToCart}
              disabled={product.countInStock === 0}
            >
              <Text style={styles.addToCartButtonText}>
                {product.countInStock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Text>
            </TouchableOpacity> */}

            <TouchableOpacity
              style={[
                styles.buyNowButton,
                product.countInStock === 0 && styles.disabledButton,
              ]}
              onPress={handleBuyNow}
              disabled={product.countInStock === 0}
            >
              <Text style={styles.buyNowButtonText}>
                {product.countInStock === 0 ? 'Unavailable' : 'Buy Now'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.babyShopLightWhite,
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: colors.babyShopLightWhite,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.babyShopLightWhite,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.babyShopLightWhite,
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.secondaryText,
    textAlign: 'center',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 18,
    color: colors.babyshopRed,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  retryButton: {
    backgroundColor: colors.babyshopSky,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  retryButtonText: {
    color: colors.babyWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  imageContainer: {
    backgroundColor: colors.babyWhite,
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.babyShopLightWhite,
  },
  productImage: {
    width: width * 0.85,
    height: width * 0.85,
    resizeMode: 'contain',
    borderRadius: 12,
  },
  contentContainer: {
    backgroundColor: colors.babyWhite,
    marginHorizontal: 12,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderRadius: 16,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    marginBottom: 20,
  },
  headerSection: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightBorder,
  },
  productName: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primaryText,
    marginBottom: 8,
    lineHeight: 32,
  },
  productPrice: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.babyshopSky,
  },
  metaSection: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightBorder,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingVertical: 4,
  },
  metaLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryText,
  },
  metaValue: {
    fontSize: 16,
    color: colors.secondaryText,
    fontWeight: '500',
  },
  ratingText: {
    fontSize: 16,
    color: colors.babyYellow,
    fontWeight: '600',
  },
  stockText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inStock: {
    color: colors.babyGreen,
  },
  outOfStock: {
    color: colors.babyshopRed,
  },
  descriptionSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryText,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: colors.secondaryText,
    lineHeight: 26,
    fontWeight: '400',
  },
  actionSection: {
    gap: 16,
  },
  addToCartButton: {
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  addToCartButtonText: {
    color: colors.babyWhite,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  buyNowButton: {
    backgroundColor: colors.babyshopSky,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  buyNowButtonText: {
    color: colors.babyWhite,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  disabledButton: {
    backgroundColor: colors.mediumGray,
    opacity: 0.5,
    elevation: 0,
    shadowOpacity: 0,
  },
  debugText: {
    fontSize: 12,
    color: colors.mutedText,
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  secondaryButton: {
    backgroundColor: colors.softGray,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 12,
    elevation: 1,
    shadowColor: colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
});

export default SingleProductScreen;
