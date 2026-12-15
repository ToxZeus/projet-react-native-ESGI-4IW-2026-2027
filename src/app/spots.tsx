import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { colors, radius, shadow } from "@/components/theme";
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
              <View style={styles.top}>
                <View style={styles.pin}>
                  <Ionicons name="location" size={20} color={colors.lure} />
                </View>
                <Text style={styles.name}>{item.name}</Text>
              </View>
              <View style={styles.noteBox}>
                <Ionicons name="document-text-outline" size={16} color={colors.secondary} />
                <Text style={styles.note}>{item.note || "Aucune note personnelle"}</Text>
              </View>
              <View style={styles.linkRow}>
                <Text style={styles.link}>Voir la station et modifier la note</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.accent} />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Retirer ${item.name} de mes coins`}
              disabled={pendingId !== undefined}
              accessibilityState={{ disabled: pendingId !== undefined }}
              onPress={() => remove(item.id)}
              style={({ pressed }) => [styles.remove, (pressed || pendingId !== undefined) && styles.dimmed]}
            >
              <Text style={styles.removeText}>{pendingId === item.id ? "Retrait en cours…" : "Retirer"}</Text>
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
  title: { fontSize: 28, fontWeight: "800", color: colors.forest },
  card: { ...shadow, padding: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  details: { gap: 10, minHeight: 48 },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  pin: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: colors.forest },
  name: { flex: 1, fontSize: 18, fontWeight: "700", color: colors.text },
  noteBox: { flexDirection: "row", gap: 8, padding: 12, borderRadius: radius.md, backgroundColor: colors.background },
  note: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.secondary },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  link: { fontSize: 15, fontWeight: "600", color: colors.accent },
  remove: { minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 12, borderRadius: radius.md, backgroundColor: colors.dangerSoft },
  removeText: { fontSize: 15, fontWeight: "600", color: colors.danger },
  dimmed: { opacity: 0.5 },
  error: { fontSize: 14, color: colors.danger },
  separator: { height: 14 },
});
