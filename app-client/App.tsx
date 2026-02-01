import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useUserStore } from './src/store';
import { StripeProvider } from '@stripe/stripe-react-native';

function App(): React.JSX.Element {
  const { checkStoredAuth } = useUserStore();

  // Stripe publishable key - same as the web client
  const stripePublishableKey =
    'pk_test_51RiuD8Rc67sBILFSSng3amDBhywiAunsJR0P1WlA1kOpdDJMW6WQH7jcceNLTvYjgEpMF2RVLpKziOQIeabB6A5G00XIBzI3wl';

  useEffect(() => {
    // Check for stored authentication on app start
    checkStoredAuth();
  }, [checkStoredAuth]);

  return (
    <StripeProvider publishableKey={stripePublishableKey}>
      <GestureHandlerRootView>
        <SafeAreaProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </StripeProvider>
  );
}

export default App;
