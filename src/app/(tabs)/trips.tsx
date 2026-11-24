import { SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { useTrips } from "@/hooks/useTrips";
import { groupTripsByDate } from "@/models/trip";

export default function Trips() {
  const { trips } = useTrips();
  const sections = groupTripsByDate(trips);

  return (
    <SafeAreaView style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(trip) => trip.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={<Text style={styles.title}>Sorties planifiées</Text>}
        ListEmptyComponent={<StatusMessage message="Aucune sortie planifiée pour le moment." />}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.trip}>
            <Text style={styles.tripName}>{item.name}</Text>
            <Text style={styles.destination}>{item.destination}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 20 },
  title: { marginBottom: 12, fontSize: 28, fontWeight: "700", color: colors.text },
  sectionTitle: {
    paddingVertical: 8,
    fontSize: 18,
    fontWeight: "600",
    color: colors.accent,
  },
  trip: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tripName: { fontSize: 16, fontWeight: "600", color: colors.text },
  destination: { marginTop: 4, fontSize: 14, color: colors.secondary },
});
