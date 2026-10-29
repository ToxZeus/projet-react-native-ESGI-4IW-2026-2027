import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { DEFAULT_STATION_FILTERS, type Station, type StationFilters } from "@/models/station";

type Props = {
  stations: Station[];
  filters: StationFilters;
  onFiltersChange: (filters: StationFilters) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
};

const SPECIES_FILTERS: StationFilters["species"][] = [
  "all", "brochet", "truite", "carpe", "perche", "sandre", "silure",
];

const colors = {
  background: "#f7faf7",
  surface: "#ffffff",
  text: "#172e24",
  secondary: "#52665a",
  accent: "#1b5e20",
  selection: "#e6f4ea",
  border: "#c8d5cc",
};

export default function StationList({
  stations, filters, onFiltersChange, isLoading, error, onRetry,
}: Props) {
  return (
    <FlatList
      data={isLoading || error ? [] : stations}
      keyExtractor={(station) => station.id}
      style={styles.list}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Catalogue des stations</Text>
          <Text style={styles.description}>Explore les rivières et leurs espèces de poissons.</Text>
          <Text style={styles.demo}>Démonstration : stations et espèces fictives.</Text>
          <Text style={styles.label}>Rechercher une station</Text>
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
          <Text style={styles.label}>Espèce de poisson</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
            {SPECIES_FILTERS.map((species) => {
              const selected = filters.species === species;
              return (
                <Pressable
                  key={species}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onFiltersChange({ ...filters, species })}
                  style={({ pressed }) => [styles.filter, selected && styles.selectedFilter, pressed && styles.pressed]}
                >
                  <Text style={[styles.filterText, selected && styles.selectedFilterText]}>
                    {species === "all" ? "Toutes" : species}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {!isLoading && !error && (
            <Text accessibilityLiveRegion="polite" style={styles.count}>
              {stations.length} station{stations.length === 1 ? "" : "s"} trouvée{stations.length === 1 ? "" : "s"}
            </Text>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.station}>
          <Text accessibilityRole="header" style={styles.stationName}>{item.name}</Text>
          <Text style={styles.river}>{item.river}</Text>
          <Text style={styles.description}>{item.department}</Text>
          <Text style={styles.species}>Espèces : {item.species.join(", ")}</Text>
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          {isLoading ? (
            <>
              <ActivityIndicator color={colors.accent} accessibilityLabel="Chargement des stations" />
              <Text style={styles.description}>Chargement des stations…</Text>
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.stationName}>
                {error ? "Chargement impossible" : "Aucune station trouvée"}
              </Text>
              <Text accessibilityLiveRegion="polite" style={styles.description}>
                {error ?? "Essaie une autre recherche ou une autre espèce."}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={error ? onRetry : () => onFiltersChange(DEFAULT_STATION_FILTERS)}
                style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              >
                <Text style={styles.selectedFilterText}>{error ? "Réessayer" : "Réinitialiser les filtres"}</Text>
              </Pressable>
            </>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
  header: { gap: 12, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  description: { fontSize: 16, lineHeight: 24, color: colors.secondary },
  demo: { fontSize: 14, lineHeight: 20, color: colors.accent },
  label: { marginTop: 8, fontSize: 16, fontWeight: "600", color: colors.text },
  search: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.surface, fontSize: 16, color: colors.text },
  filters: { gap: 8 },
  filter: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 24, backgroundColor: colors.selection },
  selectedFilter: { backgroundColor: colors.accent },
  filterText: { fontSize: 14, color: colors.accent, textTransform: "capitalize", fontWeight: "600" },
  selectedFilterText: { fontSize: 14, color: colors.surface, fontWeight: "600" },
  pressed: { opacity: 0.7 },
  count: { marginTop: 12, fontSize: 14, color: colors.secondary, fontVariant: ["tabular-nums"] },
  station: { gap: 4, paddingVertical: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  stationName: { fontSize: 20, fontWeight: "600", color: colors.text },
  river: { fontSize: 16, fontWeight: "500", color: colors.text },
  species: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.accent },
  empty: { paddingVertical: 32, gap: 16, alignItems: "center" },
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, backgroundColor: colors.accent },
});
