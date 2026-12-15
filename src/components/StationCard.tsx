import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Station } from "@/models/station";
import { colors, radius, shadow } from "@/components/theme";

type Props = {
  station: Station;
  onPlanTrip: (station: Station) => void;
};

export default function StationCard({ station, onPlanTrip }: Props) {
  return (
    <View style={styles.card}>
      {/* Pas de <Link asChild> : il perd le style d'un Pressable donné sous forme de fonction. */}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Voir le détail de ${station.name}`}
        onPress={() => router.push({ pathname: "/stations/[id]", params: { id: station.id } })}
        style={({ pressed }) => [styles.details, pressed && styles.pressed]}
      >
        <Text accessibilityRole="header" style={styles.name}>{station.name}</Text>
        <View style={styles.meta}>
          <Ionicons name="water-outline" size={15} color={colors.secondary} />
          <Text style={styles.metaText}>
            {station.river ? `${station.river} · ` : ""}{station.department}
          </Text>
        </View>
        {station.species.length > 0 && (
          <View style={styles.species}>
            {station.species.map((species) => <SpeciesChip key={species} species={species} />)}
          </View>
        )}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Voir le détail</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accent} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPlanTrip(station)}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <Ionicons name="calendar-outline" size={16} color={colors.onForest} />
        <Text style={styles.actionText}>Planifier une sortie</Text>
      </Pressable>
    </View>
  );
}

// Puce d'affichage d'une espèce (non cliquable), réutilisée par le détail d'une station.
export function SpeciesChip({ species }: { species: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name="fish" size={13} color={colors.forest} />
      <Text style={styles.chipText}>{species}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.selection,
  },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.forest, textTransform: "capitalize" },
  card: {
    ...shadow,
    flex: 1,
    gap: 4,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  details: { gap: 6, minHeight: 44 },
  name: { fontSize: 18, fontWeight: "700", color: colors.text },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { flexShrink: 1, fontSize: 14, color: colors.secondary },
  species: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 2, marginTop: 6 },
  detailLabel: { fontSize: 14, fontWeight: "600", color: colors.accent },
  action: {
    minHeight: 46,
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.forest,
  },
  actionText: { fontSize: 15, fontWeight: "700", color: colors.onForest },
  pressed: { opacity: 0.7 },
});
