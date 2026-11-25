import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router/js-tabs";
import { colors } from "@/components/theme";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.secondary }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Catalogue",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="fish-outline" size={size} color={focused ? colors.accent : colors.secondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="catches"
        options={{
          title: "Prises",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="trophy-outline" size={size} color={focused ? colors.accent : colors.secondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: "Sorties",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="calendar-outline" size={size} color={focused ? colors.accent : colors.secondary} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Compte",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="person-outline" size={size} color={focused ? colors.accent : colors.secondary} />
          ),
        }}
      />
    </Tabs>
  );
}
