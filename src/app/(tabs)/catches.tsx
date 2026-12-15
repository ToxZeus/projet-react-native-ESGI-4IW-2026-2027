import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CatchCard from "@/components/CatchCard";
import StatusMessage, { ConfirmDialog } from "@/components/StatusMessage";
import { colors, radius, shadow } from "@/components/theme";
import { useCatches } from "@/hooks/useCatches";
import type { Catch } from "@/models/catch";

const NO_CATCHES: Catch[] = [];

export default function Catches() {
  const { state, reload, removeCatch } = useCatches();
  const [deleteError, setDeleteError] = useState<string>();

  const handleDelete = async (id: string) => {
    setDeleteError(await removeCatch(id));
  };

  // La suppression n'a lieu qu'après confirmation.
  const [catchToDelete, setCatchToDelete] = useState<Catch>();
  const askDelete = (id: string) => {
    if (state.status === "success") setCatchToDelete(state.catches.find((item) => item.id === id));
  };
  const confirmDelete = () => {
    if (catchToDelete) void handleDelete(catchToDelete.id);
    setCatchToDelete(undefined);
  };

  const empty =
    state.status === "loading" ? (
      <StatusMessage loading message="Chargement de vos prises…" />
    ) : state.status === "error" ? (
      <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
    ) : (
      <StatusMessage message="Aucune prise enregistrée pour le moment." />
    );

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <FlatList
        data={state.status === "success" ? state.catches : NO_CATCHES}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Pas de <Link asChild> : il perd le style d'un Pressable donné sous forme de fonction. */}
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/catches/new")}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle" size={20} color={colors.onLure} />
              <Text style={styles.addButtonText}>Ajouter une prise</Text>
            </Pressable>
            {deleteError && (
              <Text accessibilityLiveRegion="polite" style={styles.error}>{deleteError}</Text>
            )}
          </View>
        }
        ListEmptyComponent={empty}
        renderItem={({ item }) => <CatchCard item={item} onDelete={askDelete} />}
      />
      <ConfirmDialog
        visible={catchToDelete !== undefined}
        message={`Supprimer la prise « ${catchToDelete?.species ?? ""}, ${catchToDelete?.lengthCm ?? ""} cm » ?`}
        onConfirm={confirmDelete}
        onCancel={() => setCatchToDelete(undefined)}
      />
    </SafeAreaView>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingTop: 4, paddingBottom: 32 },
  header: { gap: 12, paddingBottom: 18 },
  addButton: {
    ...shadow,
    minHeight: 52,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.lure,
  },
  addButtonText: { fontSize: 16, fontWeight: "700", color: colors.onLure },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  separator: { height: 14 },
  pressed: { opacity: 0.7 },
});
