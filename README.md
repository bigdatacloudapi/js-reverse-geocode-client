# BigDataCloud Free Reverse Geocoding JavaScript Client

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/bigdatacloud-reverse-geocode-client.svg)](https://www.npmjs.com/package/bigdatacloud-reverse-geocode-client)

A lightweight, zero-dependency JavaScript client for [BigDataCloud's free reverse geocoding API](https://www.bigdatacloud.com/docs/api/free-reverse-geocode-to-city-api). Resolves the current device's GPS position to city, country, and locality information — right in the browser, with no API key required.

**How it works:**
1. Requests the user's GPS position via the browser Geolocation API (fine location with `maximumAge: 0`)
2. If GPS is available and permitted, reverse geocodes the live coordinates
3. If GPS is denied or unavailable, automatically falls back to IP-based geolocation

No sign-up, no API key, no server required.

---

## Installation

```bash
npm install bigdatacloud-reverse-geocode-client
```

Or use directly via CDN (script tag):

```html
<script src="https://cdn.jsdelivr.net/npm/bigdatacloud-reverse-geocode-client@2.0.1/bigdatacloud_reverse_geocode.js"></script>
```

---

## Quick Start

### ES Module (Modern)

```js
import BDCReverseGeocode from 'bigdatacloud-reverse-geocode-client';

const geo = new BDCReverseGeocode();

// GPS first, IP fallback automatic
try {
  const location = await geo.detect();
  console.log(`${location.city}, ${location.countryName}`);
  console.log(`Coordinates: ${location.latitude}, ${location.longitude}`);
  console.log(`Source: ${location.lookupSource}`); // "coordinates" or "ip geolocation"
} catch (error) {
  if (error.message.includes('402')) {
    console.error('Fair use policy violation — IP banned');
  } else {
    console.error('Location detection failed:', error);
  }
}
```

### CommonJS (Node.js)

**Note:** This library is for browser use only. It will throw an error when instantiated in Node.js.

```js
const BDCReverseGeocode = require('bigdatacloud-reverse-geocode-client');

// Will throw: "This library is for browser use only. For server-side geocoding..."
```

For server-side geocoding, use [BigDataCloud's keyed API and SDKs](https://www.bigdatacloud.com/docs/sdks).

### Script Tag (Legacy)

```html
<script src="https://cdn.jsdelivr.net/npm/bigdatacloud-reverse-geocode-client@2.0.1/bigdatacloud_reverse_geocode.js"></script>
<script>
  var geo = new BDCReverseGeocode();

  geo.getClientLocation(function(location) {
    if (!location) {
      console.error('Could not determine location');
      return;
    }
    console.log(location.city + ', ' + location.countryName);
  });
</script>
```

---

## API Reference

### Constructor

```js
new BDCReverseGeocode(localityLanguage?, endpoint?, server?)
```

| Parameter | Default | Description |
|---|---|---|
| `localityLanguage` | `'en'` | BCP 47 language code for locality names |
| `endpoint` | `'reverse-geocode-client'` | API endpoint path |
| `server` | `'api.bigdatacloud.net'` | API server hostname |

### `detect()` → `Promise<LocationData>`

Auto-detects location. Requests GPS first; automatically falls back to IP geolocation if GPS is denied or unavailable.

**Returns:** Promise resolving to location data  
**Throws:** Error on API failures, including HTTP 402 fair use violations

```js
const location = await geo.detect();
console.log(location.city, location.locality, location.countryCode);
```

### `getClientLocation(callback)` *(legacy)*

Callback-based location detection. Tries GPS first, falls back to IP if denied.

```js
geo.getClientLocation(function(location) {
  if (location) {
    console.log(location.city);
  }
});
```

### `getClientCoordinates(callback)` *(legacy)*

Returns raw GPS coordinates via callback. Does NOT fall back to IP.

```js
geo.getClientCoordinates(function(position) {
  if (position) {
    console.log(position.coords.latitude, position.coords.longitude);
  }
});
```

---

## Response Fields

The API returns a `LocationData` object with the following fields:

| Field | Type | Description | Example |
|---|---|---|---|
| `latitude` | number | Resolved latitude | `-34.9285` |
| `longitude` | number | Resolved longitude | `138.6007` |
| `lookupSource` | string | Location source: `"coordinates"` or `"ip geolocation"` | `"coordinates"` |
| `city` | string | City or town name | `"Adelaide"` |
| `locality` | string | Locality, neighbourhood, or suburb | `"Adelaide city centre"` |
| `countryName` | string | Country name | `"Australia"` |
| `countryCode` | string | ISO 3166-1 alpha-2 country code | `"AU"` |
| `principalSubdivision` | string | State or province name | `"South Australia"` |
| `principalSubdivisionCode` | string | State or province code | `"AU-SA"` |
| `postcode` | string | Postal code (optional) | `"5000"` |
| `plusCode` | string | Plus Code / Open Location Code (optional) | `"4QQW3JC2+J7"` |
| `continent` | string | Continent name (optional) | `"Oceania"` |
| `continentCode` | string | Two-letter continent code (optional) | `"OC"` |
| `localityInfo` | object | Detailed administrative and informative location data | See API docs |
| `fips` | string | FIPS code (US locations only, optional) | — |
| `csdCode` | string | CSD code (Canadian locations only, optional) | — |

**Note:** Optional fields may be absent or empty strings, particularly for ocean coordinates. The fields `localityName` and `isEuropeanUnion` do not exist in the API response — use `locality` instead.

For complete field documentation, see the [API documentation](https://www.bigdatacloud.com/docs/api/free-reverse-geocode-to-city-api).

---

## Error Handling

```js
try {
  const location = await geo.detect();
  console.log(location.city);
} catch (error) {
  if (error.message.includes('402')) {
    // HTTP 402: Fair use policy violation — IP banned
    console.error('Your IP has been banned for violating the fair use policy');
  } else if (error.message.includes('400')) {
    // HTTP 400: Invalid request
    console.error('Invalid coordinates or request');
  } else {
    console.error('Location detection failed:', error.message);
  }
}
```

---

## Fair Use Policy

This library uses BigDataCloud's free client-side reverse geocoding API, governed by the [Fair Use Policy](https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api).

**This API is for client-side use only.** They resolve the current device's real-time GPS location only.

### Key Rules

- **Client-side only** — requests must originate directly from the device being located, not from a server or automated script
- **Real-time coordinates only** — only live GPS/Wi-Fi coordinates obtained at the moment of the call with `maximumAge: 0` are permitted. Pre-stored, cached, or externally-sourced coordinates are **strictly prohibited**
- **User consent required** — coordinates must be obtained via the browser Geolocation API with the user's permission

**Violations can result in HTTP 402 and a temporary IP ban; you can ask BigDataCloud to review it.**

### Server-Side Geocoding

If you need to geocode coordinates you already have, or require server-side geocoding, use the [BigDataCloud Reverse Geocoding API](https://www.bigdatacloud.com/docs/reverse-geocoding/reverse-geocode-to-city-api) with a free API key instead — it includes 50,000 free queries per month.

**Server-side SDKs:**
- [Node.js / JavaScript](https://www.bigdatacloud.com/docs/sdks)
- [Python](https://www.bigdatacloud.com/docs/sdks)
- [PHP](https://www.bigdatacloud.com/docs/sdks)
- [Go](https://www.bigdatacloud.com/docs/sdks)
- [Java](https://www.bigdatacloud.com/docs/sdks)

---

## Framework-Specific Packages

| Framework | Package |
|---|---|
| **React** | [`@bigdatacloudapi/react-reverse-geocode-client`](https://www.npmjs.com/package/@bigdatacloudapi/react-reverse-geocode-client) |
| **Vue / Nuxt** | [`@bigdatacloudapi/vue-reverse-geocode-client`](https://www.npmjs.com/package/@bigdatacloudapi/vue-reverse-geocode-client) |
| **Flutter / Dart** | [`bigdatacloud_reverse_geocode_client`](https://pub.dev/packages/bigdatacloud_reverse_geocode_client) |
| **Swift (iOS/macOS)** | [`bigdatacloud-swift-client`](https://github.com/bigdatacloudapi/bigdatacloud-swift-client) |
| **Kotlin (Android)** | [`bigdatacloud-kotlin-client`](https://github.com/bigdatacloudapi/bigdatacloud-kotlin-client) |

---

## TypeScript Support

This package includes TypeScript type definitions:

```typescript
import BDCReverseGeocode, { LocationData } from 'bigdatacloud-reverse-geocode-client';

const geo = new BDCReverseGeocode();
const location: LocationData = await geo.detect();
```

---

## Privacy

Requests to this free endpoint carry no API key, so BigDataCloud cannot link them to any app, website or person. BigDataCloud does not log requests in full; it keeps only limited samples of request data for service monitoring and abuse prevention. See the [BigDataCloud Privacy and Cookie Policy](https://www.bigdatacloud.com/privacy-and-cookie-policy).

This library itself does not store or log coordinates on the device.

---

## License

MIT License — © 2019-2026 BigDataCloud Pty Ltd

See [LICENSE](LICENSE) for full text.

---

## Support

- **Documentation:** https://www.bigdatacloud.com/docs/api/free-reverse-geocode-to-city-api
- **Issues:** https://github.com/bigdatacloudapi/js-reverse-geocode-client/issues
- **Website:** https://www.bigdatacloud.com
