import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router/js-tabs";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, forestGradient } from "@/components/theme";

// Titre et sous-titre du bandeau de chaque onglet.
const HERO_TEXT: Record<string, { title: string; subtitle: string }> = {
  index: { title: "Catalogue des stations", subtitle: "Au fil de l'eau, de station en station" },
  catches: { title: "Mes prises", subtitle: "Le carnet de vos plus belles prises" },
  trips: { title: "Sorties planifiées", subtitle: "Préparez vos prochaines parties de pêche" },
  account: { title: "Mon compte", subtitle: "Votre profil de pêcheur" },
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        // Le bandeau décoratif remplace l'en-tête par défaut de chaque onglet.
        header: ({ route }) => <Hero {...(HERO_TEXT[route.name] ?? { title: route.name, subtitle: "" })} />,
        tabBarActiveTintColor: colors.lure,
        tabBarInactiveTintColor: colors.onForestMuted,
        tabBarStyle: { backgroundColor: colors.forestDark, borderTopWidth: 0 },
        tabBarLabelStyle: { fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Catalogue",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name={focused ? "fish" : "fish-outline"} size={size} color={focused ? colors.lure : colors.onForestMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="catches"
        options={{
          title: "Prises",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name={focused ? "trophy" : "trophy-outline"} size={size} color={focused ? colors.lure : colors.onForestMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: "Sorties",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name={focused ? "calendar" : "calendar-outline"} size={size} color={focused ? colors.lure : colors.onForestMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Compte",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={focused ? colors.lure : colors.onForestMuted} />
          ),
        }}
      />
    </Tabs>
  );
}

// Assez de vaguelettes pour couvrir un écran large ; le surplus est masqué.
const WAVES = Array.from({ length: 48 }, (_, index) => index);
const WAVE_SIZE = 44;

// Bandeau décoratif : dégradé vert, ondes, sur-titre « ÇA MORD » et vagues sable en bas.
function Hero({ title, subtitle }: { title: string; subtitle: string }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
      <View style={styles.ripples}>
        {[220, 160, 100, 44].map((size) => (
          <View key={size} style={[styles.ripple, { width: size, height: size, borderRadius: size / 2 }]} />
        ))}
      </View>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Ionicons name="fish" size={14} color={colors.lure} />
          <Text style={styles.overline}>ÇA MORD</Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {subtitle !== "" && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.waves}>
        {WAVES.map((index) => <View key={index} style={styles.wave} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { ...forestGradient, overflow: "hidden", paddingBottom: 40 },
  ripples: { pointerEvents: "none", position: "absolute", top: -40, right: -50, width: 220, height: 220, alignItems: "center", justifyContent: "center" },
  ripple: { position: "absolute", borderWidth: 1, borderColor: "rgba(243, 241, 231, 0.09)" },
  content: { width: "100%", maxWidth: 1200, alignSelf: "center", paddingHorizontal: 20, gap: 4 },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  overline: { fontSize: 12, fontWeight: "800", letterSpacing: 2, color: colors.lure },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "800", color: colors.onForest },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.onForestMuted },
  waves: { pointerEvents: "none", position: "absolute", left: -WAVE_SIZE / 2, bottom: -WAVE_SIZE * 0.62, flexDirection: "row" },
  wave: { width: WAVE_SIZE, height: WAVE_SIZE, marginRight: -6, borderRadius: WAVE_SIZE / 2, backgroundColor: colors.background },
});
