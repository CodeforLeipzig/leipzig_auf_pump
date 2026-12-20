const progress = document.getElementById('progress');
const progressBar = document.getElementById('progressbar');

export const updateProgressBar = (processed, total, elapsed) => {
  if (!progress || !progressBar) return;
  if (elapsed > 1000) {
    progress.style.display = 'block';
    progressBar.style.width = Math.round(processed / total * 100) + '%';
  }
  if (processed === total) {
    progress.style.display = 'none';
  }
};
