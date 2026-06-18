'use client';

import { useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Node as FlowNode,
  type Edge as FlowEdge,
  type NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { KnowledgeGraph as KGData } from '@/app/actions/knowledge';

// ─── Custom node ────────────────────────────────────────────
const TYPE_STYLE = {
  document:   { bg: 'rgba(124,58,237,0.25)', border: 'rgba(124,58,237,0.6)', text: '#c4b5fd', size: 'text-sm font-bold' },
  section:    { bg: 'rgba(6,182,212,0.15)',  border: 'rgba(6,182,212,0.5)',  text: '#67e8f9', size: 'text-xs font-semibold' },
  concept:    { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.4)', text: '#6ee7b7', size: 'text-xs' },
  definition: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.4)', text: '#fcd34d', size: 'text-xs' },
} as const;

function KnowledgeNode({ data }: { data: { label: string; type: keyof typeof TYPE_STYLE } }) {
  const style = TYPE_STYLE[data.type] ?? TYPE_STYLE.concept;
  return (
    <div
      className={`px-3 py-2 rounded-xl max-w-[180px] text-center ${style.size}`}
      style={{
        background: style.bg,
        border: `1px solid ${style.border}`,
        color: style.text,
        boxShadow: `0 0 12px ${style.border}40`,
      }}
    >
      {data.label}
    </div>
  );
}

const NODE_TYPES: NodeTypes = { knowledge: KnowledgeNode };

// Radial layout — FlowNode/FlowEdge avoid collision with global DOM `Node` type
function buildLayout(
  rawNodes: KGData['nodes'],
  rawEdges: KGData['edges'],
): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const RADII: Record<string, number> = { document: 0, section: 200, concept: 380, definition: 380 };
  const byType: Record<string, typeof rawNodes[number][]> = { document: [], section: [], concept: [], definition: [] };
  rawNodes.forEach(n => byType[n.type]?.push(n));

  const nodes: FlowNode[] = [];

  byType.document.forEach(n => {
    nodes.push({ id: n.id, type: 'knowledge', position: { x: 0, y: 0 }, data: n });
  });

  (['section', 'concept', 'definition'] as const).forEach(type => {
    const group = byType[type];
    const r = RADII[type];
    group.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / Math.max(1, group.length) - Math.PI / 2;
      nodes.push({
        id: n.id,
        type: 'knowledge',
        position: { x: r * Math.cos(angle), y: r * Math.sin(angle) },
        data: n,
      });
    });
  });

  const edges: FlowEdge[] = rawEdges.map(e => ({
    id: e.id,
    source: e.source,
    target: e.target,
    style: { stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1 },
    animated: false,
  }));

  return { nodes, edges };
}

interface KnowledgeGraphProps {
  data: KGData;
}

export function KnowledgeGraph({ data }: KnowledgeGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildLayout(data.nodes, data.edges),
    [data],
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/7" style={{ background: '#07070d' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={2}
        attributionPosition="bottom-right"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(255,255,255,0.04)"
        />
        <Controls
          style={{
            background: 'rgba(13,13,24,0.9)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '12px',
          }}
        />
        <MiniMap
          style={{
            background: 'rgba(13,13,24,0.9)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '12px',
          }}
          nodeColor={(n: FlowNode) => {
            const nodeData = n.data as { type?: keyof typeof TYPE_STYLE };
            const style = nodeData.type ? TYPE_STYLE[nodeData.type] : undefined;
            return style?.border ?? 'rgba(255,255,255,0.2)';
          }}
          maskColor="rgba(7,7,13,0.7)"
        />
      </ReactFlow>
    </div>
  );
}
