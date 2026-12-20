import showDistrictBorderLayer from './show_district_border_layer.js';
import showPumpLayer from './show_pump_layer.js';

const getJSON = (url) => fetch(url).then(response => response.json());

export const loadData = async (state, district) => {
  const data = await getJSON(`geojsons/districts/${district}.geojson`);
  showDistrictBorderLayer(state, data);
  const pumpData = await getJSON(`geojsons/pumps/${district}.geojson`);
  showPumpLayer(state, pumpData);
};

export const loadPumpData = async (state, district) => {
  const data = await getJSON(`geojsons/pumps/${district}.geojson`);
  showPumpLayer(state, data);
};
