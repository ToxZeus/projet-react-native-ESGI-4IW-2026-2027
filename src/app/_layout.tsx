import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { AuthProvider } from "@/context/AuthContext";
import { TripsProvider } from "@/context/TripsContext";
import { useAuth } from "@/hooks/useAuth";

// Un détail ouvert directement par son URL garde une flèche de retour vers les onglets.
export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  return (
    <AuthProvider>
      <TripsProvider>
        <RootStack />
      </TripsProvider>
    </AuthProvider>
  );
}

// Placée sous les Providers, la pile peut lire l'utilisateur avec useAuth().
function RootStack() {
  const { user, initializing } = useAuth();

  // Tant que la session n'est pas vérifiée, on n'affiche pas la pile : sinon l'utilisateur
  // serait considéré comme déconnecté et l'URL demandée (un détail après F5) serait perdue.
  if (initializing) {
    return (
      <View style={styles.loading}>
        <StatusBar style="dark" />
        <StatusMessage loading message="Vérification de la session…" />
      </View>
    );
  }

  const signedIn = user !== null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerTransparent: false,
          headerStyle: { backgroundColor: colors.forestDark },
          headerTintColor: colors.onForest,
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "" }} />
          <Stack.Screen name="stations/[id]" options={{ title: "Station" }} />
          <Stack.Screen name="spots" options={{ title: "Mes coins de pêche" }} />
          <Stack.Screen name="catches/new" options={{ title: "Nouvelle prise" }} />
          <Stack.Screen name="catches/[id]" options={{ title: "Modifier la prise" }} />
          <Stack.Screen name="trips/new" options={{ title: "Nouvelle sortie" }} />
          <Stack.Screen name="trips/[id]" options={{ title: "Modifier la sortie" }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)/sign-in" options={{ title: "Connexion" }} />
          <Stack.Screen name="(auth)/sign-up" options={{ title: "Inscription" }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", backgroundColor: colors.background },
});
