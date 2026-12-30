/** Static links stay usable if scripts are disabled or fail to load. */
export function DirectoryFallback({
  links,
}: {
  links: { href: string; label: string }[];
}) {
  return (
    <div className="border-y border-line py-4">
      <p className="text-sm text-muted">
        Interactive search and filters need JavaScript. You can open these links
        directly.
      </p>
      <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {links.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              className="inline-flex min-h-11 items-center py-2 text-sm font-semibold text-link hover:underline"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
