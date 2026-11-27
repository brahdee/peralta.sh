export function openTab(tabId: string): void {
  const previousTab = document.querySelector('.active');
  const previousTabContent = document.querySelector('.shown');

  previousTab?.classList.remove('active');

  if (previousTabContent) {
    previousTabContent.classList.remove('shown');
    previousTabContent.classList.add('hidden');
  }

  const tabPressed = document.getElementById(`${tabId}-btn`);
  const contentToShow = document.getElementById(tabId);

  tabPressed?.classList.add('active');

  if (contentToShow) {
    contentToShow.classList.remove('hidden');
    contentToShow.classList.add('shown');
  }
}

export function openPhoto(image: HTMLImageElement): void {
  const viewer = document.getElementById('photo-viewer');
  const viewerImage = document.getElementById('viewer-image') as HTMLImageElement | null;
  const photoName = document.getElementById('photo-name');
  const photoYear = document.getElementById('photo-year');

  if (!viewer || !viewerImage || !photoName || !photoYear) return;

  const url = new URL(image.src);
  const filename = decodeURIComponent(url.pathname.split('/').pop() ?? '');

  viewerImage.src = image.src;
  photoName.textContent = `pic ${filename.replace(/\.webp$/i, '')}`;
  photoYear.textContent = image.dataset.year ?? '';

  viewer.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closePhoto(): void {
  const viewer = document.getElementById('photo-viewer');
  const viewerImage = document.getElementById('viewer-image') as HTMLImageElement | null;

  if (!viewer || !viewerImage || !viewer.classList.contains('visible')) {
    return;
  }

  viewer.classList.remove('visible');
  document.body.style.overflow = '';

  setTimeout(() => {
    if (!viewer.classList.contains('visible')) {
      viewerImage.src = '';
    }
  }, 300);
}

export function initGallery(): () => void {
  const observerOptions: IntersectionObserverInit = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('now-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.temp-hidden').forEach((element) => {
    observer.observe(element);
  });

  const viewer = document.getElementById('photo-viewer');
  const viewerImage = document.getElementById('viewer-image');

  const handleViewerClick = (event: MouseEvent): void => {
    if (event.target === viewer || event.target === viewerImage) {
      closePhoto();
    }
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      closePhoto();
    }
  };

  const handleScroll = (): void => {
    const scrollTop = window.scrollY;
    const mainText = document.getElementById('main-text');

    if (mainText) {
      mainText.style.opacity = String(1 - scrollTop / 300);
      mainText.style.transform = `translate(-50%, -${50 + scrollTop / 100}%)`;
    }
  };

  viewer?.addEventListener('click', handleViewerClick);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('scroll', handleScroll);

  const gallery = document.querySelector<HTMLDivElement>('#gallery-grid');
  const galleryToggle = document.querySelector<HTMLButtonElement>('#gallery-toggle');

  let collapseTimeout: ReturnType<typeof setTimeout> | undefined;
  let expanded = false;
  let previousScroll = 0;

  if (gallery && galleryToggle) {
    const entries = [...gallery.querySelectorAll<HTMLElement>('.entry')];
    const visibleCount = 3;
    const extraEntries = entries.slice(visibleCount, entries.length - visibleCount);

    extraEntries.forEach((entry) => {
      entry.classList.add('gallery-hidden');
    });

    if (extraEntries.length === 0) {
      galleryToggle.hidden = true;
    }

    galleryToggle.addEventListener('click', () => {
      expanded = !expanded;
      if (collapseTimeout) clearTimeout(collapseTimeout);

      galleryToggle.textContent = expanded
        ? '↑ show fewer photos ↑'
        : '↓ show all photos ↓';

      galleryToggle.setAttribute('aria-expanded', String(expanded));

      if (expanded) {
        extraEntries.forEach((entry) => {
          entry.classList.remove('gallery-hidden');
          entry.classList.add('gallery-fading-out');
        });

        requestAnimationFrame(() => {
          extraEntries.forEach((entry) => {
            entry.classList.remove('gallery-fading-out');
          });
        });
      } else {
        previousScroll = window.scrollY;

        extraEntries.forEach((entry) => {
          entry.classList.add('gallery-fading-out');
        });

        collapseTimeout = setTimeout(() => {
          if (!expanded) {
            extraEntries.forEach((entry) => {
              entry.classList.add('gallery-hidden');
            });

            window.scrollTo({
              top: previousScroll,
              behavior: 'instant',
            });
          }
        }, 300);
      }
    });
  }

  return () => {
    observer.disconnect();
    viewer?.removeEventListener('click', handleViewerClick);
    document.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('scroll', handleScroll);
    if (collapseTimeout) clearTimeout(collapseTimeout);
  };
}
