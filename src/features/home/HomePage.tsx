import type { CSSProperties } from 'react';
import { Brand } from '../../components/Brand';
import { TYPE_LABELS, typeCounts } from '../../lib/questions';
import type { SubjectPack } from '../../types/content';

interface HomePageProps {
  subjects: SubjectPack[];
}

function SubjectCard({ subject }: { subject: SubjectPack }) {
  const counts = typeCounts(subject);
  const style = {
    '--subject-from': subject.theme.from,
    '--subject-to': subject.theme.to,
  } as CSSProperties;

  return (
    <a className="subject-card" href={`#/${subject.id}`} style={style}>
      <div className="subject-card-top">
        <span className="subject-icon" aria-hidden="true">
          {subject.icon}
        </span>
        <span className="subject-code">{subject.code}</span>
      </div>

      <div className="subject-card-body">
        <h3>{subject.title}</h3>
        <p>{subject.description}</p>
      </div>

      <div className="subject-type-row" aria-label="題型分佈">
        {(Object.keys(TYPE_LABELS) as Array<keyof typeof TYPE_LABELS>).map(type => (
          <span key={type}>
            {TYPE_LABELS[type]} {counts[type]}
          </span>
        ))}
      </div>

      <div className="subject-focus-row">
        {subject.focusGroups.map(group => (
          <span className="soft-tag" key={group.id}>
            {group.title}
          </span>
        ))}
      </div>

      <div className="subject-card-foot">
        <span>{subject.questions.length} 題</span>
        <span className="enter-link">
          開始練習 <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
}

export function HomePage({ subjects }: HomePageProps) {
  const totalQuestions = subjects.reduce((sum, subject) => sum + subject.questions.length, 0);

  return (
    <div className="home-shell">
      <header className="home-header">
        <Brand />
        <div className="header-status">
          <span className="status-dot" aria-hidden="true" />
          {subjects.length} 個學科已上線
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="home-title">
          <div className="hero-copy">
            <p className="eyebrow">SUBJECT-BY-SUBJECT PRACTICE</p>
            <h1 id="home-title">
              把弱點，
              <br />
              練成<span>得分點</span>。
            </h1>
            <p className="hero-description">
              每科一套題庫，每題一份解釋。先刷題，再靠錯題本集中補洞；
              之後加入新學科時，不需要重做整個平台。
            </p>
          </div>

          <div className="hero-metrics" aria-label="平台概況">
            <div>
              <strong>{totalQuestions}</strong>
              <span>題庫題目</span>
            </div>
            <div>
              <strong>{subjects.length}</strong>
              <span>練習學科</span>
            </div>
            <div>
              <strong>本地</strong>
              <span>進度保存</span>
            </div>
          </div>
        </section>

        <section className="subjects-section" aria-labelledby="subjects-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">AVAILABLE NOW</p>
              <h2 id="subjects-title">選擇學科</h2>
            </div>
            <p className="section-note">所有練習記錄只儲存在這個瀏覽器。</p>
          </div>

          <div className="subject-grid">
            {subjects.map(subject => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}

            <div className="subject-card upcoming-card" aria-label="更多學科準備中">
              <div className="upcoming-mark" aria-hidden="true">
                +
              </div>
              <h3>下一個學科</h3>
              <p>
                下一個題庫 pack 準備好之後，這裡就會自動多一張卡片。
              </p>
            </div>
          </div>
        </section>

        <section className="feature-strip" aria-label="平台特色">
          <div className="feature">
            <span className="feature-index">01</span>
            <h3>逐題解析</h3>
            <p>練習模式即時揭曉答案；考試模式交卷後才逐題回顧。</p>
          </div>
          <div className="feature">
            <span className="feature-index">02</span>
            <h3>錯題本</h3>
            <p>答錯自動收集，答對自動移出，也可以一鍵只練當次錯題。</p>
          </div>
          <div className="feature">
            <span className="feature-index">03</span>
            <h3>專項訓練</h3>
            <p>依學科定義端口、CVSS 等專練分類與速查表，不必改 UI 程式。</p>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <span>QuizForge</span>
        <span>多學科練習平台 · 資料留在你的瀏覽器</span>
      </footer>
    </div>
  );
}
