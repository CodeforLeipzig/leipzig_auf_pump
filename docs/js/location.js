import L from 'leaflet';

export const fillPumpLocations = (state) => {
  if (!state.hasPumpLocs()) {
    return fetch(`geojsons/pumps/alle.geojson`)
      .then(response => response.json())
      .then(geojsonData => {
        geojsonData.features.forEach(feature => {
          const id = feature.properties["numberAnke"];
          state.setPumpLoc({
            id,
            district: feature.properties["ortsteil"],
            x: feature.properties["xcoord"],
            y: feature.properties["ycoord"],
          });
          state.setPumpColor({
            id,
            color: 'lightgreen'
          });
        });
      });
  } else {
    return Promise.resolve();
  }
};

export const setNearestDistrict = (state, data) => {
  const latLng = state.getCurrentPosition();
  if (latLng) {
    const pump = state.getNearestPumpLoc(latLng)
    if (pump) {
      const selectionBox = document.querySelector('select[id="districtSelection"]');
      if (selectionBox) {
        for (var option, index = 0; option = selectionBox.options[index]; index++) {
          if (option.textContent.includes(pump.district)) {
            option.selected = true;
            break;
          }
        }
        selectionBox.dispatchEvent(new Event('change'));
      }
    }
  }
};

export const setLocation = (state, centroid) => {
  const position = state.getCurrentPosition() || centroid;
  state.getPumpMap().setView(position, state.getZoomLevel())
  if (state.getCurrentPosition()) {
    L.marker(position).addTo(state.getPumpMap());
  }
};
