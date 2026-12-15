import { Ionicons } from "@expo/vector-icons";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, forestGradient, radius, shadow } from "@/components/theme";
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
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Ionicons name="fish" size={30} color={colors.lure} />
        </View>
        <Text style={styles.brandName}>Ça Mord</Text>
        <Text style={styles.tagline}>Votre carnet de pêche, de la rivière à la prise</Text>
      </View>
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
  container: {
    ...shadow,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    gap: 12,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  brand: { alignItems: "center", gap: 6, marginBottom: 8 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    ...forestGradient,
  },
  brandName: { fontSize: 24, fontWeight: "800", color: colors.forest },
  tagline: { fontSize: 14, textAlign: "center", color: colors.secondary },
  title: { marginBottom: 4, fontSize: 24, fontWeight: "700", color: colors.text },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    fontSize: 16,
    color: colors.text,
  },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  button: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.surface },
  pressed: { opacity: 0.7 },
  footer: { alignItems: "center", paddingTop: 8 },
});
