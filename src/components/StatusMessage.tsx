import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadow } from "@/components/theme";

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

type ConfirmDialogProps = {
  visible: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Fenêtre « Vous êtes sûr ? » : un Modal plutôt qu'Alert.alert, qui ne s'affiche pas sur le web.
export function ConfirmDialog({ visible, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal style={styles.dialog}>
          <Text accessibilityRole="header" style={styles.dialogTitle}>Vous êtes sûr ?</Text>
          <Text style={styles.dialogMessage}>{message}</Text>
          <View style={styles.dialogActions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.dialogButton, styles.noButton, pressed && styles.pressed]}
            >
              <Text style={styles.noText}>Non</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={({ pressed }) => [styles.dialogButton, styles.yesButton, pressed && styles.pressed]}
            >
              <Text style={styles.yesText}>Oui</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "rgba(18, 58, 44, 0.55)" },
  dialog: {
    ...shadow,
    width: "100%",
    maxWidth: 380,
    gap: 10,
    padding: 22,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  dialogTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  dialogMessage: { fontSize: 16, lineHeight: 22, color: colors.secondary },
  dialogActions: { flexDirection: "row", gap: 10, marginTop: 8 },
  dialogButton: { flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: radius.md },
  noButton: { backgroundColor: colors.selection },
  yesButton: { backgroundColor: colors.forest },
  noText: { fontSize: 16, fontWeight: "700", color: colors.accent },
  yesText: { fontSize: 16, fontWeight: "700", color: colors.onForest },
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
