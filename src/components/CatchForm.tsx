import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius, shadow } from "@/components/theme";
import { CATCH_LIMITS, SPECIES, type CatchFormValues } from "@/models/catch";

type Props = {
  initialValues: CatchFormValues;
  submitLabel: string;
  submitting: boolean;
  error?: string;
  onSubmit: (values: CatchFormValues) => void;
};

type TextField = Exclude<keyof CatchFormValues, "species">;

export default function CatchForm({ initialValues, submitLabel, submitting, error, onSubmit }: Props) {
  const [values, setValues] = useState(initialValues);

  const setField = (field: TextField) => (text: string) => setValues({ ...values, [field]: text });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Espèce</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SPECIES.map((species) => {
          const selected = values.species === species;
          return (
            <Pressable
              key={species}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setValues({ ...values, species })}
              style={({ pressed }) => [styles.chip, selected && styles.selectedChip, pressed && styles.pressed]}
            >
              <Text style={[styles.chipText, selected && styles.selectedChipText]}>{species}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.label}>Taille (cm)</Text>
      <TextInput
        accessibilityLabel="Taille en centimètres"
        value={values.lengthCm}
        onChangeText={setField("lengthCm")}
        keyboardType="decimal-pad"
        style={styles.input}
      />

      <Text style={styles.label}>Poids (kg, facultatif)</Text>
      <TextInput
        accessibilityLabel="Poids en kilogrammes, facultatif"
        value={values.weightKg}
        onChangeText={setField("weightKg")}
        keyboardType="decimal-pad"
        style={styles.input}
      />

      <Text style={styles.label}>Lieu</Text>
      <TextInput
        accessibilityLabel="Lieu de la prise"
        value={values.spotName}
        onChangeText={setField("spotName")}
        maxLength={CATCH_LIMITS.spotNameMaxLength}
        style={styles.input}
      />

      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={styles.label}>Latitude</Text>
          <TextInput
            accessibilityLabel="Latitude"
            value={values.latitude}
            onChangeText={setField("latitude")}
            keyboardType="numbers-and-punctuation"
            style={styles.input}
          />
        </View>
        <View style={styles.column}>
          <Text style={styles.label}>Longitude</Text>
          <TextInput
            accessibilityLabel="Longitude"
            value={values.longitude}
            onChangeText={setField("longitude")}
            keyboardType="numbers-and-punctuation"
            style={styles.input}
          />
        </View>
      </View>

      {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: submitting }}
        disabled={submitting}
        onPress={() => onSubmit(values)}
        style={({ pressed }) => [styles.button, (pressed || submitting) && styles.pressed]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text style={styles.buttonText}>{submitLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...shadow, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 8 },
  label: { marginTop: 8, fontSize: 14, fontWeight: "600", color: colors.secondary },
  chips: { gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.selection,
  },
  selectedChip: { backgroundColor: colors.accent },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.accent, textTransform: "capitalize" },
  selectedChipText: { color: colors.surface },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    fontSize: 16,
    color: colors.text,
  },
  row: { flexDirection: "row", gap: 12 },
  column: { flex: 1, gap: 8 },
  error: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.danger },
  button: {
    minHeight: 48,
    marginTop: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.surface },
  pressed: { opacity: 0.7 },
});
