export interface Trip {
    id: string;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
}

export type TripSection = {
    title: string;
    data: Trip[];
};

export function groupTripsByDate(trips: Trip[]): TripSection[] {
    const groups: Record<string, Trip[]> = {};

    for (const trip of trips) {
        const date = trip.startDate.slice(0, 10);
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(trip);
    }

    return Object.keys(groups)
        .sort()
        .map((date) => ({
            title: `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`,
            data: groups[date],
        }));
}
