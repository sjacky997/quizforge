import type { SubjectPack } from '../types/content';
import { validateSubjectPack } from '../lib/validatePack';

const packModules = import.meta.glob<{ default: unknown }>('./packs/*.json', { eager: true });

function loadPacks(): SubjectPack[] {
  const packs = Object.values(packModules).map(module => {
    const errors = validateSubjectPack(module.default);
    if (errors.length > 0) {
      const details = errors.map(error => `  - ${error}`).join('\n');
      throw new Error(`Invalid subject pack:\n${details}`);
    }
    return module.default as SubjectPack;
  });

  const ids = new Set<string>();
  for (const pack of packs) {
    if (ids.has(pack.id)) throw new Error(`Duplicate subject pack id: ${pack.id}`);
    ids.add(pack.id);
  }

  return packs.sort((left, right) => left.order - right.order || left.title.localeCompare(right.title));
}

/** Every JSON file under content/packs is discovered automatically at build time. */
export const SUBJECTS: SubjectPack[] = loadPacks();

export function getSubject(id: string): SubjectPack | undefined {
  return SUBJECTS.find(subject => subject.id === id);
}
