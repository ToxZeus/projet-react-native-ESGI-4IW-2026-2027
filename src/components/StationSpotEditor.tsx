import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import StatusMessage from "@/components/StatusMessage";
import { colors, radius, shadow } from "@/components/theme";
import { useAuth } from "@/hooks/useAuth";
import { useSpots } from "@/hooks/useSpots";
import { SPOT_LIMITS, toSpotInput, type Spot } from "@/models/spot";
import type { Station } from "@/models/station";

export default function StationSpotEditor({ station }: { station: Station }) {
  const { user } = useAuth();
  const spots = useSpots();
  if (spots.state.status === "loading") return <StatusMessage loading message="Chargement de votre coin…" />;
  if (spots.state.status === "error") {
    return <StatusMessage message={spots.state.message} actionLabel="Réessayer" onAction={spots.reload} />;
  }
  const spot = spots.state.spots.find((item) => item.stationId === station.id);
  return <SpotEditor key={`${user?.uid}:${station.id}`} station={station} spot={spot} {...spots} />;
}

type EditorProps = Pick<ReturnType<typeof useSpots>, "addSpot" | "editSpot" | "removeSpot"> & {
  station: Station;
  spot?: Spot;
};

function SpotEditor({ station, spot, addSpot, editSpot, removeSpot }: EditorProps) {
  const source = JSON.stringify([Boolean(spot), spot?.note ?? ""]);
  const [draft, setDraft] = useState({ source, note: spot?.note ?? "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();
  // Une modification reçue en temps réel doit aussi actualiser le champ de note.
  if (draft.source !== source) setDraft({ source, note: spot?.note ?? "" });

  const run = async (action: () => Promise<string | undefined>, success: string) => {
    if (pending) return;
    setPending(true);
    setError(undefined);
    setMessage(undefined);
    const failure = await action();
    setError(failure);
    if (!failure) setMessage(success);
    setPending(false);
  };

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>Mon coin de pêche</Text>
      <Text style={styles.label}>Note personnelle (facultative)</Text>
      <TextInput
        accessibilityLabel="Note personnelle"
        multiline
        maxLength={SPOT_LIMITS.note}
        editable={!pending}
        value={draft.note}
        onChangeText={(note) => { setDraft({ source, note }); setMessage(undefined); }}
        placeholder="Accès, conseils, meilleur moment pour pêcher…"
        style={styles.input}
      />
      <Text style={styles.hint}>{draft.note.length}/{SPOT_LIMITS.note}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: pending }}
        disabled={pending}
        onPress={() => {
          void run(
            () => spot ? removeSpot(spot.id) : addSpot(toSpotInput(station, draft.note)),
            spot ? "Coin retiré." : "Coin enregistré.",
          );
        }}
        style={({ pressed }) => [styles.button, (pending || pressed) && styles.dimmed]}
      >
        <Text style={styles.buttonText}>{spot ? "Retirer" : "Enregistrer"}</Text>
      </Pressable>
      {spot && (
        <Pressable
          accessibilityRole="button"
          disabled={pending || draft.note.trim() === spot.note}
          accessibilityState={{ disabled: pending || draft.note.trim() === spot.note }}
          onPress={() => { void run(() => editSpot(spot.id, draft.note), "Note enregistrée."); }}
          style={({ pressed }) => [styles.button, (pending || pressed || draft.note.trim() === spot.note) && styles.dimmed]}
        >
          <Text style={styles.buttonText}>Enregistrer la note</Text>
        </Pressable>
      )}
      {pending && <ActivityIndicator accessibilityLabel="Enregistrement en cours" color={colors.accent} />}
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {message && <Text accessibilityLiveRegion="polite" style={styles.label}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...shadow, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 12 },
  title: { fontSize: 20, fontWeight: "700", color: colors.text },
  label: { fontSize: 16, color: colors.text },
  input: { minHeight: 112, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.background, fontSize: 16, color: colors.text, textAlignVertical: "top" },
  hint: { fontSize: 14, color: colors.secondary, textAlign: "right" },
  button: { minHeight: 48, paddingHorizontal: 16, justifyContent: "center", alignItems: "center", borderRadius: radius.md, backgroundColor: colors.accent },
  buttonText: { fontSize: 16, fontWeight: "600", color: colors.surface },
  dimmed: { opacity: 0.5 },
  error: { fontSize: 14, color: colors.danger },
});
