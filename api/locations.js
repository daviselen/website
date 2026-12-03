import { geolocation } from "@vercel/functions";
import { captureServerException } from "./posthog.js";
import { OFFICE_COORDINATES } from "../src/data/site.js";

function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function handleLocations(request) {
  const { latitude, longitude } = geolocation(request);

  if (!latitude || !longitude) {
    return Response.json({ ids: OFFICE_COORDINATES.map((l) => l.id) });
  }

  const userLat = parseFloat(latitude);
  const userLng = parseFloat(longitude);

  const ids = [...OFFICE_COORDINATES]
    .sort(
      (a, b) =>
        haversineMiles(userLat, userLng, a.latitude, a.longitude) -
        haversineMiles(userLat, userLng, b.latitude, b.longitude),
    )
    .map((l) => l.id);

  return Response.json({ ids });
}

export async function GET(request) {
  try {
    return await handleLocations(request);
  } catch (error) {
    await captureServerException(error);
    throw error;
  }
}
