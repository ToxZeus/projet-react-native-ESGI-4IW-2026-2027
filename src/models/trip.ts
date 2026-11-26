export interface Trip {
    id: string;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
}

export type TripInput = Omit<Trip, "id">;

export type TripFormValues = {
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
};

export type TripSection = {
    title: string;
    data: Trip[];
};

export function toTripFormValues(trip?: Trip): TripFormValues {
    const today = new Date().toISOString().slice(0, 10);
    return {
        name: trip?.name ?? "",
        destination: trip?.destination ?? "",
        startDate: trip?.startDate.slice(0, 10) ?? today,
        endDate: trip?.endDate.slice(0, 10) ?? today,
    };
}

export function parseTripForm(values: TripFormValues):
    | { ok: true; input: TripInput }
    | { ok: false; error: string } {
    const name = values.name.trim();
    const destination = values.destination.trim();

    if (!name || name.length > 100) {
        return { ok: false, error: "Le nom doit contenir entre 1 et 100 caractères." };
    }
    if (!destination || destination.length > 100) {
        return { ok: false, error: "La destination doit contenir entre 1 et 100 caractères." };
    }
    if (!isDate(values.startDate) || !isDate(values.endDate)) {
        return { ok: false, error: "Saisissez les dates au format AAAA-MM-JJ." };
    }
    if (values.endDate < values.startDate) {
        return { ok: false, error: "La date de fin doit être après la date de début." };
    }

    return {
        ok: true,
        input: {
            name,
            destination,
            startDate: new Date(`${values.startDate}T00:00:00.000Z`).toISOString(),
            endDate: new Date(`${values.endDate}T00:00:00.000Z`).toISOString(),
        },
    };
}

function isDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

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
