"use client";

import { Person } from "@/lib/archive-types";
import { IngestionLab } from "@/components/ingestion-lab";

export function IngestionLabWrapper({ people }: { people: Person[] }) {
  return (
    <div className="w-full">
      <IngestionLab people={people} onArchiveCommitted={() => {}} />
    </div>
  );
}
