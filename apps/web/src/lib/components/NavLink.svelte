<script lang="ts">
  import { page } from '$app/state';
  import type { HTMLAnchorAttributes } from 'svelte/elements';

  let { children, ...attributes }: HTMLAnchorAttributes = $props();
  let isActive = $derived(page.url.pathname === attributes.href);
</script>

<a
  {...attributes}
  class={[attributes.class, isActive && 'active']}
  data-sveltekit-preload-data="hover"
>
  {@render children?.()}
</a>
