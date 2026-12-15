import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadow } from "@/components/theme";
import type { Catch } from "@/models/catch";

type Props = {
  item: Catch;
  onDelete: (id: string) => void;
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

export default function CatchCard({ item, onDelete }: Props) {
  return (
    <View style={styles.card}>
      {/* Pas de <Link asChild> : il perd le style d'un Pressable donné sous forme de fonction. */}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Modifier la prise : ${item.species}, ${item.lengthCm} cm`}
        onPress={() => router.push({ pathname: "/catches/[id]", params: { id: item.id } })}
        style={({ pressed }) => [styles.details, pressed && styles.pressed]}
      >
        <View style={styles.top}>
          <View style={styles.badge}>
            <Ionicons name="fish" size={22} color={colors.lure} />
          </View>
          <View style={styles.titleBlock}>
            <Text accessibilityRole="header" style={styles.species}>{item.species}</Text>
            <Text style={styles.size}>
              {item.lengthCm} cm{item.weightKg !== undefined ? ` · ${item.weightKg} kg` : ""}
            </Text>
          </View>
        </View>
        <View style={styles.meta}>
          <Ionicons name="location-outline" size={15} color={colors.secondary} />
          <Text style={styles.metaText}>{item.spotName}</Text>
        </View>
        <View style={styles.meta}>
          <Ionicons name="calendar-outline" size={15} color={colors.secondary} />
          <Text style={styles.metaText}>{dateFormat.format(new Date(item.caughtAt))}</Text>
        </View>
        <View style={styles.editRow}>
          <Text style={styles.editLabel}>Modifier</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accent} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Supprimer la prise : ${item.species}, ${item.lengthCm} cm`}
        onPress={() => onDelete(item.id)}
        style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
      >
        <Ionicons name="trash-outline" size={16} color={colors.danger} />
        <Text style={styles.deleteText}>Supprimer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...shadow,
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: radius.lg,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  details: { gap: 6, minHeight: 44 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.forest,
  },
  titleBlock: { flex: 1, gap: 2 },
  species: { fontSize: 18, fontWeight: "700", color: colors.text, textTransform: "capitalize" },
  size: { fontSize: 15, fontWeight: "600", color: colors.accent },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { flexShrink: 1, fontSize: 14, color: colors.secondary },
  editRow: { flexDirection: "row", alignItems: "center", gap: 2, marginTop: 6 },
  editLabel: { fontSize: 14, fontWeight: "600", color: colors.accent },
  delete: {
    minHeight: 44,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  deleteText: { fontSize: 14, fontWeight: "600", color: colors.danger },
  pressed: { opacity: 0.7 },
});
