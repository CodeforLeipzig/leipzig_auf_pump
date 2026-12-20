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
  registerLayerMouseOver(state, icon, info, geoJsonLayer);
  registerLayerMouseOut(state, icon, info, pictures, geoJsonLayer);
  geoJsonLayer.on('click', registerLayerMouseClick(state, icon, info, pictures));
  state.getInfo().update();
  state.getPictures().update();
  showPumpForId(geoJsonLayer, state, icon, info, showTreeLayer);
};

function registerLayerMouseOver(state, icon, info, geoJsonLayer) {
  geoJsonLayer.on('mouseover', function (e) {
    if (!state.getLastCoordinates()) {
      state.setSelectedPump(e.layer.feature.properties["numberAnke"]);
      icon.changeIcon(state, e);
      info.highlightFeature(state, e);
    }
  });
};

function registerLayerMouseOut(state, icon, info, pictures, geoJsonLayer) {
  geoJsonLayer.on('mouseout', function (e) {
    if (!state.getLastCoordinates()) {
      info.resetHighlight(state, e);
      icon.resetIcon(state);
      pictures.resetPictures();
    }
  });
};

function registerLayerMouseClick(state, icon, info, pictures) {
  return (e) => {
    state.setPumpId(null);
    var coordinates = e.layer.feature.geometry.coordinates;
    var layer = e.layer;
    if (state.getLastCoordinates() != coordinates) {
      if (state.getLastCoordinates()) {
        icon.resetIcon(state);
        icon.changeIcon(state, e);
      }
      info.highlightFeature(state, e);
      state.setLastCoordinates(coordinates);
    } else {
      icon.resetIcon(state);
      pictures.resetPictures();
      state.setLastCoordinates(undefined);
      state.setSelectedPump(undefined);
    }
    state.setOldLayer(layer);
  }
}

function showPumpForId(geoJsonLayer, state, icon, info, showTreeLayer) {
  if (!state.getPumpId()) return;
  var featureKeys = Object.keys(geoJsonLayer._layers);
  var keys = featureKeys.filter(key => geoJsonLayer._layers[key].feature.properties["numberAnke"] === state.getPumpId());
  var newFeature = keys.length > 0 ? geoJsonLayer._layers[keys[0]] : null;
  if (!newFeature) return;
  var e = {
    target: geoJsonLayer,
    layer: newFeature
  }
  var coordinates = newFeature.feature.geometry.coordinates;
  const position = [coordinates[1], coordinates[0]];
  state.getPumpMap().setView(position, state.getZoomLevel())
  var layer = e.layer;
  if (state.getLastCoordinates() != coordinates) {
    if (state.getLastCoordinates()) {
      icon.resetIcon(state);
      icon.changeIcon(state, e);
    }
    state.setSelectedPump(e.layer.feature.properties["numberAnke"]);
    icon.changeIcon(state, e);
    info.highlightFeature(state, e);
    state.setLastCoordinates(coordinates);
    fetch(`geojsons/trees/${state.getPumpId()}.geojson`)
      .then(response => response.json())
      .then(data => showTreeLayer(state, data));
  }
  state.setOldLayer(layer);
}
