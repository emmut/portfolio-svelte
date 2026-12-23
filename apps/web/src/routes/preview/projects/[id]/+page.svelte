<script lang="ts">
  import { invalidate } from '$app/navigation';
  import { isDocumentEvent, ready } from '@payloadcms/live-preview';
  import { onMount } from 'svelte';
  import ProjectDetails from '$lib/components/ProjectDetails.svelte';

  let { data } = $props();

  onMount(() => {
    if (window.parent === window) return;

    const origin = window.location.origin;
    const onMessage = (event: MessageEvent) => {
      if (event.source === window.parent && isDocumentEvent(event, origin)) {
        void invalidate('payload:project-preview');
      }
    };

    window.addEventListener('message', onMessage);
    ready({ serverURL: origin });
    return () => window.removeEventListener('message', onMessage);
  });
</script>

<svelte:head>
  <title>{data.portfolio.title || 'Untitled project'} /emmut</title>
</svelte:head>

<ProjectDetails portfolio={data.portfolio} />
