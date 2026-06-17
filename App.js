import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';

import { initDatabase } from './src/db/database';
import AuthGate from './src/auth/AuthGate';
import HomeScreen from './src/screens/HomeScreen';
import ListScreen from './src/screens/ListScreen';
import DetailScreen from './src/screens/DetailScreen';
import EditScreen from './src/screens/EditScreen';
import ScanScreen from './src/screens/ScanScreen';
import HelpScreen from './src/screens/HelpScreen';
import ErrorBoundary, { logExternal } from './src/components/ErrorBoundary';
import DebugPanel from './src/components/DebugPanel';
import { colors } from './src/ui/theme';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

if (typeof global !== 'undefined') {
  const g = global;
  const origHandler = g.ErrorUtils?.getGlobalHandler?.();
  g.ErrorUtils?.setGlobalHandler?.((error, isFatal) => {
    logExternal(isFatal ? 'FATAL' : 'GlobalError', error);
    if (typeof origHandler === 'function') origHandler(error, isFatal);
  });
}

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="List"
        component={ListScreen}
        options={{ title: 'Mes identifiants', headerStyle: { backgroundColor: colors.surface } }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ title: 'Détail', headerStyle: { backgroundColor: colors.surface } }}
      />
      <Stack.Screen
        name="Edit"
        component={EditScreen}
        options={({ route }) => ({
          title: route.params?.id == null ? 'Nouvel identifiant' : 'Modifier',
          headerStyle: { backgroundColor: colors.surface },
        })}
      />
    </Stack.Navigator>
  );
}

function ScanStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ScanHome" component={ScanScreen} options={{ title: 'Scanner' }} />
      <Stack.Screen
        name="Edit"
        component={EditScreen}
        options={{ title: 'Nouvel identifiant', headerStyle: { backgroundColor: colors.surface } }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 60, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Accueil: 'home',
            Identifications: 'id-card',
            Scanner: 'scan',
            Aide: 'help-circle',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Accueil" component={HomeStack} />
      <Tab.Screen name="Identifications" component={ListScreen} />
      <Tab.Screen name="Scanner" component={ScanStack} />
      <Tab.Screen name="Aide" component={HelpScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDatabase()
      .catch((e) => logExternal('DB init', e))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onError = (event) => logExternal('window.onerror', event.error || event.message);
    const onRejection = (event) => logExternal('unhandledrejection', event.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AuthGate>
            <NavigationContainer
              onError={(e) => logExternal('Navigation', e)}
              theme={{
                dark: false,
                colors: { primary: colors.primary, background: colors.bg, card: colors.surface, text: colors.text, border: colors.border, notification: colors.danger },
              }}
            >
              <MainTabs />
              <DebugPanel />
            </NavigationContainer>
          </AuthGate>
        </ErrorBoundary>
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
