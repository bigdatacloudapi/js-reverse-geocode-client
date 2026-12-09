/**
 * Unit tests for BigDataCloud Reverse Geocoding Client
 * Uses recorded fixtures, does NOT hit the live API
 */

import { fixtures } from './fixtures.mjs';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Simple test runner
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`✓ ${name}`);
    testsPassed++;
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(`  ${error.message}`);
    testsFailed++;
  }
}

// Mock browser environment for testing
function setupBrowserMocks() {
  globalThis.window = globalThis;
  globalThis.XMLHttpRequest = class XMLHttpRequest {
    open() {}
    send() {}
    get readyState() { return 4; }
    get DONE() { return 4; }
    static get DONE() { return 4; }
  };
  if (!globalThis.navigator) {
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: () => {}
        }
      },
      writable: true,
      configurable: true
    });
  }
  globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
}

setupBrowserMocks();

async function runTests() {
  console.log('\n=== Testing File Synchronization ===\n');

  await test('bigdatacloud_reverse_geocode.js and .cjs are identical', async () => {
    const jsPath = join(__dirname, '..', 'bigdatacloud_reverse_geocode.js');
    const cjsPath = join(__dirname, '..', 'bigdatacloud_reverse_geocode.cjs');
    
    const jsContent = readFileSync(jsPath, 'utf-8');
    const cjsContent = readFileSync(cjsPath, 'utf-8');
    
    assert(jsContent === cjsContent, '.js and .cjs files must be identical');
  });

  console.log('\n=== Testing Module Imports ===\n');

  await test('ESM import does not throw in mock browser environment', async () => {
    // This will throw if the module tries to access window/navigator at import time
    const module = await import('../bigdatacloud_reverse_geocode.mjs');
    assert(module.default, 'Module should export default class');
  });

  await test('CommonJS module can be imported in mock browser environment', async () => {
    // ESM can dynamically import CJS modules
    // This should not throw at import time (only on instantiation in non-browser env)
    const module = await import('../bigdatacloud_reverse_geocode.cjs');
    // CJS modules imported from ESM get their exports as the default export
    const BDCReverseGeocode = module.default;
    assert(typeof BDCReverseGeocode === 'function', 'Should export constructor function');
  });

  console.log('\n=== Testing Library with Mocked API (Adelaide coordinates) ===\n');

  await test('detect() with GPS success returns Adelaide location', async () => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock successful GPS
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (success, _error, _options) => {
            success({
              coords: {
                latitude: fixtures.adelaide.request.latitude,
                longitude: fixtures.adelaide.request.longitude
              }
            });
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Mock fetch to return Adelaide fixture
    globalThis.fetch = async (url) => {
      assert(url.includes('latitude=-34.9285'), 'Should request Adelaide latitude');
      assert(url.includes('longitude=138.6007'), 'Should request Adelaide longitude');
      return {
        ok: true,
        status: 200,
        json: async () => fixtures.adelaide.response
      };
    };
    
    const geo = new BDCReverseGeocode();
    const result = await geo.detect();
    
    assert(result.city === 'Adelaide', 'Should return Adelaide');
    assert(result.locality === 'Adelaide city centre', 'Should return correct locality');
    assert(result.countryCode === 'AU', 'Should return AU country code');
    assert(result.lookupSource === 'coordinates', 'Should use coordinates lookup');
  });

  await test('detect() with GPS denied falls back to IP geolocation', async () => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock GPS denial
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (_success, error, _options) => {
            error(new Error('User denied geolocation'));
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Mock fetch to return IP geolocation fixture
    globalThis.fetch = async (url) => {
      // Should NOT have lat/lng params since GPS was denied
      assert(!url.includes('latitude='), 'Should not include latitude param');
      assert(!url.includes('longitude='), 'Should not include longitude param');
      return {
        ok: true,
        status: 200,
        json: async () => fixtures.ipFallback.response
      };
    };
    
    const geo = new BDCReverseGeocode();
    const result = await geo.detect();
    
    assert(result.lookupSource === 'ip geolocation', 'Should use IP geolocation');
    assert(result.city, 'Should have a city');
    assert(result.latitude !== undefined, 'Should have latitude');
  });

  await test('detect() throws clear error on HTTP 402 fair use violation', async () => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock successful GPS
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (success, _error, _options) => {
            success({
              coords: { latitude: -34.9285, longitude: 138.6007 }
            });
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Mock 402 response
    globalThis.fetch = async () => {
      return {
        ok: false,
        status: 402,
        text: async () => JSON.stringify(fixtures.fairUseViolation.response)
      };
    };
    
    const geo = new BDCReverseGeocode();
    
    let threw = false;
    let errorMessage = '';
    try {
      await geo.detect();
    } catch (error) {
      threw = true;
      errorMessage = error.message;
    }
    
    assert(threw, 'Should throw on 402');
    assert(errorMessage.includes('402'), 'Error should mention 402');
    assert(errorMessage.includes('Fair use'), 'Error should mention fair use');
  });

  await test('getClientLocation() callback receives Adelaide location', async (done) => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock successful GPS
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (success, _error, _options) => {
            success({
              coords: { latitude: -34.9285, longitude: 138.6007 }
            });
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Mock fetch
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => fixtures.adelaide.response
    });
    
    const geo = new BDCReverseGeocode();
    
    return new Promise((resolve, reject) => {
      geo.getClientLocation((result) => {
        try {
          assert(result !== false, 'Should receive result');
          assert(result.city === 'Adelaide', 'Should return Adelaide');
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });
  });

  await test('getClientLocation() with 402 makes only one fetch call', async () => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock successful GPS
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (success, _error, _options) => {
            success({
              coords: { latitude: -34.9285, longitude: 138.6007 }
            });
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Track fetch calls
    let fetchCallCount = 0;
    globalThis.fetch = async () => {
      fetchCallCount++;
      return {
        ok: false,
        status: 402,
        text: async () => JSON.stringify(fixtures.fairUseViolation.response)
      };
    };
    
    const geo = new BDCReverseGeocode();
    
    return new Promise((resolve, reject) => {
      geo.getClientLocation((result) => {
        try {
          assert(result === false, 'Should receive false on 402');
          assert(fetchCallCount === 1, `Should make exactly 1 fetch call, made ${fetchCallCount}`);
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });
  });

  await test('Ocean coordinates return empty strings for city/country', async () => {
    const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
    const BDCReverseGeocode = BDCModule.default;
    
    // Mock GPS with ocean coordinates
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        geolocation: {
          getCurrentPosition: (success, _error, _options) => {
            success({
              coords: {
                latitude: fixtures.ocean.request.latitude,
                longitude: fixtures.ocean.request.longitude
              }
            });
          }
        }
      },
      writable: true,
      configurable: true
    });
    
    // Mock fetch to return ocean fixture
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      json: async () => fixtures.ocean.response
    });
    
    const geo = new BDCReverseGeocode();
    const result = await geo.detect();
    
    assert(result.city === '', 'City should be empty for ocean');
    assert(result.countryName === '', 'Country should be empty for ocean');
    assert(result.lookupSource === 'coordinates', 'Should still use coordinates lookup');
    assert(Array.isArray(result.localityInfo.administrative), 'Should have administrative array');
    assert(result.localityInfo.administrative.length === 0, 'Administrative should be empty');
  });

  console.log('\n=== Testing API Response Parsing ===\n');

  await test('Adelaide fixture has required fields', async () => {
    const data = fixtures.adelaide.response;
    assert(data.latitude === -34.9285, 'Should have latitude');
    assert(data.longitude === 138.6007, 'Should have longitude');
    assert(data.lookupSource === 'coordinates', 'Should have lookupSource "coordinates"');
    assert(data.city === 'Adelaide', 'Should have city');
    assert(data.locality === 'Adelaide city centre', 'Should have locality');
    assert(data.countryCode === 'AU', 'Should have countryCode');
    assert(data.postcode === '5000', 'Should have postcode');
    assert(data.plusCode === '4QQW3JC2+J7', 'Should have plusCode');
  });

  await test('IP fallback fixture has correct lookupSource', async () => {
    const data = fixtures.ipFallback.response;
    assert(data.lookupSource === 'ip geolocation', 'Should have lookupSource "ip geolocation" with space');
    assert(data.latitude !== undefined, 'Should have latitude from IP');
    assert(data.longitude !== undefined, 'Should have longitude from IP');
    assert(data.city, 'Should have city from IP geolocation');
  });

  console.log('\n=== Testing Type Safety ===\n');

  await test('localityName field does not exist (should use locality)', async () => {
    const adelaideData = fixtures.adelaide.response;
    assert(!('localityName' in adelaideData), 'Should not have localityName field');
    assert('locality' in adelaideData, 'Should have locality field');
    assert(adelaideData.locality === 'Adelaide city centre', 'locality should contain the value');
  });

  await test('isEuropeanUnion field does not exist', async () => {
    const adelaideData = fixtures.adelaide.response;
    assert(!('isEuropeanUnion' in adelaideData), 'Should not have isEuropeanUnion field');
  });

  await test('Optional fields are handled correctly', async () => {
    const oceanData = fixtures.ocean.response;
    // These fields exist but are empty strings for ocean points
    assert('postcode' in oceanData, 'postcode should exist');
    
    // Adelaide has optional fields populated
    const adelaideData = fixtures.adelaide.response;
    assert('plusCode' in adelaideData, 'Adelaide should have plusCode');
    assert(adelaideData.plusCode, 'Adelaide plusCode should be non-empty');
    
    // localityInfo informative items may not have adminLevel
    if (adelaideData.localityInfo.informative.length > 0) {
      const informativeItem = adelaideData.localityInfo.informative[0];
      assert(!('adminLevel' in informativeItem), 'Informative items should not have adminLevel');
    }
  });

  console.log('\n=== Testing Browser Environment Checks ===\n');

  await test('Module throws error when instantiated in non-browser environment', async () => {
    // Temporarily remove browser globals
    const savedWindow = globalThis.window;
    const savedXMLHttpRequest = globalThis.XMLHttpRequest;
    const savedFetch = globalThis.fetch;
    
    delete globalThis.window;
    delete globalThis.XMLHttpRequest;
    delete globalThis.fetch;
    
    try {
      const BDCModule = await import(`../bigdatacloud_reverse_geocode.mjs?t=${Date.now()}`);
      const BDCReverseGeocode = BDCModule.default;
      
      let threw = false;
      let errorMessage = '';
      try {
        new BDCReverseGeocode();
      } catch (error) {
        threw = true;
        errorMessage = error.message;
      }
      
      assert(threw, 'Should throw when instantiated in non-browser environment');
      assert(errorMessage.includes('browser use only'), 'Error should mention browser use only');
      assert(errorMessage.includes('https://www.bigdatacloud.com/docs/sdks'), 'Error should link to SDKs');
    } finally {
      // Restore browser globals
      globalThis.window = savedWindow;
      globalThis.XMLHttpRequest = savedXMLHttpRequest;
      globalThis.fetch = savedFetch;
    }
  });

  console.log('\n=== Testing Coordinates Fair Use ===\n');

  await test('No public method accepts caller-supplied coordinates', async () => {
    const BDCModule = await import('../bigdatacloud_reverse_geocode.mjs');
    const BDCReverseGeocode = BDCModule.default;
    const geo = new BDCReverseGeocode();
    
    // Public methods should be: detect(), getClientLocation(cb), getClientCoordinates(cb)
    // None of these should accept coordinates as parameters
    
    const detectParams = geo.detect.length;
    assert(detectParams === 0, 'detect() should accept 0 parameters');
    
    const getClientLocationParams = geo.getClientLocation.length;
    assert(getClientLocationParams === 1, 'getClientLocation() should accept only callback');
    
    const getClientCoordinatesParams = geo.getClientCoordinates.length;
    assert(getClientCoordinatesParams === 1, 'getClientCoordinates() should accept only callback');
    
    // Private methods starting with _ are okay
    assert(typeof geo._callApi === 'function', 'Private _callApi should exist');
    assert(typeof geo._getGpsCoordinates === 'function', 'Private _getGpsCoordinates should exist');
  });

  // Summary
  console.log('\n=== Test Summary ===\n');
  console.log(`Passed: ${testsPassed}`);
  console.log(`Failed: ${testsFailed}`);

  if (testsFailed > 0) {
    process.exit(1);
  }

  console.log('\n✓ All tests passed!\n');
}

runTests().catch(err => {
  console.error('Test runner failed:', err);
  process.exit(1);
});
