import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { productAPI } from '../services/api';
import { useCategories } from '../hooks/useApi';
import { Product, Category, HomeScreenNavigationProp } from '../../types';
import {
  HomeCategoryRender,
  HomeProductRender,
} from '../components/renderItems/home-items';
import { CategorySkeleton, ProductSkeleton } from '../components/skeletons';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';
const PER_PAGE = 20;

const HomeScreen: React.FC<{ navigation: HomeScreenNavigationProp }> = ({
  navigation,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [hasMorePages, setHasMorePages] = useState(true);
  const {
    categories,
    loading: categoriesLoading,
    refetch: refetchCategories,
  } = useCategories();

  const fetchProducts = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      try {
        // Batch state updates to prevent flickering
        const updates: Partial<{
          isLoading: boolean;
          isLoadingMore: boolean;
          products: Product[];
          currentPage: number;
          totalProducts: number;
          hasMorePages: boolean;
        }> = {};

        // Only show main loading for initial load
        if (page === 1) {
          updates.isLoading = true;
        } else if (page > 1) {
          updates.isLoadingMore = true;
        }

        // Apply loading state immediately
        if (updates.isLoading) setIsLoading(true);
        if (updates.isLoadingMore) setIsLoadingMore(true);

        const response = await productAPI.getProducts(page, PER_PAGE);

        // Batch all updates together to prevent flickering
        if (reset || page === 1) {
          setProducts(response.products);
          setCurrentPage(1);
        } else {
          setProducts(prev => [...prev, ...response.products]);
          setCurrentPage(page);
        }

        setTotalProducts(response.total);
        setHasMorePages(response.products.length === PER_PAGE);
      } catch (error) {
        Alert.alert('Error', 'Failed to fetch products');
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [],
  ); // Remove the dependency to prevent circular updates

  useEffect(() => {
    fetchProducts(1, true);
  }, [fetchProducts]);

  const loadMoreProducts = () => {
    console.log('load');

    if (!isLoadingMore && hasMorePages) {
      fetchProducts(currentPage + 1, false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh both products and categories
    await Promise.all([
      fetchProducts(1, true),
      refetchCategories(), // Refresh categories
    ]);
    setRefreshing(false);
  };

  const renderProduct = useCallback(
    ({ item }: { item: Product }) => (
      <HomeProductRender item={item} navigation={navigation} />
    ),
    [navigation],
  );

  const renderCategory = useCallback(
    ({ item }: { item: Category }) => (
      <HomeCategoryRender
        _id={item?._id}
        name={item?.name}
        image={item?.image}
        navigation={navigation}
      />
    ),
    [navigation],
  );

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.babyshopSky} />
        <Text style={styles.footerLoaderText}>Loading more products...</Text>
      </View>
    );
  }, [isLoadingMore]);

  const renderCategoriesHeader = useCallback(
    () => (
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>
          {isLoading ? 'Loading Categories...' : 'Categories'}
        </Text>
        {categoriesLoading || isLoading ? (
          <View style={styles.categoriesSkeletonContainer}>
            {[1, 2, 3, 4, 5].map(item => (
              <CategorySkeleton key={item} />
            ))}
          </View>
        ) : (
          <FlatList
            data={categories}
            renderItem={renderCategory}
            keyExtractor={item => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        )}
        <View style={styles.listHeader}>
          <Text style={styles.productsCount}>
            {isLoading
              ? 'Loading products...'
              : `Showing ${products.length} of ${totalProducts} products`}
          </Text>
        </View>
      </View>
    ),
    [
      categories,
      categoriesLoading,
      isLoading,
      renderCategory,
      products.length,
      totalProducts,
    ],
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar */}
      <CommonNavbar
        showLogo={true}
        showBackButton={false}
        showIcons={{
          cart: true,
          orders: true,
          wishlist: true,
          profile: true,
        }}
      />

      {/* Unified ScrollView with Categories and Products */}
      {isLoading ? (
        <FlatList
          data={Array.from({ length: 6 }, (_, i) => i)}
          renderItem={({ item }) => <ProductSkeleton key={item} />}
          keyExtractor={item => `skeleton-${item}`}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.productList}
          ListHeaderComponent={renderCategoriesHeader}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={item => item._id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.productList}
          ListHeaderComponent={renderCategoriesHeader}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={loadMoreProducts}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={6}
          updateCellsBatchingPeriod={100}
          initialNumToRender={6}
          windowSize={10}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.babyshopLightBg,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryText,
  },
  loginButton: {
    backgroundColor: colors.babyshopSky,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  loginButtonText: {
    color: colors.babyWhite,
    fontWeight: '600',
  },
  profileButton: {
    backgroundColor: colors.babyGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  profileButtonText: {
    color: colors.babyWhite,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.secondaryText,
  },
  listHeader: {
    paddingVertical: 10,
  },
  productsCount: {
    fontSize: 14,
    color: colors.mediumGray,
    fontWeight: '500',
  },
  productList: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 0,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerLoaderText: {
    marginTop: 8,
    fontSize: 14,
    color: colors.secondaryText,
  },
  categoriesSection: {
    backgroundColor: colors.babyWhite,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  categoriesLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  categoriesLoaderText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.secondaryText,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginBottom: 5,
  },
  categoriesList: {
    paddingVertical: 5,
  },
  categoriesSkeletonContainer: {
    flexDirection: 'row',
    paddingVertical: 5,
  },
});

export default HomeScreen;
