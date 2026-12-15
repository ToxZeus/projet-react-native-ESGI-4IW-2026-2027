import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow } from '@/components/theme';
import { useTrips } from '../hooks/useTrips';

// Lit toujours le nombre de sorties dans le Context ; seul l'affichage devient une tuile.
const TripsBadge = () => {
    const { trips } = useTrips();

    return <StatTile icon="calendar-outline" value={trips.length} label="Sorties prévues" />;
};

export default TripsBadge;

type StatTileProps = {
    value: number | string;
    label: string;
    icon: ComponentProps<typeof Ionicons>['name'];
};

// Tuile de chiffre purement visuelle, réutilisée par le Catalogue pour le nombre de stations.
export function StatTile({ value, label, icon }: StatTileProps) {
    return (
        <View accessible accessibilityLabel={`${label} : ${value}`} style={styles.tile}>
            <Ionicons name={icon} size={18} color={colors.onForestMuted} />
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    tile: {
        ...shadow,
        flex: 1,
        minHeight: 92,
        gap: 2,
        padding: 14,
        borderRadius: radius.md,
        backgroundColor: colors.forest,
    },
    value: { fontSize: 26, lineHeight: 32, fontWeight: '800', color: colors.lure },
    label: { fontSize: 13, fontWeight: '600', color: colors.onForest },
});
