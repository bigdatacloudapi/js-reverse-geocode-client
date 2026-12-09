/**
 * Test fixtures for BigDataCloud reverse geocoding
 * Based on live API responses captured 9 Dec 2026
 */

export const fixtures = {
  // Adelaide, Australia coordinates response
  adelaide: {
    request: { latitude: -34.9285, longitude: 138.6007 },
    response: {
      latitude: -34.9285,
      longitude: 138.6007,
      lookupSource: 'coordinates',
      localityLanguageRequested: 'en',
      continent: 'Oceania',
      continentCode: 'OC',
      countryName: 'Australia',
      countryCode: 'AU',
      principalSubdivision: 'South Australia',
      principalSubdivisionCode: 'AU-SA',
      city: 'Adelaide',
      locality: 'Adelaide city centre',
      postcode: '5000',
      plusCode: '4QQW3JC2+J7',
      localityInfo: {
        administrative: [
          {
            name: 'Australia',
            description: 'country in Oceania',
            isoName: 'Australia',
            order: 1,
            adminLevel: 2,
            isoCode: 'AU',
            wikidataId: 'Q408',
            geonameId: 2077456
          },
          {
            name: 'South Australia',
            description: 'state of Australia',
            isoName: 'South Australia',
            order: 2,
            adminLevel: 4,
            isoCode: 'AU-SA',
            wikidataId: 'Q35715',
            geonameId: 2061327
          }
        ],
        informative: [
          {
            name: 'Adelaide city centre',
            description: 'suburb of Adelaide, South Australia, Australia',
            order: 1,
            isoCode: 'AU-SA',
            wikidataId: 'Q338121',
            geonameId: 7839562
          }
        ]
      }
    }
  },

  // Ocean point (no administrative data)
  ocean: {
    request: { latitude: 0, longitude: -140 },
    response: {
      latitude: 0,
      longitude: -140,
      lookupSource: 'coordinates',
      localityLanguageRequested: 'en',
      continent: '',
      continentCode: '',
      countryName: '',
      countryCode: '',
      principalSubdivision: '',
      principalSubdivisionCode: '',
      city: '',
      locality: '',
      postcode: '',
      localityInfo: {
        administrative: [],
        informative: []
      }
    }
  },

  // IP geolocation fallback (using 54.91.86.70 as example)
  ipFallback: {
    request: {},
    response: {
      latitude: 39.0438,
      longitude: -77.4879,
      lookupSource: 'ip geolocation',
      localityLanguageRequested: 'en',
      continent: 'North America',
      continentCode: 'NA',
      countryName: 'United States of America',
      countryCode: 'US',
      principalSubdivision: 'Virginia',
      principalSubdivisionCode: 'US-VA',
      city: 'Ashburn',
      locality: 'Ashburn',
      postcode: '20149',
      localityInfo: {
        administrative: [
          {
            name: 'United States',
            description: 'country in North America',
            isoName: 'United States of America',
            order: 1,
            adminLevel: 2,
            isoCode: 'US',
            wikidataId: 'Q30',
            geonameId: 6252001
          }
        ],
        informative: []
      }
    }
  },

  // HTTP 400 - invalid coordinates
  invalidCoordinates: {
    request: { latitude: 999, longitude: 999 },
    httpStatus: 400,
    response: {
      status: 401,
      description: 'invalid coordinates: latitude must be between -90 and 90, longitude must be between -180 and 180'
    }
  },

  // HTTP 402 - fair use violation
  fairUseViolation: {
    request: { latitude: -34.9285, longitude: 138.6007 },
    httpStatus: 402,
    response: {
      status: 402,
      description: 'Your IP address has been banned for violating the fair use policy. Requests must originate from the device being located with real-time GPS coordinates only.'
    }
  }
};
