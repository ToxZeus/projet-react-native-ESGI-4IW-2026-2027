import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius, shadow } from "@/components/theme";
import { useAuth } from "@/hooks/useAuth";
import { signOut, toAuthMessage } from "@/services/auth-service";

export default function Account() {
  const { user } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string>();

  // Après la déconnexion, Stack.Protected renvoie vers l'écran de connexion.
  const handleSignOut = async () => {
    setSigningOut(true);
    setError(undefined);
    try {
      await signOut();
    } catch (err) {
      setError(toAuthMessage(err));
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={26} color={colors.lure} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Adresse e-mail</Text>
            <View style={styles.valueRow}>
              <Ionicons name="mail-outline" size={16} color={colors.secondary} />
              <Text style={styles.value}>{user?.email}</Text>
            </View>
          </View>
        </View>
        {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: signingOut }}
          disabled={signingOut}
          onPress={handleSignOut}
          style={({ pressed }) => [styles.button, (pressed || signingOut) && styles.pressed]}
        >
          {signingOut ? (
            <ActivityIndicator color={colors.onForest} />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={18} color={colors.onForest} />
              <Text style={styles.buttonText}>Se déconnecter</Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingTop: 4, gap: 20 },
  card: {
    ...shadow,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.forest,
  },
  field: { flex: 1, gap: 4 },
  label: { fontSize: 13, fontWeight: "700", color: colors.secondary, textTransform: "uppercase", letterSpacing: 0.5 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  value: { flexShrink: 1, fontSize: 16, lineHeight: 24, color: colors.text },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  button: {
    minHeight: 50,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.forest,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.onForest },
  pressed: { opacity: 0.7 },
});
