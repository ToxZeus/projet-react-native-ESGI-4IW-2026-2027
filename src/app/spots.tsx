import { useState } from "react";
import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { useSpots } from "@/hooks/useSpots";

export default function SpotsScreen() {
  const { state, reload, removeSpot } = useSpots();
  const [pendingId, setPendingId] = useState<string>();
  const [error, setError] = useState<string>();
  const remove = async (id: string) => {
    if (pendingId) return;
    setPendingId(id);
    setError(undefined);
    setError(await removeSpot(id));
    setPendingId(undefined);
  };

  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
      <FlatList
        data={state.status === "success" ? state.spots : []}
        keyExtractor={(spot) => spot.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Mes coins de pêche</Text>
            {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          </View>
        }
        ListEmptyComponent={state.status === "loading"
          ? <StatusMessage loading message="Chargement de vos coins…" />
          : state.status === "error"
            ? <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
            : <StatusMessage message="Vous n'avez pas encore de coin enregistré. Choisissez une station dans le Catalogue." actionLabel="Voir le Catalogue" onAction={() => router.navigate("/")} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Voir la station ${item.name}`}
              onPress={() => router.push({ pathname: "/stations/[id]", params: { id: item.stationId } })}
              style={({ pressed }) => [styles.details, pressed && styles.dimmed]}
            >
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.note}>{item.note || "Aucune note personnelle"}</Text>
              <Text style={styles.link}>Voir la station et modifier la note</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Retirer ${item.name} de mes coins`}
              disabled={pendingId !== undefined}
              accessibilityState={{ disabled: pendingId !== undefined }}
              onPress={() => remove(item.id)}
              style={({ pressed }) => [styles.remove, (pressed || pendingId !== undefined) && styles.dimmed]}
            >
              <Text style={styles.link}>{pendingId === item.id ? "Retrait en cours…" : "Retirer"}</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const Separator = () => <View style={styles.separator} />;
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
  header: { gap: 12, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  details: { gap: 8, minHeight: 48 },
  name: { fontSize: 18, fontWeight: "600", color: colors.text },
  note: { fontSize: 16, color: colors.secondary },
  link: { fontSize: 16, color: colors.accent },
  remove: { minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 8 },
  dimmed: { opacity: 0.5 },
  error: { fontSize: 14, color: "#b3261e" },
  separator: { height: 12 },
});
