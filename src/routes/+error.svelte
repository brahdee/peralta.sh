<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>peralta.sh - main</title>
  <link rel="stylesheet" href="/assets/main/main.css" />
</svelte:head>

<div id="main-container">
  <p id="header"><strong>Error {page.status}</strong></p>
  <div id="subheading">
    <p>
      Sorry, I must've done something wrong here; the page you're looking for
      does not exist.
    </p>
    <a href="/" class="aqua">Go to main page</a>
  </div>
</div>
