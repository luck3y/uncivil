// Written by art/maps/build_maps.py: change that and run it again.

/** The maps, and what part of the country each shows, in degrees. */
export const REGIONS = {
  war: { west: -96.7, east: -72.1, south: 29.109, north: 40.391, url: new URL('../assets/campaign/map-war.png', import.meta.url).href },
  virginia: { west: -80.25, east: -75.25, south: 36.951, north: 39.149, url: new URL('../assets/campaign/map-virginia.png', import.meta.url).href },
  maryland: { west: -79.75, east: -75.35, south: 38.046, north: 39.954, url: new URL('../assets/campaign/map-maryland.png', import.meta.url).href },
  richmond: { west: -79.65, east: -76.05, south: 36.804, north: 38.396, url: new URL('../assets/campaign/map-richmond.png', import.meta.url).href },
  valley: { west: -79.85, east: -76.45, south: 38.242, north: 39.718, url: new URL('../assets/campaign/map-valley.png', import.meta.url).href },
  rivers: { west: -91.35, east: -86.15, south: 34.775, north: 37.125, url: new URL('../assets/campaign/map-rivers.png', import.meta.url).href },
  mississippi: { west: -98.2, east: -79.6, south: 28.699, north: 37.401, url: new URL('../assets/campaign/map-mississippi.png', import.meta.url).href },
  vicksburg: { west: -94.9, east: -84.9, south: 30.506, north: 35.194, url: new URL('../assets/campaign/map-vicksburg.png', import.meta.url).href },
  tennessee: { west: -90.55, east: -82.35, south: 34.353, north: 38.047, url: new URL('../assets/campaign/map-tennessee.png', import.meta.url).href },
  georgia: { west: -87.4, east: -81.8, south: 33.466, north: 36.034, url: new URL('../assets/campaign/map-georgia.png', import.meta.url).href },
  south: { west: -88.9, east: -77.5, south: 32.136, north: 37.364, url: new URL('../assets/campaign/map-south.png', import.meta.url).href },
  coast: { west: -96.2, east: -74.2, south: 28.063, north: 38.337, url: new URL('../assets/campaign/map-coast.png', import.meta.url).href },
  'far-west': { west: -98.8, east: -89.8, south: 35.148, north: 39.152, url: new URL('../assets/campaign/map-far-west.png', import.meta.url).href },
};
export type RegionId = keyof typeof REGIONS;

/** The small map of the whole country. */
export const COUNTRY = { west: -125.5, east: -66, south: 24, north: 50, url: new URL('../assets/campaign/country.png', import.meta.url).href };
