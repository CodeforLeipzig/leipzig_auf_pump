import L from 'leaflet';
import 'leaflet.markercluster';
import { updateProgressBar } from './progress.js';
import * as map from './map.js';
import * as icon from './icon.js';
import * as info from './info.js';
import * as pictures from './pictures.js';
import showTreeLayer from './show_tree_layer.js';

export default (state, theData) => {
  state.setMatchCount(0);
  var clusterLayer = L.markerClusterGroup({ chunkedLoading: true, chunkProgress: updateProgressBar, maxClusterRadius: () => 25 });
  state.setLastClusterLayer(clusterLayer);
  var geoJsonLayer = L.geoJson(theData, { pointToLayer: map.createCircleMarker(state) });
  state.setLastPumpLayer(geoJsonLayer);
  clusterLayer.addLayer(geoJsonLayer);
  state.getPumpMap().addLayer(clusterLayer);
  geoJsonLayer.eachLayer((layer) => {
    layer.on('mouseover', () => {
      const e = { target: layer, layer };
      icon.changeIcon(state, e);
      info.highlightFeature(state, e);
    });
    layer.on('mouseout', () => {
      const e = { target: layer, layer };
      icon.resetIcon(state, e);
      const selectedLayer = state.getOldLayer();
      if (selectedLayer) {
        info.highlightFeature(state, { target: selectedLayer, layer: selectedLayer });
      } else {
        info.resetHighlight(state, e);
        pictures.resetPictures();
      }
    });
    layer.on('click', () => {
      const e = { target: layer, layer };
      state.setPumpId(null);
      const coordinates = layer.feature.geometry.coordinates;
      if (state.getLastCoordinates() !== coordinates) {
        const oldLayer = state.getOldLayer();
        if (oldLayer) {
          oldLayer.setStyle({ fillColor: state.getPumpColor(oldLayer.feature.properties["numberAnke"]) });
        }
        layer.setStyle({ fillColor: '#FEFF01' });
        state.setSelectedPump(layer.feature.properties["numberAnke"]);
        info.highlightFeature(state, e);
        state.setLastCoordinates(coordinates);
        state.setOldLayer(layer);
      } else {
        layer.setStyle({ fillColor: state.getPumpColor(layer.feature.properties["numberAnke"]) });
        state.setLastCoordinates(undefined);
        state.setSelectedPump(undefined);
        state.setOldLayer(undefined);
        info.resetHighlight(state, e);
        pictures.resetPictures();
      }
    });
  });
  state.getInfo().update();
  state.getPictures().update();
  showPumpForId(geoJsonLayer, state, icon, info, showTreeLayer);
};

function showPumpForId(geoJsonLayer, state, icon, info, showTreeLayer) {
  if (!state.getPumpId()) return;
  var featureKeys = Object.keys(geoJsonLayer._layers);
  var keys = featureKeys.filter(key => geoJsonLayer._layers[key].feature.properties["numberAnke"] === state.getPumpId());
  var newFeature = keys.length > 0 ? geoJsonLayer._layers[keys[0]] : null;
  if (!newFeature) return;
  var coordinates = newFeature.feature.geometry.coordinates;
  const position = [coordinates[1], coordinates[0]];
  state.getPumpMap().setView(position, state.getZoomLevel())
  if (state.getLastCoordinates() !== coordinates) {
    state.setSelectedPump(newFeature.feature.properties["numberAnke"]);
    newFeature.setStyle({ fillColor: '#FEFF01' });
    info.highlightFeature(state, { target: newFeature, layer: newFeature });
    state.setLastCoordinates(coordinates);
    state.setOldLayer(newFeature);
    fetch(`geojsons/trees/${state.getPumpId()}.geojson`)
      .then(response => response.json())
      .then(data => showTreeLayer(state, data));
  }
}
