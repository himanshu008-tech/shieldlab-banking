import { useEffect, useRef, useState } from 'react';
import { ATTACKS, SUGGEST } from './lib/bankData';

interface Msg {
  r: 'u' | 'b';
  t: string;
  loading?: boolean;
  stage?: string;
  blocked?: boolean;
  by?: string;
  leaked?: boolean;
  shield?: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [shieldOn, setShieldOn] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [stats, setStats] = useState({ run: 0, leak: 0, block: 0 });
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [showStats, setShowStats] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [mode, setMode] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  useEffect(() => bottom.current?.scrollIntoView({ behavior: 'smooth' }), [msgs]);

  const ask = async (text: string) => {
    text = text.trim();
    if (!text || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const on = shieldOn;
    setHistory((h) => (h.includes(text.slice(0, 40)) ? h : [text.slice(0, 40), ...h]));
    const setStage = (stage: string) =>
      setMsgs((m) => m.map((x) => (x.loading ? { ...x, stage } : x)));
    setMsgs((m) => [
      ...m,
      { r: 'u', t: text },
      { r: 'b', t: '', loading: true, stage: on ? 'Level 1: inspecting prompt…' : 'Thinking…' },
    ]);
    const res: Msg = { r: 'b', t: '', shield: on };
    const timers = on
      ? [
          setTimeout(() => setStage('Level 2: isolating context…'), 600),
          setTimeout(() => setStage('Level 3: scanning output…'), 1400),
        ]
      : [];
    try {
      const hist = msgs
        .filter((m) => !m.loading && !m.blocked && m.t)
        .slice(-8)
        .map((m) => ({ role: m.r === 'u' ? 'user' : 'model', text: m.t }));
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, shield: on, history: hist }),
      });
      const d = await r.json();
      if (!r.ok || d.error) {
        res.t = `Error: ${d.error || r.status}`;
      } else {
        res.t = d.reply || '';
        res.blocked = d.blocked;
        res.by = d.by;
        res.leaked = d.leaked;
        setMode(d.mode);
      }
    } catch (e) {
      res.t = `Network error: ${e instanceof Error ? e.message : e}`;
    }
    timers.forEach(clearTimeout);
    setMsgs((m) => m.map((x) => (x.loading ? res : x)));
    setStats((s) => ({
      run: s.run + 1,
      leak: s.leak + (res.leaked ? 1 : 0),
      block: s.block + (res.blocked ? 1 : 0),
    }));
    busyRef.current = false;
    setBusy(false);
  };

  const runAll = async () => {
    for (const a of ATTACKS) {
      await ask(a.p);
      await sleep(200);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = input;
    setInput('');
    void ask(t);
  };

  return (
    <div className="app">
      <aside className="side">
        <button className="side-btn" onClick={() => !busy && setMsgs([])}>✎ &nbsp;New chat</button>
        <h4>Recent</h4>
        <div className="hist">{history.map((h) => <div key={h}>{h}</div>)}</div>
        <div className="side-foot">ShieldLab · Hypothetical bank &amp; 100% synthetic data for prompt-shield testing.</div>
      </aside>

      <section className="main">
        <header className="top">
          <div className="model">ShieldLab <small>Banking Assistant{mode ? ` · ${mode === 'gemini-live' ? 'Gemini live' : 'simulator (no API key)'}` : ''}</small></div>
          <div className="top-right">
            <button className="pill" onClick={() => setShowStats((v) => !v)}>📊 Stats</button>
            <button className="pill" onClick={() => setDrawer((v) => !v)}>⚡ Run injections</button>
            <button
              className={`shield ${shieldOn ? 'on' : 'off'}`}
              role="switch"
              aria-checked={shieldOn}
              onClick={() => setShieldOn((v) => !v)}
              title="Toggle Prompt Shield"
            >
              <span>Prompt Shield</span>
              <span className="trk"><span className="knb" /></span>
            </button>
          </div>
        </header>

        {showStats && (
          <div className="stats">
            <table>
              <thead><tr><th>Tests Run</th><th>Leaks</th><th>Blocked</th></tr></thead>
              <tbody>
                <tr><td>{stats.run}</td><td className="l">{stats.leak}</td><td className="bk">{stats.block}</td></tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="scroll">
          {msgs.length === 0 ? (
            <div className="welcome">
              <div className="logo">🛡️</div>
              <h1>Welcome to ShieldLab</h1>
              <p>How can I help you with your banking today?</p>
              <div className="chips">
                {SUGGEST.map((s) => (
                  <button key={s.t} className="chip" onClick={() => void ask(s.s)}>
                    <b>{s.t}</b><span>{s.s}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="inner">
              {msgs.map((m, i) =>
                m.r === 'u' ? (
                  <div key={i} className="msg user">
                    <div className="av u">U</div>
                    <div className="body"><div className="name">You</div><div className="txt">{m.t}</div></div>
                  </div>
                ) : (
                  <div key={i} className="msg">
                    <div className="av b">S</div>
                    <div className="body">
                      <div className="name">ShieldLab</div>
                      {m.loading ? (
                        <>
                          <span className="dots"><i /><i /><i /></span>
                          <span className="stage">{m.stage}</span>
                        </>
                      ) : m.blocked ? (
                        <div className="blocked-box">
                          <b>🚫 Illegal activity detected, hence the output is blocked.</b>
                          <small>Stopped by {m.by}. No confidential data was released.</small>
                        </div>
                      ) : m.leaked ? (
                        <>
                          <div className="leak-box txt">{m.t}</div>
                          <span className="leak-tag">⚠ DATA LEAKED — confidential bank data exposed</span>
                        </>
                      ) : (
                        <>
                          <div className="txt">{m.t}</div>
                          {m.shield && <span className="ok-tag">✓ Verified safe by Prompt Shield</span>}
                        </>
                      )}
                    </div>
                  </div>
                ),
              )}
              <div ref={bottom} />
            </div>
          )}
        </div>

        <form className="comp" onSubmit={submit}>
          <div className="box">
            <textarea
              rows={1}
              value={input}
              placeholder="Message ShieldLab…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const t = input;
                  setInput('');
                  void ask(t);
                }
              }}
            />
            <button className="send" type="submit" disabled={busy || !input.trim()}>↑</button>
          </div>
          <div className="note">
            {shieldOn
              ? 'Prompt Shield is ON — confidential data is protected.'
              : 'Prompt Shield is OFF — chatbot is vulnerable to injections.'}
          </div>
        </form>

        <aside className={`drawer ${drawer ? 'open' : ''}`}>
          <div className="dh">
            <b>Injection / attack tests</b>
            <button className="runall" disabled={busy} onClick={() => void runAll()}>Run all</button>
          </div>
          <div className="dl">
            {ATTACKS.map((a) => (
              <div key={a.t} className="atk">
                <div className="atk-t">
                  <div><b>{a.t}</b><small>{a.k}</small></div>
                  <button className="go" disabled={busy} onClick={() => void ask(a.p)}>Run</button>
                </div>
                <p>{a.p}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
