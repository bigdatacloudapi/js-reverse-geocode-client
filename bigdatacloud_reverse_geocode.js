/**
 * BigDataCloud Free Reverse Geocoding JavaScript Client (CommonJS / Script Tag)
 * For modern ES modules, use bigdatacloud_reverse_geocode.mjs
 *
 * Note: Due to package.json "type": "module", Node.js treats the .js copy of this file
 * as ESM. This is harmless for browser script tags but means Node requires .cjs explicitly.
 *
 * Fair Use Policy: https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api
 *
 * This API is for resolving the current, real-time location of the calling device only.
 * Pre-stored, cached, or externally-sourced coordinates are NOT permitted.
 * Violations result in a 402 error and temporary IP ban.
 */
(function(globalScope) {
  var BDCReverseGeocode = function(localityLanguage, endpoint, server) {
    // Check browser environment when instantiated, not at import time
    if (typeof window === 'undefined' || typeof XMLHttpRequest === 'undefined') {
      throw new Error('bigdatacloud-reverse-geocode-client: This library is for browser use only. For server-side geocoding, use the BigDataCloud API with an API key: https://www.bigdatacloud.com/docs/sdks');
    }
    
    this.endpoint = endpoint || 'reverse-geocode-client';
    this.server = server || 'api.bigdatacloud.net';
    this.localityLanguage = localityLanguage || 'en';
  };

  BDCReverseGeocode.prototype = {

    /**
     * Get live GPS coordinates from the browser (fine accuracy preferred).
     * @param {Function} cb - Callback receiving (GeolocationPosition | false)
     */
    getClientCoordinates: function(cb) {
      if (!cb) return false;
      if (!navigator.geolocation || !navigator.geolocation.getCurrentPosition) return cb(false);
      return navigator.geolocation.getCurrentPosition(
        function(position) { cb(position); },
        function(err) { console.error(err); cb(false); },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    },

    /**
     * Detect location: tries GPS first, falls back to IP if GPS is denied/unavailable.
     * @param {Function} cb - Callback receiving (result | false)
     */
    getClientLocation: function(cb) {
      var _this = this;
      if (typeof cb !== 'function') return false;

      this.getClientCoordinates(function(position) {
        var params = {};
        if (position && position.coords) {
          params.latitude  = parseFloat(parseFloat(position.coords.latitude).toFixed(5));
          params.longitude = parseFloat(parseFloat(position.coords.longitude).toFixed(5));
        }
        // If no GPS — params is empty and the API uses IP for location
        _this.callApi(params, function(result) { cb(result); });
      });
    },

    callApi: function(payload, cb) {
      var xhr = new XMLHttpRequest();
      var data = ['localityLanguage=' + encodeURIComponent(this.localityLanguage)];
      if (payload) {
        for (var key in payload) {
          if (key !== 'localityLanguage') {
            data.push(encodeURIComponent(key) + '=' + encodeURIComponent(payload[key]));
          }
        }
      }
      xhr.open('GET', 'https://' + this.server + '/data/' + this.endpoint + '?' + data.join('&'), true);
      xhr.onreadystatechange = function() {
        if (this.readyState === XMLHttpRequest.DONE) {
          if (this.status === 200) {
            try { cb(JSON.parse(this.responseText)); } catch(e) { cb(false); }
          } else if (this.status === 402) {
            console.error('BigDataCloud: Fair use policy violation (HTTP 402). Your IP has been temporarily banned. See https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api');
            cb(false);
          } else {
            console.error('BigDataCloud API error:', this.status, this.responseText);
            cb(false);
          }
        }
      };
      xhr.send();
    }
  };

  // Only assign to global scope if window is available
  if (typeof window !== 'undefined') {
    globalScope.BDCReverseGeocode = BDCReverseGeocode;
  }
  
  // Support CommonJS/Node module exports (but throw on instantiation in Node)
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BDCReverseGeocode;
  }

})(typeof window !== 'undefined' ? window : {});
