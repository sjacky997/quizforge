import type { DifficultyMeta } from '../types/content';

export function difficultyTitle(meta: DifficultyMeta): string {
  return meta.tag.toUpperCase() === meta.label.toUpperCase()
    ? meta.label
    : `${meta.label} ${meta.tag}`;
}

export function showDifficultyTag(meta: DifficultyMeta): boolean {
  return meta.tag.toUpperCase() !== meta.label.toUpperCase();
}
