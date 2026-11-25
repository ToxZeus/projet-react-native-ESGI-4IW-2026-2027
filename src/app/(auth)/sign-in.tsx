import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import AuthForm from "@/components/AuthForm";
import { colors } from "@/components/theme";
import type { Credentials } from "@/models/user";
import { signIn, toAuthMessage } from "@/services/auth-service";

export default function SignIn() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  // En cas de succès, Stack.Protected affiche les onglets : rien d'autre à faire ici.
  const submit = async (credentials: Credentials) => {
    setSubmitting(true);
    setError(undefined);
    try {
      await signIn(credentials);
    } catch (err) {
      setError(toAuthMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      <AuthForm
        title="Connexion"
        submitLabel="Se connecter"
        submitting={submitting}
        error={error}
        onSubmit={submit}
        footer={
          <Link href="/sign-up" style={styles.link}>
            <Text>Pas encore de compte ? Inscrivez-vous</Text>
          </Link>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: "center", padding: 20 },
  link: { fontSize: 15, fontWeight: "600", color: colors.accent, textDecorationLine: "underline" },
});
