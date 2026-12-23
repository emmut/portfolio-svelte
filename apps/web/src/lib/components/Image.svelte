<script lang="ts">
  interface Props {
    src: string;
    class?: string;
    alt?: string;
    width?: number;
    height?: number;
    onLoaded?: () => void;
    position?: { x?: number | null; y?: number | null } | null;
    loading?: 'eager' | 'lazy';
  }

  let {
    src,
    class: className,
    alt,
    width,
    height,
    onLoaded,
    position,
    loading = 'lazy',
  }: Props = $props();
  let loaded = $state(false);

  function handleLoad() {
    loaded = true;
    onLoaded?.();
  }
</script>

{#if src}
  <img
    onload={handleLoad}
    data-loaded={loaded}
    class={className}
    {src}
    {alt}
    {width}
    {height}
    style:aspect-ratio={width && height ? `${width} / ${height}` : undefined}
    style:object-fit={width && height ? 'cover' : undefined}
    style:object-position={position
      ? `${(position.x ?? 0.5) * 100}% ${(position.y ?? 0.5) * 100}%`
      : undefined}
    {loading}
  />
{/if}

<style lang="postcss">
  :global(body.js img) {
    transition: opacity 400ms ease-out;

    &[data-loaded='false'] {
      opacity: 0;
    }
  }
</style>
