import type { FamilyArchive } from "@/lib/archive-types";
import { WorkspaceShell } from "./workspace-shell";
import { InterviewWorkspace } from "./interview-workspace";
export const FEATURE_PAGES = {
  "/archive/interview": {
    title: "Guided interview",
    description:
      "A few questions, in their own words. Recordings and drafts stay on this device.",
    component: InterviewWorkspace,
  },
} as const;
export function FeatureWorkspace({
  path,
  archive,
}: {
  path: keyof typeof FEATURE_PAGES;
  archive: FamilyArchive;
}) {
  const { component: Component, title, description } = FEATURE_PAGES[path];
  return (
    <WorkspaceShell title={title} description={description}>
      <Component archive={archive} />
    </WorkspaceShell>
  );
}
