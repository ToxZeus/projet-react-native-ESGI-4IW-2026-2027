import { StyleSheet, Text, View } from 'react-native';
import { useTrips } from '../hooks/useTrips';

const TripsBadge = () => {
    const { trips } = useTrips();

    return (
        <View style={styles.badge}>
            <Text style={styles.text}>Sorties prévues : {trips.length}</Text>
        </View>
    );
};

export default TripsBadge;

const styles = StyleSheet.create({
    badge: {
        alignSelf: 'flex-start',
        borderRadius: 16,
        backgroundColor: '#e6f4ea',
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    text: {
        color: '#1b5e20',
        fontWeight: '600',
    },
});