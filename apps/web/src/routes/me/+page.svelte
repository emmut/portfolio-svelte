<script lang="ts">
  import Image from '#lib/components/Image.svelte';
  import RichText from '#lib/components/RichText.svelte';
  import { plainText } from '#lib/richText.ts';
  import Card from '#lib/components/Card.svelte';
  import PageHeader from '#lib/components/PageHeader.svelte';

  let { data } = $props();
  let { about, image, tools } = $derived(data);
</script>

<svelte:head>
  <title>Me /emmut</title>
  <meta name="description" content="{plainText(about).substring(0, 120)}..." />
</svelte:head>

<PageHeader>me</PageHeader>

{#if image}
  <Image
    class="mb-6 w-full xl:-ml-8 xl:w-[calc(100%+4rem)] xl:min-w-[calc(100%+4rem)]"
    {...image}
    width={750}
    height={422}
    loading="eager"
  />
{/if}

<div class="mx-auto prose dark:prose-invert">
  <h2 class="text-3xl">About me</h2>
  <RichText value={about} />

  <div class="grid grid-cols-1 gap-3">
    {#each tools as tool, i}
      <Card padding="px-3 py-4">
        <div
          class="not-prose flex flex-col items-start gap-4 sm:flex-row {i % 2 === 0
            ? ''
            : 'flex-row-reverse'}"
        >
          <div class="grid w-24 place-items-center rounded-md bg-neutral-100 p-2 dark:bg-gray-400">
            {#if tool.image}
              <Image {...tool.image} width={96} height={96} />
            {/if}
          </div>
          <div class="flex flex-1 flex-col">
            <h2 class="text-md text-xl font-bold">{tool.title}</h2>
            <p class="text-sm">
              {tool.text}
            </p>
            {#if tool.since}
              <span class="mt-1 inline-block text-sm font-bold">Since: {tool.since ?? ''}</span>
            {/if}
          </div>
        </div>
      </Card>
    {/each}
  </div>
</div>
