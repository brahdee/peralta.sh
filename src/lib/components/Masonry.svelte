<script lang="ts">
  import { onMount, type Snippet } from "svelte";

  type Props = {
    children: Snippet;
    year: number;
    gap?: string;
    minColumnWidth?: string;
  };

  let {
    children,
    year,
    gap = "2px",
    minColumnWidth = "500px",
  }: Props = $props();

  let gridElement: HTMLDivElement;

  onMount(() => {
    let frame = 0;
    const observed = new Set<HTMLElement>();

    function getItems(): HTMLElement[] {
      return Array.from(gridElement.children).filter(
        (item): item is HTMLElement => item instanceof HTMLElement,
      );
    }

    function scheduleLayout() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    }

    function layout() {
      const allItems = getItems();

      allItems.forEach((item) => {
        item.style.removeProperty("margin-top");
      });

      const items = allItems.filter(
        (item) => getComputedStyle(item).display !== "none",
      );

      if (items.length < 2) return;

      const firstTop = items[0].offsetTop;

      let columns = 1;

      while (
        columns < items.length &&
        Math.abs(items[columns].offsetTop - firstTop) < 1
      ) {
        columns++;
      }

      if (columns <= 1 || columns >= items.length) return;

      const rowGap = parseFloat(getComputedStyle(gridElement).rowGap) || 0;

      for (let i = columns; i < items.length; i++) {
        const previous = items[i - columns];
        const current = items[i];

        const offset =
          previous.offsetTop +
          previous.offsetHeight +
          rowGap -
          current.offsetTop;

        current.style.marginTop = `${offset}px`;
      }
    }
    function syncObservedItems() {
      const current = new Set(getItems());

      for (const item of observed) {
        if (!current.has(item)) {
          resizeObserver.unobserve(item);
          observed.delete(item);
        }
      }

      for (const item of current) {
        if (!observed.has(item)) {
          resizeObserver.observe(item);
          observed.add(item);
        }
      }
    }

    const resizeObserver = new ResizeObserver(scheduleLayout);

    const mutationObserver = new MutationObserver(() => {
      syncObservedItems();
      scheduleLayout();
    });

    const handleImageLoad = () => scheduleLayout();

    resizeObserverCallback();

    function resizeObserverCallback() {
      syncObservedItems();

      mutationObserver.observe(gridElement, {
        childList: true,
        attributes: true,
        attributeFilter: ["class"],
        subtree: true,
      });

      gridElement.addEventListener("load", handleImageLoad, true);
      window.addEventListener("resize", scheduleLayout);

      scheduleLayout();
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();

      gridElement.removeEventListener("load", handleImageLoad, true);
      window.removeEventListener("resize", scheduleLayout);
    };
  });
</script>

<div
  bind:this={gridElement}
  class="gallery-grid"
  data-year={year}
  style={`--masonry-gap: ${gap}; --masonry-min-width: ${minColumnWidth};`}
>
  {@render children()}
</div>
