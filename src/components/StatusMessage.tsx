import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/components/theme";

type Props = {
  message: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

export default function StatusMessage({ message, loading, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator color={colors.accent} accessibilityLabel={message} />
      ) : (
        <View style={styles.icon}>
          <Ionicons name="fish-outline" size={28} color={colors.accent} />
        </View>
      )}
      <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 32, gap: 16, alignItems: "center" },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.selection,
  },
  message: { fontSize: 16, lineHeight: 24, textAlign: "center", color: colors.secondary },
  action: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  actionText: { fontSize: 14, fontWeight: "700", color: colors.surface },
  pressed: { opacity: 0.7 },
});
