import { useContext } from 'react';
import { TripsContext } from '../context/TripsContext';

export const useTrips = () => {
    const context = useContext(TripsContext);

    if (!context) {
        throw new Error('useTrips ne peut être utilisé en dehors du TripsProvider');
    }   

    return context;
}