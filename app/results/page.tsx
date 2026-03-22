type PostcodeApiResponse = {
  result?: {
    postcode?: string;
    latitude?: number;
    longitude?: number;
    region?: string;
    admin_district?: string;
  };
};

type Station = {
  name: string;
  brand: string;
  petrol: number | null;
  diesel: number | null;
  lat: number | null;
  lng: number | null;
  distance?: string;
  distanceValue?: number;
};

function getBaseUrl() {
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return process.env.NEXT_PUBLIC_BASE_URL || "https://your-app.vercel.app";
}

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatFuelPrice(price: number | null) {
  return price !== null ? `${price}p` : "N/A";
}

function cleanName(name: string) {
  return name
    .replace(/ - PETROL FILLING STATION/i, "")
    .replace(/ PETROL FILLING STATION/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ postcode?: string }>;
}) {
  const { postcode } = await searchParams;
  const baseUrl = getBaseUrl();

  let postcodeData: PostcodeApiResponse | null = null;
  let stations: Station[] = [];

  if (postcode) {
    const postcodeRes = await fetch(
      `${baseUrl}/api/postcode?postcode=${encodeURIComponent(postcode)}`,
      { cache: "no-store" }
    );
    postcodeData = await postcodeRes.json();

    const fuelRes = await fetch(`${baseUrl}/api/fuel`, {
      cache: "no-store",
    });
    const fuelData = await fuelRes.json();
    stations = fuelData.stations ?? [];
  }

  let nearbyStations: Station[] = [];

  if (
    postcodeData?.result?.latitude !== undefined &&
    postcodeData?.result?.longitude !== undefined
  ) {
    const userLat = postcodeData.result.latitude;
    const userLng = postcodeData.result.longitude;

    nearbyStations = stations
      .filter(
        (station) =>
          station.lat !== null &&
          station.lng !== null &&
          (station.petrol !== null || station.diesel !== null)
      )
      .map((station) => {
        const distanceValue = getDistanceKm(
          userLat,
          userLng,
          station.lat as number,
          station.lng as number
        );

        return {
          ...station,
          distanceValue,
          distance: `${distanceValue.toFixed(2)} km`,
        };
      })
      .filter((station) => (station.distanceValue ?? 9999) <= 25)
      .sort((a, b) => {
        if ((a.petrol ?? 9999) !== (b.petrol ?? 9999)) {
          return (a.petrol ?? 9999) - (b.petrol ?? 9999);
        }
        return (a.distanceValue ?? 9999) - (b.distanceValue ?? 9999);
      });
  }

  const cheapest = nearbyStations[0];

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">
          Results for: {postcode || "your area"}
        </h1>

        {postcodeData?.result && (
          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm uppercase tracking-wide text-zinc-400">
              Location found
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              {postcodeData.result.postcode}
            </h2>
            <p className="mt-2 text-zinc-300">
              {postcodeData.result.admin_district}, {postcodeData.result.region}
            </p>
            <p className="mt-1 text-zinc-400">
              Lat: {postcodeData.result.latitude} • Lng:{" "}
              {postcodeData.result.longitude}
            </p>
          </div>
        )}

        {cheapest && (
          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm uppercase tracking-wide text-zinc-400">
              Cheapest nearby petrol
            </p>
            <h2 className="mt-2 text-2xl font-semibold break-words">
              {cleanName(cheapest.name)}
            </h2>
            <p className="mt-1 text-zinc-300">
              {formatFuelPrice(cheapest.petrol)} • {cheapest.distance}
            </p>
          </div>
        )}

        {!cheapest && (
          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p>No nearby stations found.</p>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {nearbyStations.map((station, index) => (
            <div
              key={`${station.name}-${station.lat}-${station.lng}-${index}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold break-words">
                    {cleanName(station.name)}
                  </h2>
                  <p className="text-zinc-400">{station.distance}</p>
                </div>

                {index === 0 && (
                  <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-medium text-black">
                    Cheapest
                  </span>
                )}
              </div>

              <div className="mt-3 flex gap-6 text-zinc-200">
                {station.petrol !== null && (
                  <p>Petrol: {formatFuelPrice(station.petrol)}</p>
                )}
                {station.diesel !== null && (
                  <p>Diesel: {formatFuelPrice(station.diesel)}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}