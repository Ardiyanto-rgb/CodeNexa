import { useCallback, useEffect, useRef, useState } from 'react';
import BackgroundAccents from '../components/BackgroundAccents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import { PRESETS } from '../data/playgroundPresets';
import {
  deletePlaygroundSnippet,
  getPlaygroundData,
  savePlaygroundCurrent,
  savePlaygroundSnippet
} from '../data/store';
import '../styles/playground.css';

function buildSrcDoc(code) {
  const safeJS = (code.js || '').replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${code.css || ''}</style>
</head>
<body>
${code.html || ''}
<script>
(function() {
  function send(type, args) {
    try {
      var text = Array.prototype.slice.call(args).map(function(item) {
        if (typeof item === 'object' && item !== null) {
          try { return JSON.stringify(item); } catch (_) { return String(item); }
        }
        return String(item);
      }).join(' ');
      window.parent.postMessage({ source: 'codenexa-playground', type: type, message: text }, '*');
    } catch (_) {}
  }
  var origLog = console.log, origWarn = console.warn, origErr = console.error;
  console.log = function() { send('log', arguments); origLog.apply(console, arguments); };
  console.warn = function() { send('warn', arguments); origWarn.apply(console, arguments); };
  console.error = function() { send('error', arguments); origErr.apply(console, arguments); };
  window.addEventListener('error', function(e) {
    send('error', ['Error: ' + (e.message || 'Kesalahan runtime') + (e.lineno ? ' (baris ' + e.lineno + ')' : '')]);
  });
})();
</script>
<script>
try {
${safeJS}
} catch (err) {
  console.error('Error:', err && err.message ? err.message : err);
}
</script>
</body>
</html>`;
}

export default function PlaygroundPage() {
  const initialSaved = (() => getPlaygroundData())();
  const hasSavedDraft =
    initialSaved.current &&
    (initialSaved.current.html || initialSaved.current.css || initialSaved.current.js);

  const [activeLang, setActiveLang] = useState('html');
  const [activePreset, setActivePreset] = useState(
    hasSavedDraft ? initialSaved.current.preset || 'custom' : 'halo'
  );
  const [code, setCode] = useState(
    hasSavedDraft
      ? {
          html: initialSaved.current.html || '',
          css: initialSaved.current.css || '',
          js: initialSaved.current.js || ''
        }
      : {
          html: PRESETS.halo.html,
          css: PRESETS.halo.css,
          js: PRESETS.halo.js
        }
  );
  const [autoRun, setAutoRun] = useState(true);
  const [logs, setLogs] = useState([]);
  const [saveStatus, setSaveStatus] = useState(
    hasSavedDraft ? { text: 'Draf terakhir dimuat', isSaved: true } : { text: 'Siap dijalankan', isSaved: false }
  );
  const [viewport, setViewport] = useState('desktop');
  const [mobileView, setMobileView] = useState('editor');
  const [snippetTitle, setSnippetTitle] = useState('');
  const [snippets, setSnippets] = useState(initialSaved.snippets || []);
  const [srcDoc, setSrcDoc] = useState(() =>
    buildSrcDoc(
      hasSavedDraft
        ? {
            html: initialSaved.current.html || '',
            css: initialSaved.current.css || '',
            js: initialSaved.current.js || ''
          }
        : {
            html: PRESETS.halo.html,
            css: PRESETS.halo.css,
            js: PRESETS.halo.js
          }
    )
  );

  const iframeRef = useRef(null);
  const gutterRef = useRef(null);
  const textareaRef = useRef(null);
  const consoleBodyRef = useRef(null);
  const runTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'Playground Coding — CodeNexa';
    return () => clearTimeout(runTimerRef.current);
  }, []);

  useEffect(() => {
    function handleMessage(e) {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      if (!e.data || e.data.source !== 'codenexa-playground') return;
      setLogs((prev) => {
        const next = [...prev, { type: e.data.type || 'log', message: e.data.message || '' }];
        return next.length > 60 ? next.slice(next.length - 60) : next;
      });
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (consoleBodyRef.current) {
      consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
    }
  }, [logs]);

  const runPreview = useCallback((targetCode) => {
    setLogs([]);
    setSrcDoc(buildSrcDoc(targetCode));
  }, []);

  const syncDraft = (nextCode, nextPreset) => {
    savePlaygroundCurrent({
      ...nextCode,
      preset: nextPreset
    });
  };

  const handleCodeChange = (newValue) => {
    const nextCode = { ...code, [activeLang]: newValue };
    setCode(nextCode);
    setSaveStatus({ text: 'Belum disimpan', isSaved: false });

    clearTimeout(runTimerRef.current);
    runTimerRef.current = setTimeout(() => {
      syncDraft(nextCode, activePreset);
      setSaveStatus({ text: 'Draf tersimpan otomatis', isSaved: true });
      if (autoRun) runPreview(nextCode);
    }, 400);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextVal = el.value.substring(0, start) + '  ' + el.value.substring(end);
      handleCodeChange(nextVal);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      syncDraft(code, activePreset);
      runPreview(code);
    }
  };

  const handleLoadPreset = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    const nextCode = { html: preset.html, css: preset.css, js: preset.js };
    setActivePreset(presetKey);
    setCode(nextCode);
    syncDraft(nextCode, presetKey);
    setSaveStatus({ text: 'Preset dimuat', isSaved: false });
    runPreview(nextCode);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code[activeLang] || '');
      setSaveStatus({ text: `Kode ${activeLang.toUpperCase()} disalin`, isSaved: true });
    } catch {
      setSaveStatus({ text: 'Gagal menyalin otomatis', isSaved: false });
    }
  };

  const handleDownload = () => {
    const bundle = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Proyek CodeNexa</title>
  <style>
${code.css || ''}
  </style>
</head>
<body>
${code.html || ''}
  <script>
${code.js || ''}
  </script>
</body>
</html>`;
    const blob = new Blob([bundle], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proyek-codenexa.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveSnippet = (e) => {
    e.preventDefault();
    savePlaygroundSnippet(snippetTitle, code);
    setSnippetTitle('');
    setSaveStatus({ text: 'Proyek tersimpan!', isSaved: true });
    setSnippets(getPlaygroundData().snippets);
  };

  const handleLoadSnippet = (snip) => {
    const nextCode = { html: snip.html, css: snip.css, js: snip.js };
    setCode(nextCode);
    setActivePreset('custom');
    syncDraft(nextCode, 'custom');
    setSaveStatus({ text: `Dimuat: ${snip.title}`, isSaved: true });
    runPreview(nextCode);
  };

  const handleDeleteSnippet = (id) => {
    setSnippets(deletePlaygroundSnippet(id));
  };

  const currentText = code[activeLang] || '';
  const lineCount = currentText.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1).join('\n');

  return (
    <>
      <BackgroundAccents />
      <Navbar />

      <main className="pg-page">
        <header className="pg-header">
          <div>
            <div className="pg-kicker">Praktik Langsung &middot; HTML, CSS &amp; JavaScript</div>
            <h1>Playground Coding</h1>
            <p className="pg-lead">
              Tulis kode di sebelah kiri, lihat pratinjau langsung dan output konsol di sebelah kanan.
            </p>
          </div>
          <span className={`pg-save-status${saveStatus.isSaved ? ' is-saved' : ''}`}>
            {saveStatus.text}
          </span>
        </header>

        <section className="pg-toolbar" aria-label="Toolbar Playground">
          <div className="pg-presets">
            <span className="pg-preset-label">Preset:</span>
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                className={`pg-preset-btn${activePreset === key ? ' active' : ''}`}
                onClick={() => handleLoadPreset(key)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="pg-actions">
            <label className="pg-autorun-toggle">
              <input
                type="checkbox"
                checked={autoRun}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAutoRun(checked);
                  if (checked) runPreview(code);
                }}
              />
              Auto-run
            </label>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                syncDraft(code, activePreset);
                runPreview(code);
              }}
            >
              Jalankan
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => handleLoadPreset(PRESETS[activePreset] ? activePreset : 'halo')}
            >
              Reset
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleCopy}>
              Salin
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleDownload}>
              Unduh HTML
            </button>
          </div>
        </section>

        <div className="pg-mobile-tabs" role="tablist" aria-label="Pilih tampilan mobile">
          {[
            { id: 'editor', label: 'Editor' },
            { id: 'preview', label: 'Preview' },
            { id: 'console', label: 'Konsol' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`pg-mobile-tab${mobileView === tab.id ? ' active' : ''}`}
              onClick={() => setMobileView(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section className="pg-workspace" data-mobile-view={mobileView}>
          <div className="pg-editor-card">
            <div className="pg-editor-top">
              <div className="pg-file-tabs" role="tablist" aria-label="Pilih bahasa kode">
                {[
                  { key: 'html', label: 'index.html' },
                  { key: 'css', label: 'style.css' },
                  { key: 'js', label: 'script.js' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`pg-file-tab${activeLang === tab.key ? ' active' : ''}`}
                    onClick={() => setActiveLang(tab.key)}
                  >
                    <span className={`pg-dot ${tab.key}`} aria-hidden="true" />
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="pg-editor-meta">{lineCount} baris</span>
            </div>

            <div className="pg-editor-body">
              <pre className="pg-gutter" ref={gutterRef} aria-hidden="true">
                {lineNumbers}
              </pre>
              <textarea
                ref={textareaRef}
                className="pg-textarea"
                spellCheck={false}
                value={currentText}
                onChange={(e) => handleCodeChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onScroll={(e) => {
                  if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
                }}
                aria-label={`Editor kode ${activeLang.toUpperCase()}`}
              />
            </div>
          </div>

          <div className="pg-output-col">
            <div className="pg-preview-card">
              <div className="pg-pane-header">
                <span className="pg-pane-title">
                  <span className="pg-live-dot" aria-hidden="true" />
                  Live Preview
                </span>
                <div className="pg-viewport-switch">
                  <button
                    type="button"
                    className={`pg-vp-btn${viewport === 'desktop' ? ' active' : ''}`}
                    onClick={() => setViewport('desktop')}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    className={`pg-vp-btn${viewport === 'mobile' ? ' active' : ''}`}
                    onClick={() => setViewport('mobile')}
                  >
                    Mobile
                  </button>
                </div>
              </div>
              <div className={`pg-preview-stage${viewport === 'mobile' ? ' is-mobile-sim' : ''}`}>
                <iframe
                  ref={iframeRef}
                  className="pg-preview-frame"
                  title="Pratinjau Kode Playground"
                  sandbox="allow-scripts"
                  srcDoc={srcDoc}
                />
              </div>
            </div>

            <div className="pg-console-card">
              <div className="pg-console-header">
                <span className="pg-console-title">
                  Konsol
                  <span className="pg-console-count">{logs.length}</span>
                </span>
                <button type="button" className="pg-console-clear" onClick={() => setLogs([])}>
                  Bersihkan
                </button>
              </div>
              <div className="pg-console-body" ref={consoleBodyRef}>
                {logs.length === 0 ? (
                  <div className="pg-log-empty">Belum ada output console.log().</div>
                ) : (
                  logs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`pg-log-line${entry.type === 'error' ? ' error' : entry.type === 'warn' ? ' warn' : ''}`}
                    >
                      {entry.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="pg-saved-section" aria-labelledby="pg-saved-title">
          <div className="pg-saved-header">
            <h2 id="pg-saved-title">Proyek Kode Tersimpan</h2>
            <form className="pg-save-form" onSubmit={handleSaveSnippet}>
              <input
                type="text"
                maxLength={48}
                placeholder="Judul proyek (mis: Kartu Profil)"
                value={snippetTitle}
                onChange={(e) => setSnippetTitle(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Simpan Proyek
              </button>
            </form>
          </div>

          <div className="pg-snippets-grid">
            {snippets.length === 0 ? (
              <div className="pg-snippet-empty">
                Belum ada proyek tersimpan. Beri judul di atas lalu klik Simpan Proyek.
              </div>
            ) : (
              snippets.map((snip) => {
                const dateStr = snip.updatedAt
                  ? new Date(snip.updatedAt).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  : '';
                return (
                  <article key={snip.id} className="pg-snippet-card">
                    <div>
                      <div className="pg-snippet-title">{snip.title}</div>
                      <div className="pg-snippet-time">{dateStr}</div>
                    </div>
                    <div className="pg-snippet-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleLoadSnippet(snip)}
                      >
                        Muat
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDeleteSnippet(snip.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>

      <Footer />
      <BottomNav />
    </>
  );
}
