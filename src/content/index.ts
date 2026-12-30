import type { SubjectPack } from '../types/content';
import type { Locale, SubjectTranslation } from '../types/i18n';
import { validateSubjectPack } from '../lib/validatePack';
import { validateSubjectTranslation } from '../lib/validateTranslation';

const packModules = import.meta.glob<{ default: unknown }>('./packs/*.json', { eager: true });
const translationModules = import.meta.glob<{ default: unknown }>('./translations/*.json', {
  eager: true,
});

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

function loadTranslations(packs: SubjectPack[]): SubjectTranslation[] {
  const translations = Object.values(translationModules).map(module => {
    const raw = module.default;
    const subjectId =
      raw && typeof raw === 'object' && 'subjectId' in raw ? String(raw.subjectId) : '';
    const pack = packs.find(candidate => candidate.id === subjectId);
    if (!pack) {
      throw new Error(`Translation references unknown subject: ${subjectId || '(missing subjectId)'}`);
    }

    const errors = validateSubjectTranslation(pack, raw);
    if (errors.length > 0) {
      const details = errors.map(error => `  - ${error}`).join('\n');
      throw new Error(`Invalid translation for ${subjectId}:\n${details}`);
    }
    return raw as SubjectTranslation;
  });

  const keys = new Set<string>();
  for (const translation of translations) {
    const key = `${translation.subjectId}:${translation.locale}`;
    if (keys.has(key)) throw new Error(`Duplicate subject translation: ${key}`);
    keys.add(key);
  }

  return translations;
}

export const SUBJECT_TRANSLATIONS: SubjectTranslation[] = loadTranslations(SUBJECTS);

export function getSubjectTranslation(
  subjectId: string,
  locale: Locale,
): SubjectTranslation | undefined {
  if (locale === 'zh-Hant') return undefined;
  return SUBJECT_TRANSLATIONS.find(
    translation => translation.subjectId === subjectId && translation.locale === locale,
  );
}
