import { StyleSheet, Text, View } from "react-native";

export default function Trips() {
  return (
    <View style={styles.container}>
      <Text>Sorties planifiées</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
