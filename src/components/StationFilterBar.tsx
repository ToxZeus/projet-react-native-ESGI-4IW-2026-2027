import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { StationFilters } from "@/models/station";
import { colors } from "@/components/theme";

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
  search: {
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
  chips: { gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: colors.selection,
  },
  selectedChip: { backgroundColor: colors.accent },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.accent, textTransform: "capitalize" },
  selectedChipText: { color: colors.surface },
  pressed: { opacity: 0.7 },
});
