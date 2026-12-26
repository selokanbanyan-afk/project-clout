// LANGUAGE (ADR-066): English or Bahasa Indonesia. In Settings and on the title
// screen. Each language is named in itself, so either reader finds the way back.

import { LANGUAGE, LANGUAGES, changeLanguage, tx } from '../../text/language';

export function LanguageButtons() {
  return (
    <span className="seg" role="radiogroup" aria-label="Language / Bahasa">
      {LANGUAGES.map((l) => (
        <button key={l.id} type="button" role="radio" aria-checked={LANGUAGE === l.id} lang={l.id} className={`segb ${LANGUAGE === l.id ? 'on' : ''}`} onClick={() => changeLanguage(l.id)}>{l.name}</button>
      ))}
    </span>
  );
}

export function LanguageControl() {
  return (
    <div className="setrow">
      <span className="mu">{tx('The game reopens in the new language. Your progress is kept.', 'Game dibuka ulang dalam bahasa baru. Progresmu tetap aman.')}</span>
      <LanguageButtons />
    </div>
  );
}
