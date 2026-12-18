import { offices } from "@/data/government/offices";
import { officials } from "@/data/government/officials";
import type { GovernmentService, OfficeGroup } from "@/types/civic";

export type DirectoryGuide = Pick<
  GovernmentService,
  "slug" | "title" | "aliases"
>;

export const officeGroups: Record<OfficeGroup, string> = {
  executive: "Executive",
  legislative: "Legislative",
  finance: "Finance & treasury",
  administration: "Administration",
  "health-social": "Health & social services",
  safety: "Public safety & disaster risk",
};

function words(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export function findDirectoryEntries(
  query: string,
  filter: string,
  guides: DirectoryGuide[],
) {
  const terms = words(query);
  function matches(text: string) {
    if (!terms.length) return !query.trim();
    const tokens = words(text);
    return terms.every((term) =>
      tokens.some((token) => token.startsWith(term)),
    );
  }

  const matchingOffices = offices
    .map((office) => ({
      ...office,
      guides: guides.filter((guide) => office.services?.includes(guide.slug)),
    }))
    .filter((office) =>
      matches(
        [
          office.name,
          office.id,
          officeGroups[office.group],
          office.description,
          ...office.guides.flatMap((guide) => [
            guide.title,
            ...(guide.aliases ?? []),
          ]),
        ].join(" "),
      ),
    );
  const matchingOfficials = officials.filter((person) =>
    matches(`${person.name} ${person.position} ${person.id}`),
  );
  const visibleOffices = matchingOffices.filter(
    (office) => !filter || filter === "offices" || office.group === filter,
  );
  const visibleOfficials =
    !filter || filter === "officials" ? matchingOfficials : [];
  return {
    offices: visibleOffices,
    officials: visibleOfficials,
    hiddenByFilter:
      !visibleOffices.length &&
      !visibleOfficials.length &&
      (matchingOffices.length > 0 || matchingOfficials.length > 0),
  };
}
