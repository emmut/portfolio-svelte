<script lang="ts">
  import RichText from '$lib/components/RichText.svelte';
  import type { Portfolio } from '$lib/types/Portfolio';
  import Image from '$lib/components/Image.svelte';

  let { data } = $props();
  let portfolio: Portfolio = $derived(data.portfolio);
</script>

<svelte:head>
  <title>{portfolio.title} /emmut</title>
</svelte:head>

{#if portfolio.image}
  <Image
    class="mb-6 w-full xl:-ml-8 xl:w-[calc(100%+4rem)] xl:min-w-[calc(100%+4rem)]"
    {...portfolio.image}
    width={750}
    height={422}
    loading="eager"
  />
{/if}

<div class="prose mx-auto dark:prose-invert">
  <h1 class="mb-0 text-4xl font-bold">{portfolio.title}</h1>
  <RichText value={portfolio.bio} />
</div>
