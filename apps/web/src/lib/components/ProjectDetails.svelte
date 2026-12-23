<script lang="ts">
  import Image from './Image.svelte';
  import RichText from './RichText.svelte';
  import type { Portfolio } from '#lib/types/Portfolio.ts';

  let { portfolio }: { portfolio: Portfolio } = $props();
</script>

{#if portfolio.image}
  <Image
    class="mb-6 w-full xl:-ml-8 xl:w-[calc(100%+4rem)] xl:min-w-[calc(100%+4rem)]"
    {...portfolio.image}
    width={750}
    height={422}
    loading="eager"
  />
{/if}

<div class="mx-auto prose dark:prose-invert">
  <h1 class="mb-0 text-4xl font-bold">{portfolio.title || 'Untitled project'}</h1>
  <RichText value={portfolio.bio} />
</div>
