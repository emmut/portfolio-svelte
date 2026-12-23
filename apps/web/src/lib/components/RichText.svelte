<script lang="ts">
  import { safeHref, type RichText, type RichTextNode } from '#lib/richText.ts';

  let { value }: { value?: RichText } = $props();

  const textFormats = [
    { bit: 16, tag: 'code' },
    { bit: 1, tag: 'strong' },
    { bit: 2, tag: 'em' },
    { bit: 4, tag: 's' },
    { bit: 8, tag: 'u' },
    { bit: 32, tag: 'sub' },
    { bit: 64, tag: 'sup' },
    { bit: 128, tag: 'mark' },
  ];
</script>

{#snippet formatted(text: string, format: number, index = 0)}
  {#if index === textFormats.length}
    {text}
  {:else}
    {const { bit, tag } = $derived(textFormats[index])}
    {#if format & bit}
      <svelte:element this={tag}>{@render formatted(text, format, index + 1)}</svelte:element>
    {:else}
      {@render formatted(text, format, index + 1)}
    {/if}
  {/if}
{/snippet}

{#snippet nodes(children: RichTextNode[])}
  {#each children as node}
    {const nested = $derived(node.children ?? [])}
    {#if node.type === 'text'}
      {@render formatted(node.text ?? '', node.format ?? 0)}
    {:else if node.type === 'paragraph'}
      <p>{@render nodes(nested)}</p>
    {:else if node.type === 'heading' && node.tag && /^h[1-6]$/.test(node.tag)}
      <svelte:element this={node.tag}>{@render nodes(nested)}</svelte:element>
    {:else if node.type === 'quote'}
      <blockquote>{@render nodes(nested)}</blockquote>
    {:else if node.type === 'list'}
      {#if node.listType === 'number'}
        <ol start={node.start}>{@render nodes(nested)}</ol>
      {:else}
        <ul>{@render nodes(nested)}</ul>
      {/if}
    {:else if node.type === 'listitem'}
      <li>{@render nodes(nested)}</li>
    {:else if node.type === 'linebreak'}
      <br />
    {:else if node.type === 'horizontalrule'}
      <hr />
    {:else if node.type === 'link' || node.type === 'autolink'}
      {const href = $derived(safeHref(node.fields?.url))}
      {#if href}
        <a
          {href}
          target={node.fields?.newTab ? '_blank' : undefined}
          rel={node.fields?.newTab ? 'noopener noreferrer' : undefined}
        >
          {@render nodes(nested)}
        </a>
      {:else}
        {@render nodes(nested)}
      {/if}
    {:else}
      {@render nodes(nested)}
    {/if}
  {/each}
{/snippet}

{@render nodes(value?.root.children ?? [])}
