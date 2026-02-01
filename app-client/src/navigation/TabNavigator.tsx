import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../../types';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAuth } from '../hooks/useAuth';
import colors from '../constants/colors';

import { HugeiconsIcon } from '@hugeicons/react-native';
import { Home01Icon, UserIcon } from '@hugeicons/core-free-icons';

const Tab = createBottomTabNavigator<TabParamList>();

// Icon component for tabs using HugeIcons
const TabIcon = ({ name, focused }: { name: string; focused: boolean }) => {
  const iconColor = focused ? colors.babyshopSky : colors.secondaryText;
  const iconSize = 24;

  switch (name) {
    case 'Home':
      return (
        <HugeiconsIcon
          icon={Home01Icon}
          size={iconSize}
          color={iconColor}
          strokeWidth={focused ? 2.5 : 2}
        />
      );
    case 'Profile':
      return (
        <HugeiconsIcon
          icon={UserIcon}
          size={iconSize}
          color={iconColor}
          strokeWidth={focused ? 2.5 : 2}
        />
      );
    default:
      return (
        <HugeiconsIcon
          icon={Home01Icon}
          size={iconSize}
          color={iconColor}
          strokeWidth={2}
        />
      );
  }
};

const renderTabIcon =
  (routeName: keyof TabParamList) =>
  ({ focused }: { focused: boolean }) =>
    <TabIcon name={routeName} focused={focused} />;

const TabNavigator: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: renderTabIcon(route.name),
        tabBarActiveTintColor: colors.babyshopSky,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarStyle: {
          backgroundColor: colors.babyWhite,
          borderTopWidth: 1,
          borderTopColor: colors.lightBorder,
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
        },
        headerStyle: {
          backgroundColor: colors.babyWhite,
          borderBottomWidth: 1,
          borderBottomColor: colors.lightBorder,
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          color: colors.primaryText,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Baby Shop',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: isAuthenticated ? 'Profile' : 'Login Required',
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
