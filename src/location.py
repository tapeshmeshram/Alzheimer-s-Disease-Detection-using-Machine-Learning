"""
Location and Geographical Distance Utilities
Calculates Haversine geographical distance between coordinates.
"""

import math
from typing import Tuple, Dict

EARTH_RADIUS_KM = 6371.0088

# Reference coordinates for major metropolitan and tier-2 health hubs
CITY_COORDINATES: Dict[str, Tuple[float, float]] = {
    "nashik": (19.9975, 73.7898),
    "mumbai": (19.0760, 72.8777),
    "pune": (18.5204, 73.8567),
    "bengaluru": (12.9716, 77.5946),
    "bangalore": (12.9716, 77.5946),
    "new delhi": (28.6139, 77.2090),
    "delhi": (28.6139, 77.2090),
    "gurugram": (28.4595, 77.0266),
    "hyderabad": (17.3850, 78.4867),
    "chennai": (13.0827, 80.2707),
    "kolkata": (22.5726, 88.3639),
    "ahmedabad": (23.0225, 72.5714),
    "kochi": (9.9312, 76.2673),
    "nagpur": (21.1458, 79.0882),
    "london": (51.5074, -0.1278),
    "paris": (48.8566, 2.3522),
    "berlin": (52.5200, 13.4050),
    "zurich": (47.3769, 8.5417),
    "stockholm": (59.3293, 18.0686),
    "amsterdam": (52.3676, 4.9041),
    "barcelona": (41.3879, 2.1699),
    "chicago": (41.8781, -87.6298),
    "new york": (40.7128, -74.0060),
    "boston": (42.3601, -71.0589),
    "san francisco": (37.7749, -122.4194),
    "rochester": (44.0225, -92.4667),
    "baltimore": (39.2904, -76.6122),
    "toronto": (43.6532, -79.3832),
    "montreal": (45.5017, -73.5673),
    "tokyo": (35.6762, 139.6503),
    "seoul": (37.5665, 126.9780),
    "singapore": (1.3521, 103.8198),
    "beijing": (39.9042, 116.4074),
    "abu dhabi": (24.4539, 54.3773),
    "dubai": (25.2048, 55.2708),
    "sydney": (-33.8688, 151.2093),
    "melbourne": (-37.8136, 144.9631),
    "auckland": (-36.8485, 174.7633),
    "sao paulo": (-23.5505, -46.6333),
    "buenos aires": (-34.6037, -58.3816),
    "cape town": (-33.9249, 18.4241),
}


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Computes great-circle distance between two geographic coordinates on Earth
    using the Haversine formula.

    Formula:
        a = sin²(Δφ/2) + cos(φ1) * cos(φ2) * sin²(Δλ/2)
        c = 2 * atan2(√a, √(1−a))
        d = R * c
    where φ is latitude, λ is longitude in radians, R = 6371.0088 km.

    Returns:
        Distance in kilometers (float rounded to 2 decimal places).
    """
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2)
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    distance = EARTH_RADIUS_KM * c
    return round(distance, 2)


def resolve_coordinates(location_input: str) -> Tuple[float, float, str]:
    """
    Resolves freeform location strings (e.g. 'Nashik' or '19.99, 73.78')
    into (latitude, longitude, normalized_name).
    """
    cleaned = location_input.strip()
    # Check if comma-separated lat/lon
    if "," in cleaned:
        parts = [p.strip() for p in cleaned.split(",")]
        if len(parts) == 2:
            try:
                lat = float(parts[0])
                lon = float(parts[1])
                if -90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0:
                    return lat, lon, f"Custom Coordinates ({lat:.3f}, {lon:.3f})"
            except ValueError:
                pass

    lookup_key = cleaned.lower()
    if lookup_key in CITY_COORDINATES:
        lat, lon = CITY_COORDINATES[lookup_key]
        return lat, lon, cleaned.title()

    # Partial match
    for city, coords in CITY_COORDINATES.items():
        if city in lookup_key or lookup_key in city:
            return coords[0], coords[1], city.title()

    # Default fallback to Nashik as requested in baseline specs
    default_lat, default_lon = CITY_COORDINATES["nashik"]
    return default_lat, default_lon, f"Nashik (Default from '{cleaned}')"
