<script lang="ts">
  import { onMount } from "svelte";

  type Photo = {
    id: string;
    object_key: string;
    title: string;
    location: string;
    year: number;
    kind: string;
    note: string | null;
  };

  let photos = $state<Photo[]>([]);
  let search = $state("");
  let deleting = $state(false);

  let filteredPhotos = $derived(
    photos.filter((photo) =>
      [
        photo.title,
        photo.location,
        photo.year,
        photo.kind,
        photo.object_key,
      ].some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase()),
      ),
    ),
  );

  onMount(() => {
    loadPhotos().catch((err) => {
      console.error("Failed to load photos:", err);
    });
  });

  async function loadPhotos() {
    const response = await fetch("/api/admin/photos");

    if (!response.ok) throw new Error("Failed to load photos");

    photos = await response.json();
  }

  async function deletePhoto(photo: Photo) {
    if (!confirm(`Delete "${photo.title}"?`)) return;

    deleting = true;

    try {
      const response = await fetch("/api/admin/photos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: photo.id }),
      });

      if (!response.ok) throw new Error("Failed to delete photo");

      photos = photos.filter((item) => item.id !== photo.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      deleting = false;
    }
  }

  let uploading = $state(false);
  let message = $state("");

  async function upload(event: SubmitEvent) {
    event.preventDefault();

    const form = event.currentTarget as HTMLFormElement;

    uploading = true;
    message = "";

    try {
      const response = await fetch("/api/admin/photos", {
        method: "POST",
        body: new FormData(form),
      });

      const responseText = await response.text();

      let result: {
        message?: string;
        objectKey?: string;
      } | null = null;

      try {
        result = JSON.parse(responseText);
      } catch {
        console.error("Invalid server response:", {
          status: response.status,
          contentType: response.headers.get("content-type"),
          body: responseText,
        });
      }

      if (!response.ok) {
        throw new Error(
          result?.message ?? `Upload failed (${response.status})`,
        );
      }

      if (!result?.objectKey) {
        throw new Error("Server returned an invalid upload response");
      }

      message = `uploaded: ${result.objectKey}`;
      form.reset();
      await loadPhotos();
    } catch (err) {
      message = err instanceof Error ? err.message : "upload failed";
    } finally {
      uploading = false;
    }
  }
</script>

<svelte:head>
  <title>peralta.sh - photo db</title>
  <link rel="stylesheet" href="/assets/main/main.css" />
</svelte:head>

<div id="manager-container">
  <div id="inner-container">
    <div class="photo-uploader">
      <p class="header"><strong>picture uploader</strong></p>
      <div id="subheading">
        <form onsubmit={upload}>
          <label>
            file
            <input
              type="file"
              name="file"
              accept="image/jpeg,image/png,image/webp"
              required
            />
          </label>

          <label>
            title
            <input type="text" name="title" maxlength="120" required />
          </label>

          <label>
            location
            <input type="text" name="location" maxlength="200" required />
          </label>

          <label>
            year
            <input
              type="number"
              name="year"
              min="1800"
              max={new Date().getFullYear()}
              value={new Date().getFullYear()}
              required
            />
          </label>

          <label>
            kind
            <select name="kind" required>
              <option value="digital">digital</option>
              <option value="film">film</option>
            </select>
          </label>

          <label>
            note (optional)
            <textarea name="note" maxlength="1000" rows="3"></textarea>
          </label>

          <button type="submit" disabled={uploading}>
            {uploading ? "uploading..." : "upload pic"}
          </button>
        </form>

        {#if message}
          <p>{message}</p>
        {/if}
      </div>
    </div>

    <div class="photo-remover">
      <p class="header"><strong>picture remover</strong></p>

      <div class="search-box">
        <input
          type="search"
          placeholder="search photos..."
          bind:value={search}
        />

        <div class="results">
          {#each filteredPhotos as photo (photo.id)}
            <div class="photo-item">
              <div>
                <strong>{photo.title}</strong>
                <p>{photo.year} &bull; {photo.kind} &bull; {photo.location}</p>
                <small>{photo.object_key}</small>
              </div>

              <button
                type="button"
                disabled={deleting}
                onclick={() => deletePhoto(photo)}
              >
                delete
              </button>
            </div>
          {/each}

          {#if filteredPhotos.length === 0}
            <p>no photos found</p>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  p.header {
    margin: 0;
    margin-bottom: 10px;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    font-size: 14px;
    width: 100%;
  }

  #manager-container {
    display: flex;
    width: 100%;
    min-height: 100vh;
    justify-content: center;
    align-items: center;
  }

  #inner-container {
    display: flex;
    width: 50%;
    gap: 20px;
    align-items: stretch;
  }

  .photo-uploader,
  .photo-remover {
    flex: 1;
    min-width: 0;
  }

  .photo-uploader form {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }

  .photo-remover {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .photo-remover .search-box {
    padding: 20px;
    min-height: 0;
  }

  .photo-remover input {
    width: 100%;
    box-sizing: border-box;
    padding: 10px;
  }

  .photo-remover .results {
    max-height: 400px;
    overflow-y: auto;
  }

  .photo-remover .photo-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 15px 0;
    border-bottom: 1px solid gray;
  }

  .photo-remover .photo-item > div {
    min-width: 0;
  }

  .photo-remover .photo-item small {
    display: block;
    overflow-wrap: anywhere;
  }

  .photo-remover .photo-item button {
    flex-shrink: 0;
  }
</style>
