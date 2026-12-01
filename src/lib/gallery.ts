export function openTab(tabId: string): void {
  const previousTab = document.querySelector('.active');
  const previousTabContent = document.querySelector('.shown');

  previousTab?.classList.remove('active');

  if (previousTabContent) {
    previousTabContent.classList.remove('shown');
    previousTabContent.classList.add('hidden');

    if (previousTabContent.id === 'gallery') {
      previousTabContent
        .querySelectorAll('.entry.now-visible')
        .forEach((entry) => {
          entry.classList.remove('now-visible');
        });
    }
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
  const viewer = document.getElementById("photo-viewer");
  const viewerImage = document.getElementById("viewer-image") as HTMLImageElement | null;
  const photoTitle = document.getElementById("photo-title");
  const photoNote = document.getElementById("photo-note");
  const photoKind = document.getElementById("photo-kind");
  const photoYear = document.getElementById("photo-year");
  const photoLocation = document.getElementById("photo-location");

  if (
    !viewer ||
    !viewerImage ||
    !photoTitle ||
    !photoNote ||
    !photoKind ||
    !photoYear ||
    !photoLocation
  ) return;

  const fullImageSrc = image.dataset.fullSrc ?? image.src;
  const url = new URL(fullImageSrc);
  const filename = decodeURIComponent(url.pathname.split("/").pop() ?? "");

  viewerImage.src = fullImageSrc;
  photoTitle.textContent = image.dataset.title || filename.replace(/\.[^.]+$/i, "");
  photoNote.innerHTML =
    '<span id="photo-note-prefix">Note:</span> ' +
    (image.dataset.note?.trim() || "Nothing to say."); photoKind.textContent = image.dataset.kind ?? "";
  photoYear.textContent = image.dataset.year ?? "";
  photoLocation.textContent = image.dataset.location ?? "";

  viewer.classList.add("visible");
  document.body.style.overflow = "hidden";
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
    rootMargin: '100px 0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      element.classList.toggle('now-visible', entry.isIntersecting);
    }
  }, observerOptions);

  const galleryImages = [
    ...document.querySelectorAll<HTMLImageElement>('.gallery-grid img'),
  ];

  const handleImageLoad = (event: Event): void => {
    const img = event.currentTarget as HTMLImageElement;

    if (img.naturalWidth > 0) {
      img.classList.add('loaded');
    }
  };

  galleryImages.forEach((img) => {
    img.addEventListener('load', handleImageLoad);

    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('loaded');
    }
  });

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
    const featured = document.getElementById('featured');

    if (mainText && featured && !window.matchMedia('(max-width: 700px)').matches) {
      mainText.style.opacity = String(1 - scrollTop / 300);
      featured.style.opacity = String(1 - scrollTop / 1000);
      mainText.style.transform = `translate(-50%, -${50 + scrollTop / 100}%)`;
      featured.style.transform = `translate(0, -${scrollTop / 100}%)`;
    }
  };

  viewer?.addEventListener('click', handleViewerClick);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('scroll', handleScroll);

  const galleries = document.querySelectorAll<HTMLDivElement>('.gallery-grid');
  const galleryToggleCleanups: (() => void)[] = [];

  galleries.forEach((gallery) => {
    const toggleContainer = gallery.nextElementSibling as HTMLDivElement | null;
    const toggleButton = toggleContainer?.querySelector<HTMLButtonElement>('.gallery-toggle');

    if (!toggleContainer || !toggleButton) return;

    const year = gallery.dataset.year ?? 'photos';
    const entries = [...gallery.querySelectorAll<HTMLElement>('.entry')];
    const visibleCount = 6;
    const extraEntries = entries.slice(visibleCount);

    let collapseTimeout: ReturnType<typeof setTimeout> | undefined;
    let expanded = false;
    let previousScroll = 0;

    extraEntries.forEach((entry) => {
      entry.classList.add('gallery-hidden');
    });

    if (extraEntries.length === 0) {
      toggleContainer.hidden = true;
      return;
    }

    const handleToggle = (): void => {
      expanded = !expanded;

      if (collapseTimeout) clearTimeout(collapseTimeout);

      toggleButton.textContent = expanded
        ? `↑ show fewer ${year} ↑`
        : `↓ view all ${year} ↓`;

      toggleButton.setAttribute('aria-expanded', String(expanded));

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
              entry.classList.remove('gallery-fading-out');
            });

            window.scrollTo({
              top: previousScroll,
              behavior: 'instant',
            });
          }
        }, 350);
      }
    };

    toggleButton.addEventListener('click', handleToggle);

    galleryToggleCleanups.push(() => {
      toggleButton.removeEventListener('click', handleToggle);
      if (collapseTimeout) clearTimeout(collapseTimeout);
    });
  });

  return () => {
    observer.disconnect();

    galleryImages.forEach((img) => {
      img.removeEventListener('load', handleImageLoad);
    });

    viewer?.removeEventListener('click', handleViewerClick);
    document.removeEventListener('keydown', handleKeydown);
    window.removeEventListener('scroll', handleScroll);

    galleryToggleCleanups.forEach((cleanup) => cleanup());
  };
}
