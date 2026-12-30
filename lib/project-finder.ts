import { proposalDatasets } from "@/data/projects/proposals";
import { dpwhProjects } from "@/data/projects/dpwh";
import {
  appropriations,
  projects,
  projectStatusLabels,
  proposedProjects,
} from "@/data/projects/projects";
import type { ProjectStatus, PublicProject } from "@/types/civic";

export const workTypes = [
  {
    id: "buildings",
    label: "Buildings and facilities",
    categories: ["Buildings", "Buildings and Facilities"],
  },
  {
    id: "flood-control",
    label: "Flood control and drainage",
    categories: ["Flood Control and Drainage"],
  },
  { id: "roads", label: "Roads", categories: ["Roads"] },
  {
    id: "water",
    label: "Water provision and storage",
    categories: ["Water Provision and Storage"],
  },
];

export const projectYears = [...new Set(projects.map((item) => item.year))]
  .sort()
  .reverse();
export const projectStatuses = (
  Object.keys(projectStatusLabels) as ProjectStatus[]
).filter((status) => projects.some((item) => item.status === status));

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\b(\d{2})[- ]?([a-z]{2})[- ]?(\d{4})\b/g, "$1$2$3")
    .replace(/\bbrgy\b/g, "barangay")
    .replace(/[.'’]/g, "")
    .replace(/[-–,]/g, " ");
}

export function findProjects(params: URLSearchParams) {
  const q = (params.get("q") ?? "").slice(0, 150);
  const dataset =
    ["appropriations", "implementations", "proposals"].find(
      (value) => value === params.get("dataset"),
    ) ?? "";
  const year = projectYears.find((value) => value === params.get("year")) ?? "";
  const simpleDataset = dataset === "appropriations" || dataset === "proposals";
  const status = simpleDataset
    ? ""
    : (projectStatuses.find(
        (value) =>
          value === params.get("status") &&
          !(
            dataset === "implementations" &&
            (value === "planned" || value === "proposed")
          ),
      ) ?? "");
  const type = simpleDataset
    ? undefined
    : workTypes.find((value) => value.id === params.get("type"));
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  function matches(project: PublicProject) {
    if (year && project.year !== year) return false;
    if (status && project.status !== status) return false;
    const contract = project.dpwh;
    const proposal = project.proposal;
    if (type && (!contract || !type.categories.includes(contract.category)))
      return false;
    if (!terms.length) return true;
    const text = normalize(
      [
        project.displayName,
        project.name,
        project.location,
        project.year,
        project.implementingOffice,
        projectStatusLabels[project.status],
        contract?.contractId,
        contract?.contractor,
        contract?.category,
        contract?.localComponentId,
        contract?.sourceOfFunds,
        contract?.reportedStatus,
        proposal?.upstreamId,
        proposal?.program,
        proposal?.pap,
        proposal?.office,
        proposal?.groupLabel,
        proposal?.statusLabel,
        proposal && proposalDatasets[proposal.dataset].short,
        contract
          ? "contract"
          : proposal
            ? "proposal NEP House Bill HB 10858"
            : "appropriation GAA",
      ].join(" "),
    );
    return terms.every((term) => text.includes(term));
  }
  return {
    filters: { q, dataset, year, status, type: type?.id ?? "" },
    contracts: simpleDataset ? [] : dpwhProjects.filter(matches),
    funding:
      dataset === "implementations" || dataset === "proposals"
        ? []
        : appropriations.filter(matches),
    proposals:
      dataset === "implementations" || dataset === "appropriations"
        ? []
        : proposedProjects.filter(matches),
  };
}
