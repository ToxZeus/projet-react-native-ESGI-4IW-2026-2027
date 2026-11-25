import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import AuthForm from "@/components/AuthForm";
import { colors } from "@/components/theme";
import type { Credentials } from "@/models/user";
import { signUp, toAuthMessage } from "@/services/auth-service";

export default function SignUp() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  // Firebase connecte le nouveau compte : Stack.Protected affiche alors les onglets.
  const submit = async (credentials: Credentials) => {
    setSubmitting(true);
    setError(undefined);
    try {
      await signUp(credentials);
    } catch (err) {
      setError(toAuthMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      <AuthForm
        title="Inscription"
        submitLabel="Créer mon compte"
        submitting={submitting}
        error={error}
        onSubmit={submit}
        footer={
          <Link href="/sign-in" style={styles.link}>
            <Text>Déjà un compte ? Connectez-vous</Text>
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
