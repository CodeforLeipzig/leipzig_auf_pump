import L from 'leaflet';
import * as map from './map.js';

export default (state, data) => {
  var geoJsonLayer = L.geoJson(data, { pointToLayer: map.createTreeCircleMarker(state) });
  state.getPumpMap().addLayer(geoJsonLayer);
};
