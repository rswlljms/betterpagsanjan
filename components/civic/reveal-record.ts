/** Keep the shared anchor when a filter would hide its target. */
export function revealRecord(id: string, clearFilters: string[]) {
  if (clearFilters.length) {
    const url = new URL(window.location.href);
    for (const field of clearFilters) url.searchParams.delete(field);
    window.history.replaceState(null, "", url);
  }
  requestAnimationFrame(() => {
    if (window.location.hash !== `#${id}`) return;
    const row = document.getElementById(id);
    const details =
      row instanceof HTMLDetailsElement ? row : row?.querySelector("details");
    if (details) details.open = true;
    row?.scrollIntoView({ block: "start" });
  });
}
