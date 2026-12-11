export const MEMORY_KINDS = [
  "finding",
  "experiment",
  "decision",
  "geometry-artifact",
  "requirement"
] as const;

export const MEMORY_STATUSES = [
  "hypothesis",
  "observed",
  "tested",
  "verified",
  "superseded"
] as const;

export const MEMORY_BASES = [
  "source-observation",
  "documentation",
  "mathematical-interpretation",
  "hypothesis",
  "test-result",
  "confirmed-defect"
] as const;

export type MemoryKind = typeof MEMORY_KINDS[number];
export type MemoryStatus = typeof MEMORY_STATUSES[number];
export type MemoryBasis = typeof MEMORY_BASES[number];

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface SourceReference {
  repository?: string;
  commit?: string;
  version?: string;
  file?: string;
  symbol?: string;
  startLine?: number;
  endLine?: number;
}

export interface ParameterValue {
  value: JsonValue;
  unit?: string;
  description?: string;
}

export interface Evidence {
  type:
    | "source-inspection"
    | "unit-test"
    | "integration-test"
    | "build"
    | "manual-review"
    | "other";
  description: string;
  command?: string;
  result?: "pass" | "fail" | "informational";
  output?: string;
  artifactPath?: string;
}

export interface MemoryRelation {
  targetId: string;
  relation:
    | "supports"
    | "contradicts"
    | "derived-from"
    | "supersedes"
    | "related-to";
}

export interface MemoryRecord {
  schemaVersion: 1;
  id: string;
  kind: MemoryKind;
  basis: MemoryBasis;
  status: MemoryStatus;

  createdAt: string;
  project: string;
  component: string;

  title: string;
  summary: string;
  details?: string;

  source?: SourceReference;
  parameters?: Record<string, ParameterValue>;
  evidence: Evidence[];

  confidence: "low" | "medium" | "high";
  tags: string[];
  relations: MemoryRelation[];
}
