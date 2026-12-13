import { useEffect, useRef, useState } from 'react';
import { startGame } from '../game/engine.js';

export default function Game() {
  const canvas = useRef(null);
  const input = useRef(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    startGame(canvas.current);
    const open = () => { setCode(''); setMessage(''); setConsoleOpen(true); };
    const result = event => { setMessage(event.detail); if (/^Уровень /.test(event.detail)) setConsoleOpen(false); };
    window.addEventListener('bull-console-open', open);
    window.addEventListener('bull-cheat-result', result);
    return () => { window.removeEventListener('bull-console-open', open); window.removeEventListener('bull-cheat-result', result); };
  }, []);
  useEffect(() => { if (consoleOpen) input.current?.focus(); }, [consoleOpen]);
  function submit(event) { event.preventDefault(); window.dispatchEvent(new CustomEvent('bull-cheat', { detail: code })); setCode(''); }
  return <main className="game"><canvas ref={canvas} width="480" height="270" tabIndex="0" aria-label="My Little Bull" />
    {consoleOpen && <div className="overlay" onKeyDown={event => { event.stopPropagation(); if (event.key === 'Escape') setConsoleOpen(false); }} onKeyUp={event => event.stopPropagation()}>
      <form className="console" onSubmit={submit}><h1>КОНСОЛЬ</h1><label htmlFor="cheat">ЧИТ-КОД</label><input id="cheat" ref={input} value={code} onChange={e => setCode(e.target.value)} autoComplete="off" spellCheck="false"/><p aria-live="polite">{message || 'Введите код и нажмите Enter'}</p><div><button type="submit">ПРИМЕНИТЬ</button><button type="button" onClick={() => setConsoleOpen(false)}>НАЗАД</button></div></form>
    </div>}
  </main>;
}
