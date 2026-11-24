import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Station } from "@/models/station";
import { colors } from "@/components/theme";

type Props = {
  station: Station;
  onPlanTrip: (station: Station) => void;
};

export default function StationCard({ station, onPlanTrip }: Props) {
  return (
    <View style={styles.card}>
      <Link href={{ pathname: "/stations/[id]", params: { id: station.id } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Voir le détail de ${station.name}`}
          style={({ pressed }) => [styles.details, pressed && styles.pressed]}
        >
          <Text accessibilityRole="header" style={styles.name}>{station.name}</Text>
          {station.river && <Text style={styles.river}>{station.river}</Text>}
          <Text style={styles.department}>{station.department}</Text>
          <Text style={styles.species}>Espèces : {station.species.join(", ")}</Text>
          <Text style={styles.detailLabel}>Voir le détail</Text>
        </Pressable>
      </Link>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPlanTrip(station)}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <Text style={styles.actionText}>Planifier une sortie</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 4,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  details: { gap: 4, minHeight: 44 },
  detailLabel: { marginTop: 8, fontSize: 14, fontWeight: "600", color: colors.accent, textDecorationLine: "underline" },
  name: { fontSize: 18, fontWeight: "600", color: colors.text },
  river: { fontSize: 15, fontWeight: "500", color: colors.text },
  department: { fontSize: 14, color: colors.secondary },
  species: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.accent },
  action: {
    minHeight: 44,
    marginTop: 12,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  actionText: { fontSize: 14, fontWeight: "600", color: colors.surface },
  pressed: { opacity: 0.7 },
});
