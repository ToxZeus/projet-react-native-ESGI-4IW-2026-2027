import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "@/components/theme";
import type { Credentials } from "@/models/user";

type Props = {
  title: string;
  submitLabel: string;
  submitting: boolean;
  error?: string;
  onSubmit: (credentials: Credentials) => void;
  footer: ReactNode;
};

export default function AuthForm({ title, submitLabel, submitting, error, onSubmit, footer }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = () => onSubmit({ email, password });

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <TextInput
        accessibilityLabel="Adresse e-mail"
        placeholder="Adresse e-mail"
        placeholderTextColor={colors.secondary}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="Mot de passe"
        placeholder="Mot de passe"
        placeholderTextColor={colors.secondary}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        style={styles.input}
      />
      {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: submitting }}
        disabled={submitting}
        onPress={submit}
        style={({ pressed }) => [styles.button, (pressed || submitting) && styles.pressed]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text style={styles.buttonText}>{submitLabel}</Text>
        )}
      </Pressable>
      <View style={styles.footer}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", maxWidth: 420, alignSelf: "center", gap: 12 },
  title: { marginBottom: 8, fontSize: 28, fontWeight: "700", color: colors.text },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    fontSize: 16,
    color: colors.text,
  },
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
  footer: { alignItems: "center", paddingTop: 8 },
});
