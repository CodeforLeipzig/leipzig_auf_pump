import L from 'leaflet';
import { Fancybox } from '@fancyapps/ui';

export const resetPictures = () => {
  document.querySelectorAll("#pumpsPhotoContainer a").forEach(a => a.remove());
};

const base = window.location.protocol == "file:" ? "file://D:/git/leipzig_auf_pump/docs/" : "https://pumpenkarte.codeforleipzig.de/";

const readFile = async (url, ext) => {
  try {
    const response = await fetch(base + url + "." + ext);
    const responseText = (ext == "html") ? await response.text() : null;
    return { url, result: { status: response.status, responseText } };
  } catch (error) {
    return { url, result: { status: 0, responseText: null } };
  }
};

export const updatePictures = (state, properties) => {
  resetPictures();
  const id = (properties && properties["numberAnke"]) || state.getSelectedPump();
  const openBox = (items) => Fancybox.show(items);
  if (id) {
    if (!document.querySelector("#pumpsPhotoContainer > img")) {
      const images = Array();
      for (var i=1; i<=20; i++) {
        images.push(readFile('images/' + id + '/' + ((i < 10) ? '0' : '') + i, 'jpg'))
      }
      Promise.all(images).then(imageResults => {
        const resolvedImages = imageResults.map(img => img.result && img.result.status === 200 ? img.url : null).filter(res => res != null);
        const creditLines = resolvedImages.map(resolvedImage => readFile(resolvedImage, "html"));
        Promise.all(creditLines).then(creditLineResults => {
          if (resolvedImages.length > 0) {
            const items = [];
            const container = document.getElementById("pumpsPhotoContainer");
            for (var i=0; i<resolvedImages.length; i++) {
              const path = resolvedImages[i];
              const creditLine = creditLineResults.find(res => res.url === path);
              const caption = creditLine && creditLine.result.status === 200 && creditLine.result.responseText || "";
              const source = "./" + resolvedImages[i] + ".jpg";
              items.push({
                src: source,
                thumb: source,
                opts: {
                  caption: caption
                },
                caption: caption
              });
              if (i===0 && container) {
                container.insertAdjacentHTML('beforeend', "<a id='openGallery'><img alt='Noch keine Fotos verfügbar' src='" + base + "/" + resolvedImages[i] + ".jpg' style='height: 225px; max-width: 100%' />" + caption + "</a>");
                const openGallery = document.getElementById("openGallery");
                if (openGallery) {
                  openGallery.addEventListener('click', () => openBox(items));
                }
              }
            }
          } else {
            const container = document.getElementById("pumpsPhotoContainer");
            if (container) {
              container.insertAdjacentHTML('beforeend', "<a>Keine Fotos erfasst</a>");
            }
          }
        });
      });
    }
  }
};

export const configureLegend = (state, data) => {
  var picturePane = L.control({
    position: 'bottomleft'
  });
  picturePane.onAdd = function (map) {
    this._div = L.DomUtil.create('div', 'info legend');
    this.update();
    return this._div;
  };
  picturePane.update = function (id, data) {
    var htmlInner = '<div style="width: 370px; max-width: calc(100vw - 90px); height: 300px;"><h4>Fotos (Klick auf Foto für Galerie aller Fotos)</h4>';
    htmlInner += '<div style="width: 350px; max-width: 100%; height: 250px;" id="pumpsPhotoContainer"/>'
    htmlInner += '</div>'
    this._div.innerHTML = htmlInner;
    updatePictures(state, data);
  };
  state.setPictures(picturePane);
  return picturePane;
};
