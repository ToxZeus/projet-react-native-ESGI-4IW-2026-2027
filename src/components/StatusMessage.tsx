import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/components/theme";

type Props = {
  message: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

export default function StatusMessage({ message, loading, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator color={colors.accent} accessibilityLabel={message} />}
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
  message: { fontSize: 16, lineHeight: 24, textAlign: "center", color: colors.secondary },
  action: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  actionText: { fontSize: 14, fontWeight: "600", color: colors.surface },
  pressed: { opacity: 0.7 },
});
