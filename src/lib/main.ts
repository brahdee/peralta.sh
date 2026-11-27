interface NowPlaying {
  song: {
    name: string;
    url: string;
    image: string;
    color: string;
    artist: string;
    duration: number;
    progress: number;
    isPlaying: boolean;
  } | null;
}

export function initMainPage(): () => void {
  const clock = document.querySelector<HTMLSpanElement>('#clock');
  const spotify = document.querySelector<HTMLDivElement>('#spotify');
  const songLink = document.querySelector<HTMLAnchorElement>('#song');
  const albumArt = document.querySelector<HTMLImageElement>('#album-art');
  const artist = document.querySelector<HTMLSpanElement>('#artist');
  const fill = document.querySelector<HTMLDivElement>('#bar .fill');
  const defaultColor = 'rgb(43, 43, 44)';

  let lastProgressUpdate = 0;
  let lastPlaying = false;
  let lastSongUrl = '';
  let lastUpdateTime = 0;
  let stopped = false;
  let songTimeout: ReturnType<typeof setTimeout> | undefined;
  let transitionTimeout: ReturnType<typeof setTimeout> | undefined;

  function updateClock(): void {
    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString('en-US', {
      timeZone: 'America/New_York',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function updateProgress(song: NonNullable<NowPlaying['song']>): void {
    if (!fill || !song.duration || song.duration <= 0) return;

    const now = Date.now();
    const estimatedProgress =
      lastProgressUpdate + (lastPlaying ? now - lastUpdateTime : 0);

    const drift = Math.abs(song.progress - estimatedProgress);
    const songChanged = song.url !== lastSongUrl;
    const playbackChanged = song.isPlaying !== lastPlaying;

    if (songChanged || playbackChanged || drift > 3000) {
      const progress = Math.min(100, (song.progress / song.duration) * 100);

      fill.style.transition = 'none';
      fill.style.width = `${progress}%`;

      if (song.isPlaying && song.progress < song.duration) {
        const remaining = song.duration - song.progress;

        void fill.offsetWidth;

        fill.style.transition = `width ${remaining}ms linear`;
        fill.style.width = '100%';
      }
    }

    lastProgressUpdate = song.progress;
    lastPlaying = song.isPlaying;
    lastSongUrl = song.url;
    lastUpdateTime = now;
  }

  async function updateSong(): Promise<void> {
    try {
      const response = await fetch('/spotify/current');
      if (!response.ok) throw new Error(`Spotify request failed: ${response.status}`);

      const data = (await response.json()) as NowPlaying;
      const song = data.song;

      if (!song) {
        spotify?.classList.remove('visible');
        document.body.style.setProperty('--album-color', defaultColor);

        if (fill) {
          fill.style.transition = 'none';
          fill.style.width = '0%';
        }

        return;
      }

      if (songLink?.getAttribute('href') !== song.url) {
        spotify?.classList.remove('visible');
        document.body.style.setProperty('--album-color', song.color);

        transitionTimeout = setTimeout(() => {
          if (stopped) return;

          spotify?.style.setProperty('--album-color', song.color);

          if (songLink) {
            songLink.textContent = song.name;
            songLink.href = song.url;
          }

          if (albumArt) albumArt.src = song.image;
          if (artist) artist.textContent = song.artist;

          spotify?.classList.add('visible');
          updateProgress(song);
        }, 400);
      } else {
        spotify?.classList.add('visible');
        spotify?.style.setProperty('--album-color', song.color);
        document.body.style.setProperty('--album-color', song.color);
        updateProgress(song);
      }
    } catch {
      // Keep polling if the Spotify endpoint is temporarily unavailable.
    } finally {
      if (!stopped) {
        songTimeout = setTimeout(() => void updateSong(), 1000);
      }
    }
  }

  updateClock();
  const clockInterval = setInterval(updateClock, 1000);
  void updateSong();

  return () => {
    stopped = true;
    clearInterval(clockInterval);

    if (songTimeout) clearTimeout(songTimeout);
    if (transitionTimeout) clearTimeout(transitionTimeout);
  };
}
