import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { store } from './src/store/store';
import { LoginScreen } from './src/screens/auth/LoginScreen';
import { RegisterScreen } from './src/screens/auth/RegisterScreen';
import POSScreen from './src/screens/pos/POSScreen';
import ProductGridScreen from './src/screens/pos/ProductGridScreen';
import CartScreen from './src/screens/pos/CartScreen';
import PaymentScreen from './src/screens/pos/PaymentScreen';
import ReceiptScreen from './src/screens/pos/ReceiptScreen';
import InventoryScreen from './src/screens/inventory/InventoryScreen';
import StockAdjustmentScreen from './src/screens/inventory/StockAdjustmentScreen';
import ReceiveInventoryScreen from './src/screens/inventory/ReceiveInventoryScreen';
import LowStockAlertsScreen from './src/screens/inventory/LowStockAlertsScreen';
import apiService from './src/services/api';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from './src/store/store';
import { getCurrentUser } from './src/store/slices/authSlice';
import { ActivityIndicator, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animationEnabled: true,
      gestureEnabled: true,
      gestureDirection: 'horizontal',
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// POS Stack (includes all POS-related screens)
const POSStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerTintColor: '#2196F3',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <Stack.Screen
      name="POSHome"
      component={POSScreen}
      options={{
        title: 'Point of Sale',
      }}
    />
    <Stack.Screen
      name="ProductGrid"
      component={ProductGridScreen}
      options={{
        title: 'Browse Products',
      }}
    />
    <Stack.Screen
      name="Cart"
      component={CartScreen}
      options={{
        title: 'Shopping Cart',
      }}
    />
    <Stack.Screen
      name="Payment"
      component={PaymentScreen}
      options={{
        title: 'Payment',
      }}
    />
    <Stack.Screen
      name="Receipt"
      component={ReceiptScreen}
      options={{
        title: 'Receipt',
        headerLeft: () => null,
      }}
    />
  </Stack.Navigator>
);

// Inventory Stack Navigator
const InventoryStackNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      headerTintColor: '#2196F3',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}
  >
    <Stack.Screen
      name="InventoryHome"
      component={InventoryScreen}
      options={{
        title: 'Inventory Management',
      }}
    />
    <Stack.Screen
      name="StockAdjustment"
      component={StockAdjustmentScreen}
      options={{
        title: 'Adjust Stock',
      }}
    />
    <Stack.Screen
      name="ReceiveInventory"
      component={ReceiveInventoryScreen}
      options={{
        title: 'Receive Inventory',
      }}
    />
    <Stack.Screen
      name="LowStockAlerts"
      component={LowStockAlertsScreen}
      options={{
        title: 'Low Stock Alerts',
      }}
    />
  </Stack.Navigator>
);

// Main Tab Navigator
const MainStack = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: '#999',
      tabBarStyle: {
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 8,
        paddingBottom: 8,
      },
    }}
  >
    <Tab.Screen
      name="POS"
      component={POSStackNavigator}
      options={{
        tabBarLabel: 'POS',
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="store-outline" color={color} size={size} />
        ),
      }}
    />
    <Tab.Screen
      name="Inventory"
      component={InventoryStackNavigator}
      options={{
        tabBarLabel: 'Inventory',
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="warehouse" color={color} size={size} />
        ),
      }}
    />
    {/* Additional tabs can be added here in future phases */}
    {/* <Tab.Screen
      name="Analytics"
      component={AnalyticsScreen}
      options={{
        tabBarLabel: 'Analytics',
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons name="chart-box-outline" color={color} size={size} />
        ),
      }}
    /> */}
  </Tab.Navigator>
);

const RootNavigator = () => {
  const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await apiService.initializeTokens();
        // Optionally fetch current user
        // await dispatch(getCurrentUser()).unwrap();
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setInitializing(false);
      }
    };

    initializeApp();
  }, [dispatch]);

  if (initializing || loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return isAuthenticated ? <MainStack /> : <AuthStack />;
};

export default function App() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}
