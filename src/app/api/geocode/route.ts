import { NextResponse } from "next/server";

interface GeocodeRequestBody {
  lat?: number;
  lng?: number;
}

interface GoogleGeocodeResponse {
  status: string;
  results?: Array<{
    formatted_address: string;
    address_components?: Array<{
      long_name: string;
      types: string[];
    }>;
  }>;
  error_message?: string;
}

interface NominatimResponse {
  display_name?: string;
  address?: {
    suburb?: string;
    neighbourhood?: string;
    city_district?: string;
    city?: string;
    town?: string;
    village?: string;
  };
}

function extractAreaFromGoogle(
  components?: Array<{ long_name: string; types: string[] }>
): string {
  if (!components) return "";
  const preferredTypes = [
    "sublocality_level_1",
    "sublocality",
    "neighborhood",
    "locality",
  ];
  for (const type of preferredTypes) {
    const match = components.find((c) => c.types.includes(type));
    if (match?.long_name) return match.long_name;
  }
  return "";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GeocodeRequestBody;
    const lat = Number(body.lat);
    const lng = Number(body.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        { error: "Valid numeric lat and lng are required." },
        { status: 400 }
      );
    }

    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();

    if (apiKey) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
          `${lat},${lng}`
        )}&key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, { cache: "no-store" });
        const data = (await res.json()) as GoogleGeocodeResponse;

        if (data.status === "OK" && data.results && data.results.length > 0) {
          const top = data.results[0];
          return NextResponse.json({
            formattedAddress: top.formatted_address,
            area: extractAreaFromGoogle(top.address_components),
            lat,
            lng,
            googleMapsUrl,
            source: "google_maps",
          });
        }
      } catch {
        // Fall through to Nominatim fallback
      }
    }

    // Fallback: OpenStreetMap Nominatim
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        String(lat)
      )}&lon=${encodeURIComponent(String(lng))}`;
      const nomRes = await fetch(nomUrl, {
        headers: {
          "User-Agent": "SpeakMe-MSME/1.0",
          "Accept-Language": "en",
        },
        cache: "no-store",
      });
      if (nomRes.ok) {
        const nomData = (await nomRes.json()) as NominatimResponse;
        const area =
          nomData.address?.suburb ||
          nomData.address?.neighbourhood ||
          nomData.address?.city_district ||
          nomData.address?.city ||
          nomData.address?.town ||
          nomData.address?.village ||
          "";

        return NextResponse.json({
          formattedAddress:
            nomData.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          area,
          lat,
          lng,
          googleMapsUrl,
          source: "nominatim",
        });
      }
    } catch {
      // Fall through to coordinate string
    }

    return NextResponse.json({
      formattedAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      area: "",
      lat,
      lng,
      googleMapsUrl,
      source: "coordinates",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
