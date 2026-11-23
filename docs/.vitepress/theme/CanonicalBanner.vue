<script setup lang="ts">
import { withBase } from "vitepress";
</script>

<template>
  <div class="canonical-banner" role="note">
    <strong>Core docs are canonical.</strong>
    This site describes Mozia Core 1.0.0 and is reconciled against the documentation that
    ships with Core (<a href="https://github.com/Mozia-Platform/mozia-core/tree/main/docs-site">mozia-core/docs-site</a>).
    Where the two differ, follow the Core docs.
    <a :href="withBase('/core-1-0')">What Core 1.0 includes and excludes</a>.
  </div>
</template>
