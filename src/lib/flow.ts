// Posisi kotak dan garis diagram alur di laporan contoh. Data diagramnya ada di awal src/data/report/*.md.
export type Level = 'high' | 'mid' | 'low';
export interface FlowNode { key: string; label: string; finding?: string; level?: 'high' | 'mid' }
export interface Flow {
  steps: FlowNode[];
  /** Satu cabang di bawah langkah `from`. */
  branch: FlowNode & { from: string };
  flag: string;
  token: string;
  alt: string;
}
export interface FlowLayout {
  viewBox: string;
  nodes: (FlowNode & { x: number; y: number })[];
  edges: { from: string; to: string; d: string }[];
  /** Titik tengah tepi atas tiap kotak yang dilewati label. */
  route: { key: string; x: number; y: number; side?: string }[];
}

export const NODE = { w: 172, h: 76 };
const STEP_X = 208;
const ARROW_GAP = 4;

export function layoutFlow(flow: Flow, shape: 'wide' | 'tall'): FlowLayout {
  const { w, h } = NODE;
  const last = flow.steps.length - 1;
  const steps = flow.steps.map((n, i) =>
    shape === 'wide'
      ? { ...n, x: i * STEP_X, y: 26 }
      : i === last
        ? { ...n, x: STEP_X, y: 22 + (i - 1) * 124 }
        : { ...n, x: 0, y: 22 + i * 124 },
  );
  const { from, ...branch } = flow.branch;
  const origin = steps.find((n) => n.key === from);
  if (!origin) throw new Error(`Cabang diagram menunjuk langkah yang tidak ada: ${from}`);
  const side = { ...branch, x: origin.x, y: origin.y + (shape === 'wide' ? 136 : 124) };
  const nodes = [...steps, side];

  const line = (a: (typeof nodes)[number], b: (typeof nodes)[number]) => ({
    from: a.key,
    to: b.key,
    d: a.x === b.x
      ? `M${a.x + w / 2} ${a.y + h}V${b.y - ARROW_GAP}`
      : `M${a.x + w} ${a.y + h / 2}H${b.x - ARROW_GAP}`,
  });
  const edges = [...steps.slice(1).map((n, i) => line(steps[i], n)), line(origin, side)];

  const right = Math.max(...nodes.map((n) => n.x)) + w;
  const bottom = Math.max(...nodes.map((n) => n.y)) + h;
  return {
    viewBox: `-6 -4 ${right + 12} ${bottom + 14}`,
    nodes,
    edges,
    route: steps.map((n) => ({ key: n.key, x: n.x + w / 2, y: n.y - 2, ...(n.key === from ? { side: side.key } : {}) })),
  };
}
