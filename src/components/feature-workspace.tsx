import type { FamilyArchive } from "@/lib/archive-types";
import { WorkspaceShell } from "./workspace-shell";
import { InterviewWorkspace } from "./interview-workspace";
import { FamilyTreeWorkspace } from "./family-tree-workspace";
import { PhotoStoriesWorkspace } from "./photo-stories-workspace";
import { TranscriptionWorkspace } from "./transcription-workspace";
import { FamilyBookWorkspace } from "./family-book-workspace";
import { FavouritesWorkspace } from "./favourites-workspace";
export const FEATURE_PAGES = {
  "/archive/favourites": {
    title: "Favourite moments",
    description:
      "Quotes and short recordings to keep close, and include in your family book.",
    component: FavouritesWorkspace,
  },
  "/archive/book": {
    title: "Family book",
    description:
      "Choose the people and memories for a printable book. Export and printing stay on this device.",
    component: FamilyBookWorkspace,
  },
  "/archive/transcribe": {
    title: "Offline transcription",
    description:
      "Turn a recording into searchable text, without sending it anywhere.",
    component: TranscriptionWorkspace,
  },
  "/archive/photos": {
    title: "Photo stories",
    description:
      "Identify people, add dates and places, and keep the stories behind your photographs.",
    component: PhotoStoriesWorkspace,
  },
  "/archive/tree": {
    title: "Family tree",
    description:
      "Explore the people, relationships, and stories in your family.",
    component: FamilyTreeWorkspace,
  },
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
