import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { ProfileScreenNavigationProp } from '../../types';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import colors from '../constants/colors';
import CommonNavbar from '../components/common/CommonNavbar';

import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  UserIcon,
  Login02Icon,
  ShoppingBag01Icon,
} from '@hugeicons/core-free-icons';

const ProfileScreen: React.FC<{ navigation: ProfileScreenNavigationProp }> = ({
  navigation,
}) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  React.useEffect(() => {
    if (!user) {
      // Start animations when component mounts and user is not logged in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.back(1.1)),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [user, fadeAnim, slideAnim, scaleAnim]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          Alert.alert('Success', 'Logged out successfully');
          navigation.navigate('Home');
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <CommonNavbar
          title="Profile"
          cartCount={cartCount}
          showIcons={{ profile: true }}
        />
        <View style={styles.centerContainer}>
          <Animated.View
            style={[
              styles.emptyStateCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              },
            ]}
          >
            {/* Animated Icon */}
            <Animated.View
              style={[
                styles.iconContainer,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <HugeiconsIcon
                icon={UserIcon}
                size={64}
                color={colors.babyshopSky}
                strokeWidth={1.5}
              />
            </Animated.View>

            {/* Welcome Message */}
            <Animated.View
              style={[
                styles.messageContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.welcomeTitle}>Welcome to Baby Shop!</Text>
              <Text style={styles.welcomeSubtitle}>
                Create an account or sign in to access your profile, track
                orders, and enjoy personalized shopping.
              </Text>
            </Animated.View>

            {/* Action Buttons */}
            <Animated.View
              style={[
                styles.buttonContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.8}
              >
                <HugeiconsIcon
                  icon={Login02Icon}
                  size={20}
                  color={colors.babyWhite}
                  strokeWidth={2}
                />
                <Text style={styles.primaryButtonText}>Sign In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => navigation.navigate('Signup')}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>Create Account</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Features Preview */}
            <Animated.View
              style={[
                styles.featuresContainer,
                {
                  opacity: fadeAnim,
                },
              ]}
            >
              <View style={styles.featureItem}>
                <HugeiconsIcon
                  icon={ShoppingBag01Icon}
                  size={20}
                  color={colors.babyshopSky}
                  strokeWidth={2}
                />
                <Text style={styles.featureText}>Track your orders</Text>
              </View>
              <View style={styles.featureItem}>
                <HugeiconsIcon
                  icon={UserIcon}
                  size={20}
                  color={colors.babyshopSky}
                  strokeWidth={2}
                />
                <Text style={styles.featureText}>Manage your profile</Text>
              </View>
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CommonNavbar
        title="Profile"
        cartCount={cartCount}
        showIcons={{ cart: true, orders: true, wishlist: true }}
      />
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Account Information</Text>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{user.name}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user.email}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Role</Text>
            <Text style={styles.infoValue}>{user.role}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>User ID</Text>
            <Text style={styles.infoValue}>{user._id}</Text>
          </View>
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Change Password</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Order History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={[styles.actionButtonText, styles.logoutButtonText]}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray,
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 15,
  },
  emptyStateCard: {
    backgroundColor: colors.babyWhite,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    shadowColor: colors.shadowColor,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    width: '100%',
  },
  iconContainer: {
    marginBottom: 20,
    padding: 20,
    backgroundColor: colors.lightGray,
    borderRadius: 50,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryText,
    textAlign: 'center',
    marginBottom: 10,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.babyshopSky,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: colors.babyshopSky,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: colors.babyWhite,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.babyshopSky,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: colors.babyshopSky,
    fontSize: 16,
    fontWeight: '600',
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.lightBorder,
  },
  featureItem: {
    alignItems: 'center',
    flex: 1,
  },
  featureText: {
    fontSize: 12,
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 6,
  },
  profileHeader: {
    backgroundColor: colors.babyWhite,
    alignItems: 'center',
    paddingVertical: 30,
    marginBottom: 20,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.babyshopSky,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.babyWhite,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: colors.secondaryText,
  },
  infoSection: {
    backgroundColor: colors.babyWhite,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightBorder,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.secondaryText,
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    color: colors.primaryText,
    fontWeight: '500',
  },
  actionsSection: {
    marginHorizontal: 20,
  },
  actionButton: {
    backgroundColor: colors.babyWhite,
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    color: colors.primaryText,
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: colors.error,
    marginTop: 10,
  },
  logoutButtonText: {
    color: colors.babyWhite,
  },
});

export default ProfileScreen;
