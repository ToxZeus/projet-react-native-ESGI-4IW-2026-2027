import { Ionicons } from "@expo/vector-icons";
import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/components/theme";

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Page introuvable" }} />
      <View style={styles.container}>
        <View style={styles.icon}>
          <Ionicons name="fish-outline" size={40} color={colors.lure} />
        </View>
        <Text style={styles.title}>Cette page n&apos;existe pas.</Text>
        <Link href="/" style={styles.link}>Retour à l&apos;accueil</Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 20, backgroundColor: colors.background },
  icon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.forest,
  },
  title: { fontSize: 20, fontWeight: "700", color: colors.text },
  link: { fontSize: 16, fontWeight: "600", color: colors.accent, textDecorationLine: "underline" },
});
