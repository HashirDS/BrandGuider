import "react-native-gesture-handler";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useApp } from "./src/store/AppStore";
import { AuthScreen } from "./src/screens/AuthScreen";
import { ResetScreen } from "./src/screens/ResetScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { PlannerScreen } from "./src/screens/PlannerScreen";
import { AnalyticsScreen } from "./src/screens/AnalyticsScreen";
import { InsightsScreen } from "./src/screens/InsightsScreen";
import { NotifyScreen } from "./src/screens/NotifyScreen";
import { AdminScreen } from "./src/screens/AdminScreen";
import { HelpScreen } from "./src/screens/HelpScreen";
import { MoreScreen } from "./src/screens/MoreScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { GoalsScreen } from "./src/screens/GoalsScreen";
import { colors } from "./src/theme";
import { Ionicons } from "@expo/vector-icons";
import { prepareNotifications } from "./src/services/notify";

function TabIcon({ name, color }: { name: keyof typeof Ionicons.glyphMap; color: string }) {
  return <Ionicons name={name} size={22} color={color} />;
}

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.ink, card: colors.ink2, text: colors.cream, border: colors.line, primary: colors.gold },
};

function UserTabs() {
  const { notifications } = useApp();
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.ink2 },
        headerTintColor: colors.cream,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.ink2,
          borderTopColor: colors.line,
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.gold2,
        tabBarInactiveTintColor: colors.mute,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginBottom: 2 },
        tabBarIconStyle: { marginTop: 2 },
      }}
    >
      <Tabs.Screen
        name="Home"
        component={DashboardScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="home" color={color} /> }}
      />
      <Tabs.Screen
        name="Brand"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="person-circle" color={color} /> }}
      />
      <Tabs.Screen
        name="Plan"
        component={PlannerScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="calendar" color={color} /> }}
      />
      <Tabs.Screen
        name="Stats"
        component={AnalyticsScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon name="stats-chart" color={color} /> }}
      />
      <Tabs.Screen
        name="More"
        component={MoreScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon name="grid" color={color} />,
          tabBarBadge: unread || undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger, color: "#fff", fontSize: 10 },
        }}
      />
    </Tabs.Navigator>
  );
}

function UserStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.ink2 }, headerTintColor: colors.cream }}>
      <Stack.Screen name="App" component={UserTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Help" component={HelpScreen} options={{ title: "How to use" }} />
      <Stack.Screen name="AI" component={InsightsScreen} options={{ title: "Tips" }} />
      <Stack.Screen name="Alerts" component={NotifyScreen} options={{ title: "Reminders" }} />
      <Stack.Screen name="Goals" component={GoalsScreen} options={{ title: "Your goal" }} />
    </Stack.Navigator>
  );
}

function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.ink2 }, headerTintColor: colors.cream }}>
      <Stack.Screen name="Admin" component={AdminScreen} options={{ title: "Accounts" }} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Reset" component={ResetScreen} />
    </Stack.Navigator>
  );
}

function Gate() {
  const { ready, user, onboarded } = useApp();
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }
  if (!user) return <AuthStack />;
  if (user.role === "admin") return <AdminStack />;
  if (!onboarded) return <OnboardingScreen />;
  return <UserStack />;
}

export default function App() {
  React.useEffect(() => {
    prepareNotifications().catch(() => undefined);
  }, []);
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="light" />
          <Gate />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
