import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import StationSpotEditor from "@/components/StationSpotEditor";
import { colors } from "@/components/theme";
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
            <Text accessibilityRole="header" style={styles.title}>{state.station.name}</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Rivière</Text>
              <Text style={styles.value}>{state.station.river || "Rivière non renseignée"}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Département</Text>
              <Text style={styles.value}>{state.station.department}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Espèces observées</Text>
              <Text style={styles.value}>{state.station.species.join(", ") || "Aucune espèce renseignée"}</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Coordonnées GPS</Text>
              <Text style={styles.value}>Latitude : {state.station.latitude}</Text>
              <Text style={styles.value}>Longitude : {state.station.longitude}</Text>
            </View>
            <StationSpotEditor station={state.station} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
  details: { gap: 24 },
  title: { fontSize: 28, lineHeight: 36, fontWeight: "700", color: colors.text },
  field: { gap: 4 },
  label: { fontSize: 14, fontWeight: "600", color: colors.secondary },
  value: { fontSize: 16, lineHeight: 24, color: colors.text },
});
