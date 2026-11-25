import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/components/theme";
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
        <Text accessibilityRole="header" style={styles.species}>{item.species}</Text>
        <Text style={styles.size}>
          {item.lengthCm} cm{item.weightKg !== undefined ? ` · ${item.weightKg} kg` : ""}
        </Text>
        <Text style={styles.spot}>{item.spotName}</Text>
        <Text style={styles.date}>{dateFormat.format(new Date(item.caughtAt))}</Text>
        <Text style={styles.editLabel}>Modifier</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Supprimer la prise : ${item.species}, ${item.lengthCm} cm`}
        onPress={() => onDelete(item.id)}
        style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
      >
        <Text style={styles.deleteText}>Supprimer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  details: { gap: 4, minHeight: 44 },
  species: { fontSize: 18, fontWeight: "600", color: colors.text, textTransform: "capitalize" },
  size: { fontSize: 15, fontWeight: "500", color: colors.text },
  spot: { fontSize: 14, color: colors.secondary },
  date: { fontSize: 14, color: colors.secondary },
  editLabel: { marginTop: 8, fontSize: 14, fontWeight: "600", color: colors.accent, textDecorationLine: "underline" },
  delete: {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#b3261e",
  },
  deleteText: { fontSize: 14, fontWeight: "600", color: "#b3261e" },
  pressed: { opacity: 0.7 },
});
