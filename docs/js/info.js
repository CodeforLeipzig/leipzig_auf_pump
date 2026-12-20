import L from 'leaflet';
import * as district from './district.js';
import * as address from './address.js';
import * as pumpType from './pump_type.js';
import * as pumpPhysicalState from './pump_physicalState.js';
import * as pumpDetailedPhysicalState from './pump_detailedPhysicalState.js';
import * as pumpOperatingState from './pump_operatingState.js';
import * as controlledFrom from './controlled_from.js';
import * as controlledTo from './controlled_to.js';
import * as location from './location.js';

const onChange = (id, handler) => {
  const element = document.getElementById(id);
  if (element) {
    element.addEventListener('change', handler);
  }
};

export const configureInfo = (state, data) => {
  // control that shows state info on hover
  var info = L.control();
  info.onAdd = function (map) {
    this._div = L.DomUtil.create('div', 'info');
    // Scrollen in der Sidebar darf nicht als Zoom an die Karte darunter durchschlagen
    L.DomEvent.disableScrollPropagation(this._div);
    this.update();
    return this._div;
  };
  info.update = function (id, props) {
    var htmlInner = '<div style="width: 350px; max-width: calc(100vw - 90px);">';
    htmlInner += '<input id="shareLocation" type="button" value="Zoome auf Deinen aktuellen Standort" />'
    htmlInner += "<br /><br />"
    if (!props) {
      htmlInner += '<h4>Hovere &uuml;ber eine Pumpe</h4>'
    } else {
      htmlInner += '<h4>Infos</h4>'
    }
    htmlInner += '<b>Hinweis:</b> Den Marker einer Pumpe einmal anklicken, um Auswahl einzurasten und so dann z.B. die Galerieansicht dieses Marker &ouml;ffnen zu k&ouml;nnen, nochmaliges Anklicken des Markers l&ouml;st die Auswahl wieder<br />';
    htmlInner += "<br />"
    htmlInner += "<b>Suchtreffer:</b> "
    htmlInner += state.getMatchCount();
    htmlInner += "<br /><br />"
    htmlInner += "<b>Ortsteil:</b> "
    htmlInner += district.districtSelectionBox(state);
    htmlInner += "<br /><br />"
    htmlInner += "<b>Nummer:</b> "
    htmlInner += (props && props["numberAnke"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>offizielle Nummer:</b> "
    htmlInner += (props && props["numberOfficial"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Bezeichnung:</b> "
    htmlInner += (props && props["name"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Datierung:</b> "
    htmlInner += (props && props["date"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Beschreibung:</b> "
    htmlInner += (props && props["description"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Adresse:</b> "
    htmlInner += address.addressSelectionBox(state);
    if (props) {
      state.setLastSelectedAddress(state.getAddresss().indexOf(props["address"]));
    } else if (!state.getAddressExplicitySet()) {
      state.setLastSelectedAddress(0);
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Zustandsbeschreibung:</b> "
    htmlInner += (props && props["stateDescription"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Physischer Zustand:</b> "
    htmlInner += pumpPhysicalState.pumpPhysicalStateSelectionBox(state);
    if (props) {
      state.setLastSelectedPumpPhysicalState(state.getPumpPhysicalStates().indexOf(props["physicalState"]));
    } else if (!state.getPumpPhysicalStateExplicitySet()) {
      state.setLastSelectedPumpPhysicalState(0);
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Detailierter physischer Zustand:</b> "
    htmlInner += pumpDetailedPhysicalState.pumpDetailedPhysicalStateSelectionBox(state);
    if (props) {
      state.setLastSelectedPumpDetailedPhysicalState(state.getPumpDetailedPhysicalStates().indexOf(props["detailedPhysicalState"]));
    } else if (!state.getPumpDetailedPhysicalStateExplicitySet()) {
      state.setLastSelectedPumpDetailedPhysicalState(0);
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Betriebszustand:</b> "
    htmlInner += pumpOperatingState.pumpOperatingStateSelectionBox(state);
    if (props) {
      state.setLastSelectedPumpOperatingState(state.getPumpOperatingStates().indexOf(props["operatingState"]));
    } else if (!state.getPumpOperatingStateExplicitySet()) {
      state.setLastSelectedPumpOperatingState(0);
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Pumpenart:</b> "
    htmlInner += pumpType.pumpTypeSelectionBox(state);
    if (props) {
      state.setLastSelectedPumpType(state.getPumpTypes().indexOf(props["type"]));
    } else if (!state.getPumpTypeExplicitySet()) {
      state.setLastSelectedPumpType(0);
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Zuletzt kontrolliert:</b><br />zwischen "
    htmlInner += controlledFrom.controlledFromSelectionBox(state);
    if (props) {
      state.setLastSelectedControlledFrom(state.getControlledFroms().indexOf(props["lastControl"]));
    } else {
      state.setLastSelectedControlledFrom(state.getControlledFromExplicitySet());
    }
    htmlInner += " und "
    htmlInner += controlledTo.controlledToSelectionBox(state);
    if (props) {
      state.setLastSelectedControlledTo(state.getControlledTos().indexOf(props["lastControl"]));
    } else {
      state.setLastSelectedControlledTo(state.getControlledToExplicitySet());
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Fütterung:</b> "
    htmlInner += (props && props["feedingDescription"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Kontrollen:</b> "
    htmlInner += (props && props["controlsDescription"]) || ""
    htmlInner += "<br /><br />"
    htmlInner += "<b>Eintrag in OpenStreetMap:</b> "
    if (props && props["osmId"]) {
      htmlInner += "<a target='_' href='https://www.openstreetmap.org/" + props["osmId"] + "'>vorhanden</a>"
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Eintrag in Wikipedia:</b> "
    if (props && props["wikipediaPage"]) {
      htmlInner += "<a target='_' href='https://commons.wikimedia.org/wiki/Category:" + props["wikipediaPage"].replace(/\s/g, '_') + "'>vorhanden</a>"
    }
    htmlInner += "<br /><br />"
    htmlInner += "<b>Eintrag in Denkmalliste:</b> "
    if (props && props["wikipediaId"]) {
      htmlInner += "<a target='_' href='https://denkmalliste.denkmalpflege.sachsen.de/CardoMap/Denkmalliste_Report.aspx?HIDA_Nr=" + props["wikipediaId"] + "'>vorhanden</a>"
    }
    if (props) {
      htmlInner += "<br /><br />"
    }
    htmlInner += '</div>';
    this._div.innerHTML = htmlInner;
    district.setDistrictInSelectionBox(state);
    address.setAddressInSelectionBox(state);
    pumpType.setPumpTypeInSelectionBox(state);
    pumpPhysicalState.setPumpPhysicalStateInSelectionBox(state);
    pumpDetailedPhysicalState.setPumpDetailedPhysicalStateInSelectionBox(state);
    pumpOperatingState.setPumpOperatingStateInSelectionBox(state);
    controlledFrom.setControlledFromInSelectionBox(state);
    controlledTo.setControlledToInSelectionBox(state);
    onChange("districtSelection", (e) => {
      district.handleDistrictChange(document, data, state);
      state.getInfo().update();
    });
    onChange("addressSelection", (e) => {
      state.setAddressExplicitySet(true);
      address.handleAddressChange(document, data, state);
      state.setAddressExplicitySet(state.getLastSelectedAddress() != 0);
    });
    onChange("pumpTypeSelection", (e) => {
      state.setPumpTypeExplicitySet(true);
      pumpType.handlePumpTypeChange(document, data, state);
      state.setPumpTypeExplicitySet(state.getLastSelectedPumpType() != 0);
    });
    onChange("pumpPhysicalStateSelection", (e) => {
      state.setPumpPhysicalStateExplicitySet(true);
      pumpPhysicalState.handlePumpPhysicalStateChange(document, data, state);
      state.setPumpPhysicalStateExplicitySet(state.getLastSelectedPumpPhysicalState() != 0);
    });
    onChange("pumpDetailedPhysicalStateSelection", (e) => {
      state.setPumpDetailedPhysicalStateExplicitySet(true);
      pumpDetailedPhysicalState.handlePumpDetailedPhysicalStateChange(document, data, state);
      state.setPumpDetailedPhysicalStateExplicitySet(state.getLastSelectedPumpDetailedPhysicalState() != 0);
    });
    onChange("pumpOperatingStateSelection", (e) => {
      state.setPumpOperatingStateExplicitySet(true);
      pumpOperatingState.handlePumpOperatingStateChange(document, data, state);
      state.setPumpOperatingStateExplicitySet(state.getLastSelectedPumpOperatingState() != 0);
    });
    onChange("controlledFromSelection", (e) => {
      state.setControlledFromExplicitySet(true);
      controlledFrom.handleControlledFromChange(document, data, state);
      state.setControlledFromExplicitySet(state.getLastSelectedControlledFrom());
    });
    onChange("controlledToSelection", (e) => {
      state.setControlledToExplicitySet(true);
      controlledTo.handleControlledToChange(document, data, state);
      state.setControlledToExplicitySet(state.getLastSelectedControlledTo());
    });
    const shareLocationButton = document.getElementById("shareLocation");
    if (shareLocationButton) {
      shareLocationButton.addEventListener('click', (e) => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(position => {
            state.setShareLocation(true);
            location.fillPumpLocations(state).then(() => {
              state.setCurrentPosition(position);
              location.setNearestDistrict(state, data);
            });
          });
        }
      });
    }
  }
  state.setInfo(info);
  return info;
};

export const highlightFeature = (state, e) => {
  var layer = e.target;
  if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
    layer.bringToFront();
  }
  state.getInfo().update(e.layer.feature.id, e.layer.feature.properties);
  state.getPictures().update(e.layer.feature.id, e.layer.feature.properties);
};

export const resetHighlight = (state, e) => {
  state.getInfo().update();
};
