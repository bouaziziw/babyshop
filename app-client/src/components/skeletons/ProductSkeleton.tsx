import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Skeleton from './Skeleton';
import colors from '../../constants/colors';

const { width } = Dimensions.get('window');
const productWidth = (width - 45) / 2; // 15px padding on each side + 15px between items

const ProductSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Product Image */}
      <Skeleton
        width={productWidth - 20}
        height={150}
        borderRadius={8}
        style={styles.imageSkeleton}
      />

      {/* Product Name */}
      <Skeleton
        width="90%"
        height={16}
        borderRadius={4}
        style={styles.titleSkeleton}
      />

      {/* Product Price */}
      <Skeleton
        width="60%"
        height={14}
        borderRadius={4}
        style={styles.priceSkeleton}
      />

      {/* Add to Cart Button */}
      <Skeleton
        width="100%"
        height={36}
        borderRadius={6}
        style={styles.buttonSkeleton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: productWidth,
    backgroundColor: colors.babyWhite,
    borderRadius: 12,
    padding: 10,
    marginBottom: 15,
    shadowColor: colors.shadowColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    alignItems: 'center',
  },
  imageSkeleton: {
    marginBottom: 10,
  },
  titleSkeleton: {
    marginBottom: 8,
  },
  priceSkeleton: {
    marginBottom: 10,
  },
  buttonSkeleton: {
    marginTop: 5,
  },
});

export default ProductSkeleton;
