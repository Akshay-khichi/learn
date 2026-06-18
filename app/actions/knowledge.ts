'use server';
// app/actions/knowledge.ts

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { isValidUUID } from '@/lib/security/sanitize';
import type { ActionResult, Note } from '@/types';

export interface KnowledgeNode {
  id: string;
  label: string;
  type: 'document' | 'section' | 'concept' | 'definition';
  mastered?: boolean;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}

export async function getKnowledgeGraph(
  documentId: string,
): Promise<ActionResult<KnowledgeGraph>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const { data: dbUser } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', userId).single();
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: doc } = await supabaseAdmin
    .from('documents')
    .select('id, title, status')
    .eq('id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  if (!doc || doc.status !== 'ready') {
    return { success: false, error: 'Document not found or not ready' };
  }

  const { data: note } = await supabaseAdmin
    .from('notes')
    .select('content')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  if (!note) return { success: false, error: 'Notes not found' };

  const content = note.content as Note['content'];
  const nodes: KnowledgeNode[] = [];
  const edges: KnowledgeEdge[] = [];

  // Root: document
  nodes.push({ id: 'root', label: doc.title, type: 'document' });

  // Sections as children of root
  content.sections?.forEach((s, i) => {
    const nodeId = `section-${i}`;
    nodes.push({ id: nodeId, label: s.heading, type: 'section' });
    edges.push({ id: `root-${nodeId}`, source: 'root', target: nodeId });
  });

  // Key points as concepts
  content.keyPoints?.forEach((kp, i) => {
    const nodeId = `concept-${i}`;
    const short = kp.length > 40 ? kp.slice(0, 40) + '…' : kp;
    nodes.push({ id: nodeId, label: short, type: 'concept' });
    // Connect to nearest section or root
    const parentId = i < (content.sections?.length ?? 0) ? `section-${i % (content.sections?.length ?? 1)}` : 'root';
    edges.push({ id: `${parentId}-${nodeId}`, source: parentId, target: nodeId });
  });

  // Definitions
  content.definitions?.slice(0, 10).forEach((d, i) => {
    const nodeId = `def-${i}`;
    nodes.push({ id: nodeId, label: d.term, type: 'definition' });
    const parentIdx = i % Math.max(1, content.sections?.length ?? 1);
    const parentId = content.sections?.[parentIdx] ? `section-${parentIdx}` : 'root';
    edges.push({ id: `${parentId}-${nodeId}`, source: parentId, target: nodeId });
  });

  return { success: true, data: { nodes, edges } };
}
