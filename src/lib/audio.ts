const DING_SRC = "/ding.mp3";
let audio: HTMLAudioElement | null = null;
let unlocked = false;

function getAudio() {
  if (audio) return audio;
  audio = new Audio(DING_SRC);
  audio.preload = "auto";
  audio.volume = 0.8;
  return audio;
}

export function unlockAlertSound() {
  const player = getAudio();
  if (unlocked) return;
  const playPromise = player.play();
  if (playPromise) {
    playPromise.then(() => {
      player.pause();
      player.currentTime = 0;
      unlocked = true;
    }).catch(() => {});
  }
}

export function playAlertSound() {
  const player = getAudio();
  try {
    player.currentTime = 0;
    const playPromise = player.play();
    if (playPromise) playPromise.catch(() => {});
  } catch {}
}
