import * as map from './map.js';
import * as data from './data.js';
import * as state from './shared_state.js';
import * as info from './info.js';
import * as legend from './legend.js';
import * as pictures from './pictures.js';
import * as district from './district.js';

const getQueryStringValue = (uri, key) => {
  var regex = new RegExp("[\\?&]" + key + "=([^&#]*)");
  var matches = uri.match(regex);
  return matches == null ? null : matches[1];
}
const pumpMap = map.create();
const globalState = state.state();
globalState.setPumpId(getQueryStringValue(window.location.href, 'pumpId'));
globalState.setPumpMap(pumpMap);
const infoBox = info.configureInfo(globalState, data);
const legendBox = legend.configureLegend();
const picturesBox = pictures.configureLegend(globalState, data);
data.loadData(globalState, district.allDistricts[0]);
infoBox.addTo(pumpMap);
legendBox.addTo(pumpMap);
picturesBox.addTo(pumpMap);
