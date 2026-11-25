import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/components/theme";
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
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Mon compte</Text>
        <View style={styles.field}>
          <Text style={styles.label}>Adresse e-mail</Text>
          <Text style={styles.value}>{user?.email}</Text>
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
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.buttonText}>Se déconnecter</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, gap: 24 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  field: { gap: 4 },
  label: { fontSize: 14, fontWeight: "600", color: colors.secondary },
  value: { fontSize: 16, lineHeight: 24, color: colors.text },
  error: { fontSize: 14, lineHeight: 20, color: "#b3261e" },
  button: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  buttonText: { fontSize: 16, fontWeight: "600", color: colors.surface },
  pressed: { opacity: 0.7 },
});
