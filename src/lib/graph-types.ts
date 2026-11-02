export interface GraphNode {
  id: string;
  label: string;
  relationshipToYou?: string;
  generationDepth: number;
  storyCount: number;
  isLiving: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: "parent" | "spouse" | "child";
}

export interface GraphResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
