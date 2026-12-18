'use client';

import { useRef, useId } from 'react';
import { BookOpen, X } from 'lucide-react';
import { phrases } from '@/data/flowers';

export default function LanguageReader() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const dialogId = useId();

  return <>
    <button ref={trigger} type="button" className="language-reader-trigger"
      aria-label="Read translations" aria-haspopup="dialog" aria-controls={dialogId}
      title="Read translations" onClick={() => dialog.current?.showModal()}>
      <BookOpen size={17} aria-hidden="true"/><span>Read translations</span>
    </button>
    <dialog ref={dialog} id={dialogId} className="language-reader-dialog"
      aria-labelledby={titleId} aria-describedby={descriptionId}
      onClose={() => trigger.current?.focus()}
      onKeyDown={event => event.stopPropagation()}>
      <div className="language-reader-heading">
        <h2 id={titleId}>I love you</h2>
        <button type="button" className="language-reader-close" aria-label="Close translations"
          onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true"/></button>
      </div>
      <p id={descriptionId}>Read all 32 phrases used in language mode.</p>
      <ul className="language-reader-list" tabIndex={0} aria-label="Translations">
        {phrases.map(([code, name, phrase]) =>
          <li key={code}>
            <span className="language-reader-name">{name}</span>
            <span className="language-reader-phrase" lang={code} dir="auto">{phrase}</span>
          </li>
        )}
      </ul>
    </dialog>
  </>;
}
