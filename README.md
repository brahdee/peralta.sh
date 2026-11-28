# peralta.sh

A personal website built on [SvelteKit](https://svelte.dev/). View the live version [here!](https://peralta.sh)

![TypeScript](https://img.shields.io/badge/typescript-black?style=for-the-badge&logo=typescript)
![SvelteKit](https://img.shields.io/badge/sveltekit-black?style=for-the-badge&logo=svelte)
![HTML](https://img.shields.io/badge/html-black?style=for-the-badge&logo=html5)
![CSS](https://img.shields.io/badge/css-black?style=for-the-badge&logo=css)
![R2/S3](https://img.shields.io/badge/r2%2Fs3-black?style=for-the-badge&logo=cloudflare)

> #### Some brief history for this repo:
> I've always enjoyed making and designing websites as a hobby, with this being one of them!
> Originally, this website was a simple static HTML site made to complement `photos.peralta.sh`, which was the actual dynamic part of the site (the photography gallery) and was originally made with a Python backend (first Django, then Flask).
> Now, this repository serves as a combination of both sites into one application. I wouldn't say that the site is fully complete, however, and I intend to work on it slowly as I go along.

## Running

Install the dependencies with:

```sh
pnpm install
```

Set the environment variables used by the R2 and Spotify integrations:

| Variable | Used for |
| --- | --- |
| `R2_URL`* | S3 Endpoint |
| `R2_ACCESS_KEY`* | R2 access key |
| `R2_SECRET_KEY`* | R2 secret key |
| `R2_BUCKET_NAME`* | S3 bucket to use |
| `SPOTIFY_CLIENT_ID` | Spotify application client ID |
| `SPOTIFY_CLIENT_SECRET` | Spotify application client secret |
| `SPOTIFY_REFRESH_TOKEN` | Spotify refresh token |

<sup>*info for the bucket containing "originals," or full-res photos, should be added with `R2_ORIG_*`</sup>

Then start the development server with:

```sh
pnpm dev
```

Build and run the production server with:

```sh
pnpm build
pnpm start
```

### File Structure

- `./src/routes/` - SvelteKit pages and the Spotify endpoint
- `./src/lib/server/` - server-side R2 and Spotify integrations
- `./src/lib/` - browser-side page behavior
- `./static/assets/` - CSS and other static assets

---

> <span style="color:gray">Photos hosted on https://peralta.sh/gallery are subject to copyright</span> &bull; [MIT License](LICENSE)
