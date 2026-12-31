const previews = [...document.querySelectorAll('.reel-media')];
for (const preview of previews) {
  const video = preview.querySelector('video');
  const button = preview.querySelector('button');
  const error = preview.querySelector('.reel-error');
  button.hidden = false;
  video.tabIndex = -1;
  video.controls = false;
  button.addEventListener('click', async () => {
    const focused = document.activeElement === button;
    video.controls = true;
    video.tabIndex = 0;
    button.hidden = true;
    error.hidden = true;
    if (focused) video.focus({ preventScroll: true });
    try {
      await video.play();
    } catch {
      if (video.paused && !video.currentTime) error.hidden = false;
    }
  });
  video.addEventListener('play', () => {
    error.hidden = true;
    for (const other of previews) {
      if (other !== preview) other.querySelector('video').pause();
    }
  });
  video.addEventListener('error', () => { error.hidden = false; });
}
