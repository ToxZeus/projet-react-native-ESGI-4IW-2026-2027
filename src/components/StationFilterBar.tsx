import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { StationFilters } from "@/models/station";
import { colors, radius } from "@/components/theme";

type Props = {
  filters: StationFilters;
  onFiltersChange: (filters: StationFilters) => void;
};

const SPECIES_FILTERS: StationFilters["species"][] = [
  "all", "brochet", "truite", "carpe", "perche", "sandre", "silure",
];

export default function StationFilterBar({ filters, onFiltersChange }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.secondary} />
        <TextInput
          accessibilityLabel="Rechercher par nom, rivière ou département"
          placeholder="Nom, rivière ou département"
          placeholderTextColor={colors.secondary}
          value={filters.search}
          onChangeText={(search) => onFiltersChange({ ...filters, search })}
          autoCorrect={false}
          returnKeyType="search"
          style={styles.search}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SPECIES_FILTERS.map((species) => {
          const selected = filters.species === species;
          return (
            <Pressable
              key={species}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onFiltersChange({ ...filters, species })}
              style={({ pressed }) => [styles.chip, selected && styles.selectedChip, pressed && styles.pressed]}
            >
              {species !== "all" && (
                <Ionicons name="fish" size={14} color={selected ? colors.onForest : colors.accent} />
              )}
              <Text style={[styles.chipText, selected && styles.selectedChipText]}>
                {species === "all" ? "Toutes" : species}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  searchBox: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  search: { flex: 1, minHeight: 48, paddingVertical: 12, fontSize: 16, color: colors.text },
  chips: { gap: 8 },
  chip: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectedChip: { backgroundColor: colors.forest, borderColor: colors.forest },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.accent, textTransform: "capitalize" },
  selectedChipText: { color: colors.onForest },
  pressed: { opacity: 0.7 },
});
