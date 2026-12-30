import { useEffect, useMemo } from 'react';
import { ReferenceDisclosure } from '../../components/ReferenceDisclosure';
import { useI18n } from '../../i18n/LocaleProvider';
import { QUESTION_TYPE_SHORT_KEYS } from '../../i18n/strings';
import { showDifficultyTag } from '../../lib/difficulty';
import { filterQuestions, standardPool, typeCounts } from '../../lib/questions';
import type { StandardSetup } from '../../lib/session';
import type {
  DifficultyChoice,
  FocusGroup,
  QuestionType,
  SubjectPack,
} from '../../types/content';
import type { Stats } from '../../types/progress';

const DIFFICULTY_ORDER: DifficultyChoice[] = ['easy', 'medium', 'hard', 'mixed'];
const COUNT_OPTIONS = [
  { value: 20, labelKey: 'start.count20' as const },
  { value: 40, labelKey: 'start.count40' as const },
  { value: 60, labelKey: 'start.count60' as const },
  { value: 0, labelKey: 'start.countAll' as const },
];

interface StartViewProps {
  pack: SubjectPack;
  stats: Stats;
  wrongCount: number;
  setup: StandardSetup;
  onSetupChange: (patch: Partial<StandardSetup>) => void;
  onStartStandard: () => void;
  onStartWrongbook: () => void;
  onClearWrongbook: () => void;
  onStartFocus: (groupId: string, categoryId: string) => void;
}

function FocusGroupCard({
  pack,
  group,
  onStartFocus,
}: {
  pack: SubjectPack;
  group: FocusGroup;
  onStartFocus: (groupId: string, categoryId: string) => void;
}) {
  const { t } = useI18n();
  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        group.categories.map(category => [
          category.id,
          filterQuestions(pack, category.filter).length,
        ]),
      ) as Record<string, number>,
    [group.categories, pack],
  );

  const uniqueQuestionCount = useMemo(() => {
    const ids = new Set<string>();
    for (const category of group.categories) {
      for (const question of filterQuestions(pack, category.filter)) ids.add(question.id);
    }
    return ids.size;
  }, [group.categories, pack]);

  const reference = pack.references.find(table => table.id === group.referenceIds[0]);
  const referencePrefix =
    reference?.rowUnit && group.referenceIds.length
      ? `${reference.rows.length} ${reference.rowUnit} · `
      : '';

  return (
    <section className="focus-card" aria-labelledby={`focus-${group.id}`}>
      <div className="focus-copy">
        <div className="focus-title-row">
          <h3 id={`focus-${group.id}`}>{group.title}</h3>
          <span>
            {t('focus.meta', {
              referencePrefix,
              questions: uniqueQuestionCount,
              categories: group.categories.length,
            })}
          </span>
        </div>
        {group.description && <p>{group.description}</p>}
      </div>

      <div
        className="focus-actions"
        role="group"
        aria-label={t('focus.categoriesAria', { title: group.title })}
      >
        {group.categories.map(category => (
          <button
            key={category.id}
            type="button"
            className="btn ghost compact"
            disabled={categoryCounts[category.id] === 0}
            onClick={() => onStartFocus(group.id, category.id)}
          >
            {category.label}
            <span className="button-count">{categoryCounts[category.id]}</span>
          </button>
        ))}
      </div>

      {group.referenceIds.map(referenceId => {
        const table = pack.references.find(candidate => candidate.id === referenceId);
        return table ? <ReferenceDisclosure key={referenceId} table={table} /> : null;
      })}
    </section>
  );
}

export function StartView({
  pack,
  stats,
  wrongCount,
  setup,
  onSetupChange,
  onStartStandard,
  onStartWrongbook,
  onClearWrongbook,
  onStartFocus,
}: StartViewProps) {
  const { t } = useI18n();
  const poolSize = standardPool(pack, setup.difficulty, setup.type).length;
  const counts = typeCounts(pack);

  useEffect(() => {
    if (setup.count !== 0 && setup.count > poolSize) onSetupChange({ count: 0 });
  }, [onSetupChange, poolSize, setup.count]);

  const handleClear = () => {
    if (wrongCount === 0) return;
    if (window.confirm(t('wrongbook.clearConfirm'))) onClearWrongbook();
  };

  return (
    <>
      <section className="card start" aria-labelledby="difficulty-title">
        <div className="start-heading">
          <div>
            <h2 id="difficulty-title">{t('start.chooseDifficulty')}</h2>
            <p className="sub">{pack.tagline}</p>
          </div>
          <div className="type-summary" aria-label={t('start.typeSummaryAria')}>
            {(Object.keys(counts) as QuestionType[]).map(type => (
              <span key={type}>
                {t(QUESTION_TYPE_SHORT_KEYS[type])} {counts[type]}
              </span>
            ))}
          </div>
        </div>

        <div className="diffs" role="group" aria-label={t('start.chooseDifficulty')}>
          {DIFFICULTY_ORDER.map(difficulty => {
            const meta = pack.difficulties[difficulty];
            const count =
              difficulty === 'mixed'
                ? pack.questions.length
                : pack.questions.filter(question => question.difficulty === difficulty).length;
            const best = stats[difficulty]?.best;

            return (
              <button
                key={difficulty}
                type="button"
                className={`diff ${difficulty === setup.difficulty ? 'active' : ''}`}
                aria-pressed={difficulty === setup.difficulty}
                onClick={() => onSetupChange({ difficulty })}
              >
                {best ? <span className="best">{t('start.best', { score: best })}</span> : null}
                {showDifficultyTag(meta) ? <span className="tag">{meta.tag}</span> : null}
                <span className="diff-name">{meta.label}</span>
                <span className="diff-description">{meta.description}</span>
                <span className="diff-count">
                  {t('common.questionCount', { count })}
                </span>
                <span className="bar" aria-hidden="true">
                  <i style={{ width: `${(count / pack.questions.length) * 100}%` }} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="setup-row">
          <div className="setup-fields">
            <label className="field">
              <span className="field-label">{t('start.questionCountLabel')}</span>
              <select
                value={setup.count}
                onChange={event => onSetupChange({ count: Number(event.target.value) })}
              >
                {COUNT_OPTIONS.map(option => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.value !== 0 && option.value > poolSize}
                  >
                    {t(option.labelKey)}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">{t('start.typeLabel')}</span>
              <select
                value={setup.type}
                onChange={event =>
                  onSetupChange({ type: event.target.value as QuestionType | 'all' })
                }
              >
                <option value="all">{t('typeOption.all')}</option>
                <option value="single">{t('typeOption.single')}</option>
                <option value="tf">{t('typeOption.tf')}</option>
                <option value="multi">{t('typeOption.multi')}</option>
                <option value="fill">{t('typeOption.fill')}</option>
              </select>
            </label>

            <label className="field mode-field">
              <span className="field-label">{t('start.modeLabel')}</span>
              <select
                value={setup.mode}
                onChange={event =>
                  onSetupChange({ mode: event.target.value as 'practice' | 'exam' })
                }
              >
                <option value="practice">{t('mode.practice')}</option>
                <option value="exam">{t('mode.exam')}</option>
              </select>
            </label>

            <label className="switch">
              <input
                type="checkbox"
                checked={setup.shuffle}
                onChange={event => onSetupChange({ shuffle: event.target.checked })}
              />
              <span>{t('start.shuffle')}</span>
            </label>
          </div>

          <button
            type="button"
            className="btn primary start-button"
            disabled={poolSize === 0}
            onClick={onStartStandard}
          >
            {t('start.startButton')}
          </button>
        </div>

        <p className="hint setup-hint">{t('start.poolHint', { count: poolSize })}</p>
      </section>

      <section className="bookbar" aria-label={t('wrongbook.title')}>
        <div className="bl">
          <b>{t('wrongbook.title')}</b>
          <span>
            {wrongCount
              ? t('wrongbook.meta', { count: wrongCount })
              : t('wrongbook.empty')}
          </span>
        </div>
        <div className="grow" />
        <button
          type="button"
          className="btn ghost"
          disabled={wrongCount === 0}
          onClick={onStartWrongbook}
        >
          {wrongCount
            ? t('wrongbook.reviewCount', { count: wrongCount })
            : t('wrongbook.review')}
        </button>
        <button type="button" className="btn clr" disabled={wrongCount === 0} onClick={handleClear}>
          {t('wrongbook.clear')}
        </button>
      </section>

      {pack.focusGroups.map(group => (
        <FocusGroupCard key={group.id} pack={pack} group={group} onStartFocus={onStartFocus} />
      ))}
    </>
  );
}
