export const changeIcon = (state, e) => {
  const prev = state.getHoveredLayer();
  if (prev && prev !== e.layer) {
    const prevNumber = prev.feature.properties['numberAnke'];
    const isSelected = state.getSelectedPump() === prevNumber;
    prev.setStyle({ fillColor: isSelected ? '#FEFF01' : state.getPumpColor(prevNumber) });
  }
  state.setHoveredLayer(e.layer);
  e.layer.setStyle({ fillColor: '#FEFF01' });
};

export const resetIcon = (state, e) => {
  const number = e.layer.feature.properties['numberAnke'];
  const isSelected = state.getSelectedPump() === number;
  e.layer.setStyle({ fillColor: isSelected ? '#FEFF01' : state.getPumpColor(number) });
  if (state.getHoveredLayer() === e.layer) {
    state.setHoveredLayer(undefined);
  }
};
