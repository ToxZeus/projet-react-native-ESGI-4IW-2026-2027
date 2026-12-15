import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SpeciesChip } from "@/components/StationCard";
import StatusMessage from "@/components/StatusMessage";
import StationSpotEditor from "@/components/StationSpotEditor";
import { colors, forestGradient, radius, shadow } from "@/components/theme";
import { useStation } from "@/hooks/useStation";

export default function StationDetail() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const stationId = typeof id === "string" ? id : undefined;
  const { state, reload } = useStation(stationId);
  const title = state.status === "success"
    ? state.station.name
    : state.status === "not-found" ? "Station introuvable" : "Station";

  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
      <Stack.Screen options={{ title }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {state.status === "loading" && (
          <StatusMessage loading message="Chargement de la station…" />
        )}
        {state.status === "not-found" && (
          <StatusMessage message="Station introuvable : cet identifiant ne correspond à aucune station du catalogue." />
        )}
        {state.status === "error" && (
          <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
        )}
        {state.status === "success" && (
          <View style={styles.details}>
            <View style={styles.banner}>
              <View style={styles.bannerIcon}>
                <Ionicons name="water" size={22} color={colors.lure} />
              </View>
              <Text accessibilityRole="header" style={styles.title}>{state.station.name}</Text>
            </View>
            <View style={styles.card}>
              <Field icon="water-outline" label="Rivière">
                <Text style={styles.value}>{state.station.river || "Rivière non renseignée"}</Text>
              </Field>
              <Field icon="map-outline" label="Département">
                <Text style={styles.value}>{state.station.department}</Text>
              </Field>
              <Field icon="fish-outline" label="Espèces observées">
                {state.station.species.length > 0 ? (
                  <View style={styles.species}>
                    {state.station.species.map((species) => <SpeciesChip key={species} species={species} />)}
                  </View>
                ) : (
                  <Text style={styles.value}>Aucune espèce renseignée</Text>
                )}
              </Field>
              <Field icon="navigate-outline" label="Coordonnées GPS">
                <Text style={styles.value}>Latitude : {state.station.latitude}</Text>
                <Text style={styles.value}>Longitude : {state.station.longitude}</Text>
              </Field>
            </View>
            <StationSpotEditor station={state.station} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type FieldProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  children: ReactNode;
};

function Field({ icon, label, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Ionicons name={icon} size={16} color={colors.accent} />
        <Text style={styles.label}>{label}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
  details: { gap: 20 },
  banner: {
    ...forestGradient,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: radius.lg,
  },
  bannerIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(243, 241, 231, 0.12)",
  },
  title: { flex: 1, fontSize: 24, lineHeight: 30, fontWeight: "800", color: colors.onForest },
  card: {
    ...shadow,
    gap: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  field: { gap: 6 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontSize: 13, fontWeight: "700", color: colors.secondary, textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: 16, lineHeight: 24, color: colors.text },
  species: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
});
