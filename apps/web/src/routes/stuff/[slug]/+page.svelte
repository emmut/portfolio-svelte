<script lang="ts">
  import ProjectDetails from '#lib/components/ProjectDetails.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>{data.portfolio.title} /emmut</title>
</svelte:head>

<ProjectDetails portfolio={data.portfolio} />
