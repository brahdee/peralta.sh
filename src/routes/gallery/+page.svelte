<script lang="ts">
  import Masonry from "#lib/components/Masonry.svelte";

  import { onMount } from "svelte";
  import type { PageData } from "./$types";
  import { initGallery, openPhoto, openTab } from "#lib/gallery.ts";

  let { data }: { data: PageData } = $props();

  let headerImg: HTMLImageElement;
  let featuredImg: HTMLImageElement | undefined = $state();

  let imagesLoaded = $state(false);

  onMount(init);

  function init() {
    Promise.all([
      headerImg.decode().catch(() => {}),
      featuredImg?.decode().catch(() => {}),
    ]).then(() => {
      imagesLoaded = true;
    });

    return initGallery();
  }

  function handleOpenPhoto(event: MouseEvent): void {
    openPhoto(event.currentTarget as HTMLImageElement);
  }

  function getThumbnailUrl(original: string): string {
    const url = new URL(original);

    url.pathname = `/thumbnails${url.pathname.replace(/\.[^.]+$/, ".webp")}`;

    return url.toString();
  }
</script>

<!-- Location pin by pixelbazaar
Source: https://www.svgrepo.com/svg/513450/location-pin/
License: CC Attribution — https://www.svgrepo.com/page/licensing/#CC%20Attribution
Author/source link: https://www.pixelbazaar.com/goodie/responsive-icons
 Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools  -->
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol
    xmlns="http://www.w3.org/2000/svg"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    version="1.0"
    viewBox="0 0 64 64"
    enable-background="new 0 0 64 64"
    xml:space="preserve"
    id="location-icon"
  >
    <path
      fill="#FFFFFF"
      d="M32,0C18.746,0,8,10.746,8,24c0,5.219,1.711,10.008,4.555,13.93c0.051,0.094,0.059,0.199,0.117,0.289l16,24  C29.414,63.332,30.664,64,32,64s2.586-0.668,3.328-1.781l16-24c0.059-0.09,0.066-0.195,0.117-0.289C54.289,34.008,56,29.219,56,24  C56,10.746,45.254,0,32,0z M32,32c-4.418,0-8-3.582-8-8s3.582-8,8-8s8,3.582,8,8S36.418,32,32,32z"
    />
  </symbol>
</svg>

<svelte:head>
  <title>peralta.sh - gallery</title>
  <link rel="stylesheet" href="/assets/gallery/main.css" />
</svelte:head>

<div id="menu-container">
  <div id="menu" class="transparent">
    <div>
      <button id="gallery-btn" class="active" onclick={() => openTab("gallery")}
        >gallery</button
      >
      <button id="info-btn" onclick={() => openTab("info")}>information</button>
    </div>
  </div>
</div>

<div id="gallery" class:loaded={imagesLoaded} class="shown">
  <div id="header-pic">
    <img
      src="https://cdn2.peralta.sh/photos-header-bg.webp"
      alt="header pic"
      loading="eager"
      fetchpriority="high"
      decoding="async"
      bind:this={headerImg}
    />
    {#if data.featured}
      <div id="featured">
        <div id="featured-info">
          <p id="featured-extra">{data.featured.year}</p>
          <p id="featured-title">{data.featured.title}</p>
          <p id="featured-extra">{data.featured.location}</p>
        </div>

        <div id="featured-sep"></div>

        <img
          src={data.featured.photo}
          alt={data.featured.title}
          loading="eager"
          decoding="async"
          bind:this={featuredImg}
        />
      </div>
    {/if}
    <div id="main-text">
      <div id="main-text-container">
        <svg aria-hidden="true" id="location-svg">
          <use href="#location-icon" />
        </svg>
        <h2>where the culture is</h2>
        <div id="subheading">
          <h4>photography by braddy peralta</h4>
        </div>
      </div>
    </div>
  </div>

  {#each data.photos as year}
    <h2 class="year">{year.year}</h2>

    <Masonry year={year.year} gap="2px" minColumnWidth="500px">
      {#each year.albums.digital as photo}
        <div class="entry temp-hidden">
          <span class="image-placeholder">...</span>
          <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <img
            src={getThumbnailUrl(photo)}
            data-full-src={photo}
            data-year={year.year}
            data-title={data.photoInfo?.[photo]?.title || "Untitled"}
            data-note={data.photoInfo?.[photo]?.note || ""}
            data-kind={data.photoInfo?.[photo]?.kind || ""}
            data-location={data.photoInfo?.[photo]?.location || ""}
            onclick={handleOpenPhoto}
            alt={data.photoInfo?.[photo]?.title || "Photo"}
            loading="lazy"
            decoding="async"
          />
        </div>
      {/each}

      {#each year.albums.film as photo}
        <div class="entry temp-hidden">
          <span class="image-placeholder">...</span>
          <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <img
            src={getThumbnailUrl(photo)}
            data-full-src={photo}
            data-year={year.year}
            data-title={data.photoInfo?.[photo]?.title || "Untitled"}
            data-note={data.photoInfo?.[photo]?.note || ""}
            data-kind={data.photoInfo?.[photo]?.kind || ""}
            data-location={data.photoInfo?.[photo]?.location || ""}
            onclick={handleOpenPhoto}
            alt={data.photoInfo?.[photo]?.title || "Photo"}
            loading="lazy"
            decoding="async"
          />
        </div>
      {/each}
    </Masonry>

    <div class="gallery-toggle-container">
      <button class="gallery-toggle" type="button" aria-expanded="false">
        ↓ view all {year.year} ↓
      </button>
    </div>
  {/each}
</div>

<div id="info" class="hidden">
  <div id="container">
    <img src="https://cdn2.peralta.sh/DSCF9549.webp" alt="leaves" />
    <div class="bio">
      <p class="info-subheading">"...who are you?"</p>
      <p class="info-body">
        I'm a hobbyist photographer from NYC. I mostly do photography for fun,
        but sometimes I also do it professionally.
      </p>
      <p class="info-body">
        This website was <a href="https://github.com/brahdee/peralta.sh"
          >made from scratch</a
        > &amp; photos are uploaded in no particular order.
      </p>
      <p class="info-body">
        If you want to reach out to me for anything (or if you want to pay
        me??!!!), you can <a href="https://www.instagram.com/wherethecultureis"
          >text me on instagram</a
        >
        or otherwise just <a href="mailto:braddy@peralta.sh">email me</a>.
      </p>
    </div>
    <div id="info-sep"></div>
    <div>
      <p class="info-subheading">"what do you use?"</p>
      <p>
        <span>&bull;</span>&nbsp; Fujifilm XT-5 &nbsp;<span>w/</span>
        16-80mm f/4 lens &nbsp;<span>(digital)</span>
      </p>
      <p>
        <span>&bull;</span>&nbsp; Pentax K1000 &nbsp;<span>w/</span> 50mm lens
        &nbsp;<span>(film)</span>
      </p>
    </div>
    <div id="info-sep"></div>
    <div>
      <p class="info-subheading">"how long have you been shooting?"</p>
      <p class="info-body">
        I've never shot anything before because that seems a little scary. But I
        have been taking photos for about 6 years recreationally and around 2
        years "professionally."
      </p>
    </div>
  </div>
</div>

<div id="footer">
  <div class="social">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48px"
      height="48px"
      viewBox="0 0 42 42"
    >
      <g transform="translate(5 5)">
        <g class="nc-icon-wrapper">
          <path
            d="M10.202,2.098c-1.49,.07-2.507,.308-3.396,.657-.92,.359-1.7,.84-2.477,1.619-.776,.779-1.254,1.56-1.61,2.481-.345,.891-.578,1.909-.644,3.4-.066,1.49-.08,1.97-.073,5.771s.024,4.278,.096,5.772c.071,1.489,.308,2.506,.657,3.396,.359,.92,.84,1.7,1.619,2.477,.779,.776,1.559,1.253,2.483,1.61,.89,.344,1.909,.579,3.399,.644,1.49,.065,1.97,.08,5.771,.073,3.801-.007,4.279-.024,5.773-.095s2.505-.309,3.395-.657c.92-.36,1.701-.84,2.477-1.62s1.254-1.561,1.609-2.483c.345-.89,.579-1.909,.644-3.398,.065-1.494,.081-1.971,.073-5.773s-.024-4.278-.095-5.771-.308-2.507-.657-3.397c-.36-.92-.84-1.7-1.619-2.477s-1.561-1.254-2.483-1.609c-.891-.345-1.909-.58-3.399-.644s-1.97-.081-5.772-.074-4.278,.024-5.771,.096m.164,25.309c-1.365-.059-2.106-.286-2.6-.476-.654-.252-1.12-.557-1.612-1.044s-.795-.955-1.05-1.608c-.192-.494-.423-1.234-.487-2.599-.069-1.475-.084-1.918-.092-5.656s.006-4.18,.071-5.656c.058-1.364,.286-2.106,.476-2.6,.252-.655,.556-1.12,1.044-1.612s.955-.795,1.608-1.05c.493-.193,1.234-.422,2.598-.487,1.476-.07,1.919-.084,5.656-.092,3.737-.008,4.181,.006,5.658,.071,1.364,.059,2.106,.285,2.599,.476,.654,.252,1.12,.555,1.612,1.044s.795,.954,1.051,1.609c.193,.492,.422,1.232,.486,2.597,.07,1.476,.086,1.919,.093,5.656,.007,3.737-.006,4.181-.071,5.656-.06,1.365-.286,2.106-.476,2.601-.252,.654-.556,1.12-1.045,1.612s-.955,.795-1.608,1.05c-.493,.192-1.234,.422-2.597,.487-1.476,.069-1.919,.084-5.657,.092s-4.18-.007-5.656-.071M21.779,8.517c.002,.928,.755,1.679,1.683,1.677s1.679-.755,1.677-1.683c-.002-.928-.755-1.679-1.683-1.677,0,0,0,0,0,0-.928,.002-1.678,.755-1.677,1.683m-12.967,7.496c.008,3.97,3.232,7.182,7.202,7.174s7.183-3.232,7.176-7.202c-.008-3.97-3.233-7.183-7.203-7.175s-7.182,3.233-7.174,7.203m2.522-.005c-.005-2.577,2.08-4.671,4.658-4.676,2.577-.005,4.671,2.08,4.676,4.658,.005,2.577-2.08,4.671-4.658,4.676-2.577,.005-4.671-2.079-4.676-4.656h0"
          ></path>
        </g>
      </g>
    </svg>
    <h3 id="instagram">
      <a href="https://www.instagram.com/wherethecultureis"
        >@wherethecultureis</a
      >
    </h3>
  </div>
  <span>(c) braddy peralta 2025-2026</span>
</div>

<div id="photo-viewer">
  <div id="photo-container">
    <div class="photo-info">
      <span id="photo-title"></span>
      <span id="photo-location" class="secondary"></span>
      <span id="photo-year" class="secondary"></span>
    </div>
    <img id="viewer-image" src="" alt="" />
    <div class="photo-info bottom">
      <span id="photo-note" class="secondary"></span>
      <span id="photo-kind"></span>
    </div>
  </div>
</div>
