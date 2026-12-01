<script lang="ts">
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

<div id="main-container">
  <p id="header"><strong>picture uploader</strong></p>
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

<style>
  form {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }
</style>
