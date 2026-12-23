import type {
  AllTerritoryStates,
  ComprehensionLens,
  DisclosureLevel,
  EmbodiedState,
  ExperimentSnapshot,
  FieldObservation,
  ManyWorldsState,
  SandboxState,
  TerritoryId,
} from './types';

export const STORAGE_KEY = 'consilience-gm-v1';

export interface PersistedPayload {
  version: 1;
  activeTerritory: TerritoryId;
  disclosure: DisclosureLevel;
  lens?: ComprehensionLens;
  states: Partial<AllTerritoryStates>;
  manyWorlds?: ManyWorldsState;
  embodied?: EmbodiedState;
  sandbox?: SandboxState;
  snapshots: ExperimentSnapshot[];
  observations: FieldObservation[];
}

export function loadPersisted(): PersistedPayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedPayload;
    if (!parsed || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePersisted(payload: PersistedPayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // storage quota or private mode
  }
}

export function encodeStateHash(territory: TerritoryId, numericParams: Record<string, number | boolean | string>): string {
  const qs = new URLSearchParams();
  qs.set('t', territory);
  for (const [k, v] of Object.entries(numericParams)) {
    if (typeof v === 'number') qs.set(k, Number(v.toFixed(4)).toString());
    else qs.set(k, String(v));
  }
  return `#${qs.toString()}`;
}

export function decodeStateHash(hash: string): { territory?: TerritoryId; params: Record<string, string> } {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  const qs = new URLSearchParams(clean);
  const t = qs.get('t') as TerritoryId | null;
  const params: Record<string, string> = {};
  qs.forEach((v, k) => {
    if (k !== 't') params[k] = v;
  });
  return { territory: t ?? undefined, params };
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCanvasPng(selector = '.canvas-frame canvas', filename = 'consilience-capture.png'): boolean {
  const canvases = Array.from(document.querySelectorAll<HTMLCanvasElement>(selector)).filter(
    (c) => c.width > 0 && c.height > 0
  );
  if (canvases.length === 0) return false;

  const pad = 16;
  const totalW = canvases.reduce((acc, c) => acc + c.width, 0) + pad * (canvases.length + 1);
  const maxH = Math.max(...canvases.map((c) => c.height)) + pad * 2;
  const out = document.createElement('canvas');
  out.width = totalW;
  out.height = maxH;
  const ctx = out.getContext('2d');
  if (!ctx) return false;
  ctx.fillStyle = '#090e11';
  ctx.fillRect(0, 0, totalW, maxH);
  let x = pad;
  for (const c of canvases) {
    ctx.drawImage(c, x, pad);
    x += c.width + pad;
  }
  const url = out.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  return true;
}

export function formatObservationsMarkdown(observations: FieldObservation[]): string {
  const lines = [
    '# CONSILIENCE — Field Monograph Observations',
    '',
    `Exported: ${new Date().toISOString()}`,
    '',
  ];
  if (observations.length === 0) {
    lines.push('_No observations recorded yet._');
  } else {
    for (const o of observations) {
      lines.push(`## [${o.territory}] ${o.timestamp}`);
      lines.push('');
      lines.push(o.text);
      lines.push('');
      lines.push(`> Telemetry: \`${o.snapshotSummary}\``);
      lines.push('');
    }
  }
  return lines.join('\n');
}
