// Palette « Rivière sauvage » : sable des berges, vert forêt de la rivière, jaune leurre.
// Les clés historiques (background, surface, text, secondary, accent, selection, border)
// gardent le même rôle dans toute l'app.
export const colors = {
  background: "#f3f1e7",
  surface: "#fffdf6",
  text: "#1d2b22",
  secondary: "#5b6b60",
  accent: "#1f5c45",
  selection: "#e3eee6",
  border: "#e0dbc7",
  forest: "#1f5c45",
  forestDark: "#123a2c",
  lure: "#f2b33d",
  onForest: "#f3f1e7",
  onForestMuted: "#b9cdbf",
  onLure: "#1d2b22",
  danger: "#b3261e",
  dangerSoft: "#fbe9e7",
};

export const radius = { sm: 10, md: 14, lg: 18, pill: 999 };

// Ombre douce : shadow* pour iOS, elevation pour Android, boxShadow pour le web.
export const shadow = {
  shadowColor: "#123a2c",
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

// Dégradé du bandeau ; backgroundColor sert de secours si backgroundImage n'est pas géré.
export const forestGradient = {
  backgroundColor: colors.forest,
  backgroundImage: `linear-gradient(160deg, ${colors.forest} 0%, ${colors.forestDark} 100%)`,
} as const;
