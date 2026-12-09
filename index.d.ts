/**
 * BigDataCloud Free Reverse Geocoding JavaScript Client - Type Definitions
 * https://www.bigdatacloud.com
 */

/**
 * Location data returned by the BigDataCloud reverse geocoding API.
 */
export interface LocationData {
  /** Latitude coordinate */
  latitude: number;
  
  /** Longitude coordinate */
  longitude: number;
  
  /** Source of location data: "coordinates" or "ip geolocation" */
  lookupSource: 'coordinates' | 'ip geolocation';
  
  /** Language code that was requested for locality names */
  localityLanguageRequested: string;
  
  /** Continent name (e.g., "Oceania") */
  continent?: string;
  
  /** Two-letter continent code (e.g., "OC") */
  continentCode?: string;
  
  /** Country name (e.g., "Australia") */
  countryName: string;
  
  /** ISO 3166-1 alpha-2 country code (e.g., "AU") */
  countryCode: string;
  
  /** State or province name (e.g., "South Australia") */
  principalSubdivision?: string;
  
  /** State or province code (e.g., "AU-SA") */
  principalSubdivisionCode?: string;
  
  /** City or town name (e.g., "Adelaide") */
  city: string;
  
  /** Locality, neighbourhood, or suburb name (e.g., "Adelaide city centre") */
  locality: string;
  
  /** Postal code (e.g., "5000") */
  postcode?: string;
  
  /** Plus Code / Open Location Code (e.g., "4QQW3JC2+J7") */
  plusCode?: string;
  
  /** Locality information with administrative and informative data */
  localityInfo?: {
    /** Administrative divisions */
    administrative?: Array<{
      name?: string;
      description?: string;
      isoName?: string;
      order?: number;
      adminLevel?: number;
      isoCode?: string;
      wikidataId?: string;
      geonameId?: number;
    }>;
    
    /** Informative location data (may not have adminLevel) */
    informative?: Array<{
      name?: string;
      description?: string;
      isoName?: string;
      order?: number;
      isoCode?: string;
      wikidataId?: string;
      geonameId?: number;
    }>;
  };
  
  /** FIPS code (US locations only) */
  fips?: string;
  
  /** CSD code (Canadian locations only) */
  csdCode?: string;
}

/**
 * BigDataCloud Reverse Geocoding Client
 */
export default class BDCReverseGeocode {
  /**
   * Create a new reverse geocoding client.
   * 
   * @param localityLanguage - BCP 47 language code for locality names (default: 'en')
   * @param endpoint - API endpoint (default: 'reverse-geocode-client')
   * @param server - API server hostname (default: 'api.bigdatacloud.net')
   * 
   * @throws {Error} If used in a non-browser environment
   * 
   * @example
   * ```typescript
   * const geo = new BDCReverseGeocode();
   * const location = await geo.detect();
   * console.log(location.city, location.countryName);
   * ```
   */
  constructor(
    localityLanguage?: string,
    endpoint?: string,
    server?: string
  );

  /**
   * Auto-detect location: tries GPS first, falls back to IP if denied/unavailable.
   * This is the primary method — always use this for automatic location detection.
   * 
   * Requests the current device's GPS location with maximumAge: 0 (no caching).
   * If permission is denied or GPS is unavailable, automatically falls back to IP geolocation.
   * 
   * @returns Promise resolving to location data
   * @throws {Error} On API errors, including 402 fair use violations
   * 
   * @example
   * ```typescript
   * const geo = new BDCReverseGeocode();
   * try {
   *   const location = await geo.detect();
   *   console.log(`${location.city}, ${location.countryName}`);
   * } catch (error) {
   *   console.error('Location detection failed:', error);
   * }
   * ```
   */
  detect(): Promise<LocationData>;

  /**
   * Callback-based location detection (legacy-compatible).
   * Tries GPS first, automatically falls back to IP if GPS is denied/unavailable.
   * 
   * @param cb - Callback receiving the location result or `false` on error
   * @returns `false` if callback is not a function
   * 
   * @example
   * ```typescript
   * const geo = new BDCReverseGeocode();
   * geo.getClientLocation((location) => {
   *   if (location) {
   *     console.log(location.city, location.countryName);
   *   }
   * });
   * ```
   */
  getClientLocation(cb: (result: LocationData | false) => void): void | false;

  /**
   * Callback-based GPS coordinate retrieval (legacy-compatible).
   * Returns the raw GPS position. Does NOT fall back to IP — use `detect()` for automatic fallback.
   * 
   * @param cb - Callback receiving the GPS position or `false` if denied/unavailable
   * @returns `false` if callback is not provided
   * 
   * @example
   * ```typescript
   * const geo = new BDCReverseGeocode();
   * geo.getClientCoordinates((position) => {
   *   if (position) {
   *     console.log(position.coords.latitude, position.coords.longitude);
   *   }
   * });
   * ```
   */
  getClientCoordinates(
    cb: (position: { coords: GeolocationCoordinates } | false) => void
  ): void | false;
}
