import { useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { sql } from '@codemirror/lang-sql'
import { java } from '@codemirror/lang-java'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import './App.css'

const STORAGE_KEY = 'mini-playground-state-v2'
const ACCENTS = ['#89b4fa', '#fab387', '#f38ba8', '#cba6f7', '#94e2d5', '#a6e3a1', '#f38ba8', '#f9e2af']
const VIEW_MODES = ['/pen/', '/full/', '/live/', '/debug/', '/collab/', '/pres/']

const LANGUAGE_MODES = [
  {
    id: 'web',
    icon: '🌐',
    name: 'HTML/CSS/JS',
    description: 'iframe live preview',
    engine: 'Native',
    runtime: 'Browser Native',
    color: '#f38ba8',
    tabs: ['HTML', 'CSS', 'JS'],
    files: { HTML: 'index.html', CSS: 'style.css', JS: 'script.js' },
    starter: {
      HTML: '<h1>Hello, World!</h1>\n<p>Edit the code and see it live!</p>',
      CSS: 'body { font-family: system-ui, sans-serif; padding: 2rem; }\nh1 { color: #e040fb; }',
      JS: "console.log('Playground ready!');",
    },
    output: ['preview', 'console'],
  },
  {
    id: 'ts',
    icon: '🔷',
    name: 'TypeScript',
    description: 'Babel TS in browser',
    engine: 'CDN',
    runtime: 'Babel TypeScript',
    color: '#3b82f6',
    tabs: ['TS', 'CSS'],
    files: { TS: 'main.ts', CSS: 'style.css' },
    starter: {
      TS: "const root = document.getElementById('root')!\nroot.innerHTML = '<h1>TypeScript Playground</h1>'\nconsole.log('TS ready')",
      CSS: 'body { font-family: system-ui; padding: 2rem; }\nh1 { color: #3b82f6; }',
    },
    output: ['preview', 'console'],
  },
  {
    id: 'react',
    icon: '⚛️',
    name: 'React JSX',
    description: 'React CDN + Babel',
    engine: 'CDN',
    runtime: 'React 18 + Babel',
    color: '#61dafb',
    tabs: ['JSX', 'CSS'],
    files: { JSX: 'App.jsx', CSS: 'style.css' },
    starter: {
      JSX: 'function App() {\n  const [count, setCount] = React.useState(0)\n  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>\n}\nReactDOM.createRoot(document.getElementById(\'root\')).render(<App />)',
      CSS: 'body { font-family: system-ui; padding: 2rem; }\nbutton { padding: 10px 14px; }',
    },
    output: ['preview', 'console'],
  },
  {
    id: 'python',
    icon: '🐍',
    name: 'Python 3.11',
    description: 'Pyodide runtime',
    engine: 'WASM',
    runtime: 'Pyodide 3.11',
    color: '#3b82f6',
    tabs: ['PY'],
    files: { PY: 'main.py' },
    starter: {
      PY: 'import math\n\nprimes = [x for x in range(2, 50) if all(x % d for d in range(2, int(math.sqrt(x)) + 1))]\nprint("Primes under 50:", primes)\nprint("Count:", len(primes))',
    },
    output: ['terminal'],
  },
  {
    id: 'cpp',
    icon: '⚙️',
    name: 'C / C++',
    description: 'Piston API compile',
    engine: 'Remote',
    runtime: 'GCC / G++',
    color: '#fab387',
    tabs: ['CPP'],
    files: { CPP: 'main.cpp' },
    starter: {
      CPP: '#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n    std::vector<int> data = {5,2,8,1,9,3};\n    std::sort(data.begin(), data.end());\n    for (auto n : data) std::cout << n << " ";\n    std::cout << "\\nHello from C++17!\\n";\n    return 0;\n}',
    },
    output: ['terminal'],
  },
  {
    id: 'java',
    icon: '☕',
    name: 'Java',
    description: 'Piston API compile',
    engine: 'Remote',
    runtime: 'OpenJDK',
    color: '#f89820',
    tabs: ['JAVA'],
    files: { JAVA: 'Main.java' },
    starter: {
      JAVA: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    List<Integer> nums = Arrays.asList(1,2,3,4,5,6,7,8,9,10);\n    int sum = nums.stream().filter(n -> n % 2 == 0).mapToInt(Integer::intValue).sum();\n    System.out.println("Sum of evens: " + sum);\n  }\n}',
    },
    output: ['terminal'],
  },
  {
    id: 'sql',
    icon: '🗄️',
    name: 'SQL',
    description: 'SQLite via sql.js',
    engine: 'WASM',
    runtime: 'SQLite 3 (sql.js)',
    color: '#336791',
    tabs: ['SCHEMA', 'QUERY'],
    files: { SCHEMA: 'schema.sql', QUERY: 'query.sql' },
    starter: {
      SCHEMA: "CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL, stock INTEGER);\nINSERT INTO products VALUES\n(1,'Laptop','Electronics',999.99,15),\n(2,'Phone','Electronics',699.99,42),\n(3,'Desk','Furniture',349.99,8),\n(4,'Chair','Furniture',199.99,23);",
      QUERY: 'SELECT category, COUNT(*) AS items, ROUND(AVG(price), 2) AS avg_price, SUM(stock) AS total_stock\nFROM products\nGROUP BY category\nORDER BY avg_price DESC;',
    },
    output: ['table', 'console'],
  },
]

const THEME_VARS = {
  dark: { '--bg': '#0e0e10', '--surface': '#181820', '--overlay': '#14141c', '--mantle': '#111118', '--text': '#cdd6f4', '--muted': '#a6adc8', '--dim': '#6c7086', '--faint': '#45475a', '--border': '#2a2a3a' },
  light: { '--bg': '#f8f8f2', '--surface': '#ececec', '--overlay': '#f2f2f6', '--mantle': '#e7e7ef', '--text': '#383a42', '--muted': '#5c6270', '--dim': '#8a8fa0', '--faint': '#a7aab7', '--border': '#d0d0d8' },
  mocha: { '--bg': '#0e0e10', '--surface': '#181820', '--overlay': '#14141c', '--mantle': '#111118', '--text': '#cdd6f4', '--muted': '#a6adc8', '--dim': '#6c7086', '--faint': '#45475a', '--border': '#2a2a3a' },
  dracula: { '--bg': '#282a36', '--surface': '#21222c', '--overlay': '#1f2029', '--mantle': '#1b1c24', '--text': '#f8f8f2', '--muted': '#c8c8d1', '--dim': '#8b90a9', '--faint': '#72788e', '--border': '#3a3c4c' },
  onedark: { '--bg': '#282c34', '--surface': '#21252b', '--overlay': '#1e2228', '--mantle': '#1a1d23', '--text': '#abb2bf', '--muted': '#98a1af', '--dim': '#7b838f', '--faint': '#5f6670', '--border': '#343b45' },
}

const safeJs = (code) => code.replace(/<\/script>/gi, '<\\/script>')
const getModeById = (id) => LANGUAGE_MODES.find((mode) => mode.id === id) ?? LANGUAGE_MODES[0]
const buildInitialCodes = () => LANGUAGE_MODES.reduce((acc, mode) => ({ ...acc, [mode.id]: mode.starter }), {})

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const script = document.createElement('script')
    script.src = src
    script.onload = () => resolve()
    script.onerror = reject
    document.body.appendChild(script)
  })

function App() {
  const [modeId, setModeId] = useState('web')
  const currentMode = useMemo(() => getModeById(modeId), [modeId])
  const [activeTab, setActiveTab] = useState(currentMode.tabs[0])
  const [codes, setCodes] = useState(buildInitialCodes())
  const [isLanguageModalOpen, setLanguageModalOpen] = useState(false)
  const [languageSearch, setLanguageSearch] = useState('')
  const [autoUpdate, setAutoUpdate] = useState(true)
  const [autoSave, setAutoSave] = useState(true)
  const [formatOnSave, setFormatOnSave] = useState(false)
  const [showSpacing, setShowSpacing] = useState(false)
  const [verticalLayout, setVerticalLayout] = useState(false)
  const [theme, setTheme] = useState('mocha')
  const [fontSize, setFontSize] = useState(13)
  const [delayMs, setDelayMs] = useState(1500)
  const [accent, setAccent] = useState(ACCENTS[0])
  const [viewMode, setViewMode] = useState('/full/')
  const [panelMode, setPanelMode] = useState('split')
  const [isSettingsOpen, setSettingsOpen] = useState(false)
  const [showCompiledModal, setShowCompiledModal] = useState(false)
  const [consoleOpen, setConsoleOpen] = useState(true)
  const [wordWrap, setWordWrap] = useState(true)
  const [outputTab, setOutputTab] = useState('preview')
  const [compiledDoc, setCompiledDoc] = useState('')
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 })
  const [logs, setLogs] = useState([])
  const [terminalLines, setTerminalLines] = useState([])
  const [runtimeState, setRuntimeState] = useState({ python: 'not_loaded', sql: 'not_loaded' })
  const [sqlTable, setSqlTable] = useState(null)
  const [errors, setErrors] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [statusMessage, setStatusMessage] = useState('Playground ready!')
  const [statusKind, setStatusKind] = useState('ok')
  const runTimerRef = useRef(null)
  const refreshSpinRef = useRef(0)
  const pyodideRef = useRef(null)
  const sqlRef = useRef(null)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      setCodes(parsed.codes ?? buildInitialCodes())
      setModeId(parsed.modeId ?? 'web')
      setActiveTab(parsed.activeTab ?? 'HTML')
      setAutoUpdate(parsed.autoUpdate ?? true)
      setAutoSave(parsed.autoSave ?? true)
      setFormatOnSave(parsed.formatOnSave ?? false)
      setShowSpacing(parsed.showSpacing ?? false)
      setVerticalLayout(parsed.verticalLayout ?? false)
      setTheme(parsed.theme ?? 'mocha')
      setFontSize(parsed.fontSize ?? 13)
      setDelayMs(parsed.delayMs ?? 1500)
      setAccent(parsed.accent ?? ACCENTS[0])
      setViewMode(parsed.viewMode ?? '/full/')
      setPanelMode(parsed.panelMode ?? 'split')
      setConsoleOpen(parsed.consoleOpen ?? true)
      setWordWrap(parsed.wordWrap ?? true)
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    if (!autoSave) return
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        codes,
        modeId,
        activeTab,
        autoUpdate,
        autoSave,
        formatOnSave,
        showSpacing,
        verticalLayout,
        theme,
        fontSize,
        delayMs,
        accent,
        viewMode,
        panelMode,
        consoleOpen,
        wordWrap,
      }),
    )
  }, [codes, modeId, activeTab, autoUpdate, autoSave, formatOnSave, showSpacing, verticalLayout, theme, fontSize, delayMs, accent, viewMode, panelMode, consoleOpen, wordWrap])

  useEffect(() => {
    const receiveMessage = (event) => {
      if (!event.data || event.data.type !== 'PLAYGROUND_LOG') return
      const entry = { level: event.data.level, text: event.data.args.join(' ') }
      setLogs((prev) => [...prev.slice(-99), entry])
      if (event.data.level === 'error') {
        setErrors((prev) => prev + 1)
        setStatusMessage(entry.text)
        setStatusKind('err')
      }
    }
    window.addEventListener('message', receiveMessage)
    return () => window.removeEventListener('message', receiveMessage)
  }, [])

  const langExtensions = useMemo(
    () => ({
      HTML: [html()],
      CSS: [css()],
      JS: [javascript()],
      TS: [javascript({ typescript: true })],
      JSX: [javascript({ jsx: true })],
      PY: [python()],
      CPP: [cpp()],
      JAVA: [java()],
      SCHEMA: [sql()],
      QUERY: [sql()],
    }),
    [],
  )

  const editorExt = useMemo(
    () => (wordWrap ? [...(langExtensions[activeTab] ?? []), EditorView.lineWrapping] : (langExtensions[activeTab] ?? [])),
    [activeTab, langExtensions, wordWrap],
  )

  const buildWebDoc = () => `<!doctype html><html><head><style>${codes.web.CSS}${showSpacing ? '\n* { outline: 1px dashed #00000022; }' : ''}</style></head><body>${codes.web.HTML}
  <script>const send=(l,a)=>parent.postMessage({type:'PLAYGROUND_LOG',level:l,args:a},'*');['log','warn','error','info'].forEach((l)=>{const o=console[l];console[l]=(...a)=>{send(l,a.map(v=>typeof v==='string'?v:JSON.stringify(v)));o(...a)}});window.addEventListener('error',(e)=>send('error',[e.message]));</script>
  <script>${safeJs(codes.web.JS)}</script></body></html>`

  const buildTsDoc = () => `<!doctype html><html><head><style>${codes.ts.CSS}</style></head><body><div id="root"></div><script src="https://unpkg.com/@babel/standalone/babel.min.js"></script><script type="text/babel" data-presets="typescript">${safeJs(codes.ts.TS)}</script></body></html>`
  const buildReactDoc = () => `<!doctype html><html><head><style>${codes.react.CSS}</style></head><body><div id="root"></div><script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script><script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script><script src="https://unpkg.com/@babel/standalone/babel.min.js"></script><script type="text/babel" data-presets="react">${safeJs(codes.react.JSX)}</script></body></html>`

  const writeTerminal = (line, type = 'stdout') => setTerminalLines((prev) => [...prev.slice(-199), { line, type }])

  const runVisualDoc = (doc) => {
    if (runTimerRef.current) clearTimeout(runTimerRef.current)
    setIsRunning(true)
    setErrors(0)
    setStatusMessage('Updating...')
    setStatusKind('warn')
    setCompiledDoc(doc)
    runTimerRef.current = setTimeout(() => {
      setIsRunning(false)
      setStatusMessage('Playground ready!')
      setStatusKind('ok')
    }, 450)
  }

  const ensurePyodide = async () => {
    if (pyodideRef.current) return pyodideRef.current
    setRuntimeState((prev) => ({ ...prev, python: 'loading' }))
    await loadScript('https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js')
    pyodideRef.current = await window.loadPyodide()
    setRuntimeState((prev) => ({ ...prev, python: 'loaded' }))
    return pyodideRef.current
  }

  const ensureSqlJs = async () => {
    if (sqlRef.current) return sqlRef.current
    setRuntimeState((prev) => ({ ...prev, sql: 'loading' }))
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.js')
    sqlRef.current = await window.initSqlJs({ locateFile: () => 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.wasm' })
    setRuntimeState((prev) => ({ ...prev, sql: 'loaded' }))
    return sqlRef.current
  }

  const runTerminalLanguage = async (lang, source) => {
    setTerminalLines([])
    writeTerminal(`>>> run ${currentMode.files[currentMode.tabs[0]]}`, 'prompt')
    setIsRunning(true)
    try {
      const compilerByLanguage = {
        cpp: 'gcc-head',
        java: 'openjdk-jdk-head',
      }
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: source,
          compiler: compilerByLanguage[lang] ?? 'gcc-head',
          options: lang === 'cpp' ? 'warning,gnu++17' : 'warning',
          save: false,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.message || `Compiler request failed (${response.status})`)
      }

      const compileOut = data.compiler_output || ''
      const compileErr = data.compiler_error || ''
      const runOut = data.program_output || ''
      const runErr = data.program_error || ''
      const exitCode = Number.isFinite(data.status) ? data.status : 0

      if (compileOut.trim()) writeTerminal(compileOut, 'system')
      if (compileErr.trim()) writeTerminal(compileErr, 'stderr')
      if (runOut.trim()) writeTerminal(runOut, 'stdout')
      if (runErr.trim()) writeTerminal(runErr, 'stderr')
      if (!compileOut.trim() && !compileErr.trim() && !runOut.trim() && !runErr.trim()) {
        writeTerminal('No stdout produced. Program ran successfully but printed nothing.', 'system')
      }

      writeTerminal(`Process exited with code ${exitCode}`, exitCode ? 'exit_err' : 'exit_ok')
      setStatusMessage(exitCode ? 'Execution failed' : 'Ran successfully')
      setStatusKind(exitCode ? 'err' : 'ok')
    } catch (error) {
      writeTerminal(String(error), 'stderr')
      setStatusMessage('Runtime request failed')
      setStatusKind('err')
    } finally {
      setIsRunning(false)
    }
  }

  const runCurrent = async () => {
    setErrors(0)
    setLogs([])
    setSqlTable(null)
    if (modeId === 'web') runVisualDoc(buildWebDoc())
    else if (modeId === 'ts') runVisualDoc(buildTsDoc())
    else if (modeId === 'react') runVisualDoc(buildReactDoc())
    else if (modeId === 'python') {
      setIsRunning(true)
      setTerminalLines([])
      try {
        const pyodide = await ensurePyodide()
        let stdout = ''
        pyodide.setStdout({ batched: (value) => { stdout += `${value}\n` } })
        pyodide.setStderr({ batched: (value) => writeTerminal(value, 'stderr') })
        await pyodide.runPythonAsync(codes.python.PY)
        stdout.split('\n').filter(Boolean).forEach((line) => writeTerminal(line, 'stdout'))
        writeTerminal('Process exited with code 0', 'exit_ok')
        setStatusMessage('Python run complete')
        setStatusKind('ok')
      } catch (error) {
        writeTerminal(String(error), 'stderr')
        setStatusMessage('Python runtime error')
        setStatusKind('err')
      } finally {
        setIsRunning(false)
      }
    } else if (modeId === 'sql') {
      setIsRunning(true)
      setOutputTab('table')
      try {
        const SQL = await ensureSqlJs()
        const db = new SQL.Database()
        db.run(codes.sql.SCHEMA)
        const result = db.exec(codes.sql.QUERY)[0]
        setSqlTable(result ?? { columns: [], values: [] })
        writeTerminal('-- SQL executed successfully', 'system')
        setStatusMessage('SQL query complete')
        setStatusKind('ok')
      } catch (error) {
        writeTerminal(String(error), 'stderr')
        setStatusMessage('SQL error')
        setStatusKind('err')
      } finally {
        setIsRunning(false)
      }
    } else if (modeId === 'cpp') runTerminalLanguage('cpp', codes.cpp.CPP)
    else if (modeId === 'java') runTerminalLanguage('java', codes.java.JAVA)
  }

  useEffect(() => {
    setActiveTab(currentMode.tabs[0])
    setOutputTab(currentMode.output[0])
  }, [modeId, currentMode.output, currentMode.tabs])

  useEffect(() => {
    if (!autoUpdate || !['web', 'ts', 'react'].includes(modeId)) return
    const timer = setTimeout(runCurrent, delayMs)
    return () => clearTimeout(timer)
  }, [codes, autoUpdate, delayMs, modeId])

  useEffect(() => {
    runCurrent()
    return () => clearTimeout(runTimerRef.current)
  }, [])

  const handleSave = () => {
    if (formatOnSave) {
      setCodes((prev) => ({ ...prev, [modeId]: Object.fromEntries(Object.entries(prev[modeId]).map(([k, v]) => [k, v.trimEnd()])) }))
    }
    setStatusMessage('Saved!')
    setStatusKind('ok')
    setTimeout(() => setStatusMessage('Playground ready!'), 1200)
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      const isMod = event.ctrlKey || event.metaKey
      if (isMod && event.key === 'Enter') { event.preventDefault(); runCurrent() }
      else if (isMod && event.key.toLowerCase() === 's') { event.preventDefault(); handleSave() }
      else if (isMod && event.key === ',') { event.preventDefault(); setSettingsOpen((prev) => !prev) }
      else if (isMod && event.key === '`') { event.preventDefault(); setConsoleOpen((prev) => !prev) }
      else if (isMod && event.key.toLowerCase() === 'l') { event.preventDefault(); setLanguageModalOpen(true) }
      else if (isMod && event.key.toLowerCase() === 'w') { event.preventDefault(); setWordWrap((prev) => !prev) }
      else if (event.key === 'Escape') { setSettingsOpen(false); setShowCompiledModal(false); setLanguageModalOpen(false) }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const classes = ['app-shell', verticalLayout || panelMode === 'stacked' ? 'stacked' : '', `mode-${panelMode}`].join(' ')
  const statusClass = statusKind === 'err' ? 'status-msg err' : statusKind === 'warn' ? 'status-msg warn' : 'status-msg ok'
  const runtimeBadge = modeId === 'python' ? `Python: ${runtimeState.python}` : modeId === 'sql' ? `SQL: ${runtimeState.sql}` : currentMode.runtime
  const filteredModes = LANGUAGE_MODES.filter((mode) => `${mode.name} ${mode.description}`.toLowerCase().includes(languageSearch.toLowerCase()))

  return (
    <div className={classes} style={{ '--accent': accent, ...THEME_VARS[theme] }}>
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <header className="topbar">
        <div className="logo"><span className="logo-icon">{'<>'}</span> Mini Playground</div>
        <button className="language-btn" onClick={() => setLanguageModalOpen(true)}>{currentMode.icon} {currentMode.name}</button>
        <nav className="tabs">
          {currentMode.tabs.map((tab) => (
            <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>
          ))}
        </nav>
        <div className="actions">
          <select value={viewMode} onChange={(e) => setViewMode(e.target.value)} aria-label="View mode">
            {VIEW_MODES.map((mode) => (<option key={mode} value={mode}>{mode}</option>))}
          </select>
          <select value={panelMode} onChange={(e) => setPanelMode(e.target.value)} aria-label="Panel mode">
            <option value="split">Split</option>
            <option value="stacked">Stacked</option>
            <option value="editor">Editor only</option>
            <option value="preview">Preview only</option>
          </select>
          <button className={`run ${isRunning ? 'running' : ''}`} onClick={runCurrent}>Run</button>
          <button className="save-btn" onClick={handleSave}>Save</button>
          <button className={`gear ${isSettingsOpen ? 'open' : ''}`} onClick={() => setSettingsOpen((prev) => !prev)}>⚙</button>
        </div>
      </header>

      <main className="workspace">
        {panelMode !== 'preview' && (
          <section className={`editor-pane ${showSpacing ? 'spacing' : ''}`}>
            <div className="pane-header">
              <span className="lang-dot" style={{ backgroundColor: currentMode.color }} />
              <span>{currentMode.files[activeTab]}</span>
              <button className="sub-btn" onClick={() => setWordWrap((prev) => !prev)}>{wordWrap ? 'wrap on' : 'wrap off'}</button>
            </div>
            <CodeMirror
              value={codes[modeId][activeTab]}
              height="100%"
              theme={theme === 'light' ? 'light' : oneDark}
              extensions={editorExt}
              basicSetup={{ lineNumbers: true, bracketMatching: true, foldGutter: true }}
              style={{ fontSize: `${fontSize}px` }}
              onUpdate={(update) => {
                if (!update.selectionSet) return
                const pos = update.state.selection.main.head
                const line = update.state.doc.lineAt(pos)
                setCursorInfo({ line: line.number, col: pos - line.from + 1 })
              }}
              onChange={(value) => setCodes((prev) => ({ ...prev, [modeId]: { ...prev[modeId], [activeTab]: value } }))}
            />
          </section>
        )}
        {panelMode !== 'editor' && (
          <section className="preview-pane">
            <div className="pane-header">
              <span className="live-dot" />
              <span className="preview-url">https://playground.local{viewMode}</span>
              <button className="sub-btn" onClick={() => { refreshSpinRef.current += 1; runCurrent() }}><span className="refresh" key={refreshSpinRef.current}>↺</span></button>
            </div>
            <div className="output-tabs">
              {currentMode.output.map((tab) => (
                <button key={tab} className={outputTab === tab ? 'active' : ''} onClick={() => setOutputTab(tab)}>{tab}</button>
              ))}
              <span className="runtime-badge">{runtimeBadge}</span>
            </div>
            {outputTab === 'preview' && <iframe className="preview-frame" srcDoc={compiledDoc} sandbox="allow-scripts" title="Live preview" />}
            {outputTab === 'console' && (
              <div className="console-list pane-fill">
                {logs.length === 0 && <div className="sys">{'>> No console output yet'}</div>}
                {logs.map((log, idx) => (<div key={`${idx}-${log.text}`} className={`line ${log.level}`}>{log.level === 'warn' ? '⚠ ' : log.level === 'error' ? '✖ ' : '>> '}{log.text}</div>))}
              </div>
            )}
            {outputTab === 'terminal' && (
              <div className="console-list pane-fill">
                {terminalLines.length === 0 && <div className="sys">{'>> Run to execute code'}</div>}
                {terminalLines.map((entry, idx) => (<div key={`${idx}-${entry.line}`} className={`line ${entry.type}`}>{entry.line}</div>))}
              </div>
            )}
            {outputTab === 'table' && (
              <div className="table-wrap pane-fill">
                {!sqlTable && <div className="sys">{'>> Run SQL to see results'}</div>}
                {sqlTable && (
                  <table>
                    <thead><tr>{sqlTable.columns.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                    <tbody>{sqlTable.values.map((row, i) => (<tr key={i}>{row.map((cell, c) => <td key={`${i}-${c}`}>{String(cell)}</td>)}</tr>))}</tbody>
                  </table>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <section className={`console-drawer ${consoleOpen ? 'open' : ''}`}>
        <div className="console-head"><strong>Console / Terminal</strong><button className="sub-btn" onClick={() => { setLogs([]); setTerminalLines([]) }}>Clear</button></div>
        <div className="console-list">
          {terminalLines.length === 0 && logs.length === 0 && <div className="sys">{'>> Playground ready!'}</div>}
          {terminalLines.map((entry, idx) => (<div key={`t-${idx}-${entry.line}`} className={`line ${entry.type}`}>{entry.line}</div>))}
          {logs.map((log, idx) => (<div key={`l-${idx}-${log.text}`} className={`line ${log.level}`}>{log.level === 'warn' ? '⚠ ' : log.level === 'error' ? '✖ ' : '>> '}{log.text}</div>))}
        </div>
      </section>

      <footer className="status-bar">
        <div className="status-left">
          <button className={consoleOpen ? 'status-link active' : 'status-link'} onClick={() => setConsoleOpen((prev) => !prev)}>Console ({logs.length + terminalLines.length})</button>
          <button className="status-link" onClick={() => setShowCompiledModal(true)}>Output</button>
          <span className={errors ? 'error-badge' : 'ok-badge'}>Errors: {errors}</span>
          <span>{runtimeBadge}</span>
        </div>
        <div className={statusClass}>{statusMessage}</div>
        <div className="status-right">
          <span>Line {cursorInfo.line} : Col {cursorInfo.col}</span>
          <span className="lang-pill" style={{ borderColor: currentMode.color, color: currentMode.color }}>{currentMode.name}</span>
          <span>{viewMode}</span>
        </div>
      </footer>

      <aside className={`settings-panel ${isSettingsOpen ? 'open' : ''}`}>
        <h3>Settings</h3>
        <label><input type="checkbox" checked={autoUpdate} onChange={(e) => setAutoUpdate(e.target.checked)} /> Auto Update</label>
        <label><input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} /> Auto Save</label>
        <label><input type="checkbox" checked={formatOnSave} onChange={(e) => setFormatOnSave(e.target.checked)} /> Format on Save</label>
        <label><input type="checkbox" checked={showSpacing} onChange={(e) => setShowSpacing(e.target.checked)} /> Show Spacing</label>
        <label><input type="checkbox" checked={verticalLayout} onChange={(e) => setVerticalLayout(e.target.checked)} /> Vertical Layout</label>
        <label><input type="checkbox" checked={wordWrap} onChange={(e) => setWordWrap(e.target.checked)} /> Word Wrap</label>
        <label>Update Delay: {(delayMs / 1000).toFixed(1)}s<input type="range" min="500" max="3000" step="100" value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} /></label>
        <label>Font Size: {fontSize}px<input type="range" min="10" max="20" step="1" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} /></label>
        <label>Theme<select value={theme} onChange={(e) => setTheme(e.target.value)}><option value="dark">Dark</option><option value="light">Light</option><option value="mocha">Mocha</option><option value="dracula">Dracula</option><option value="onedark">One Dark</option></select></label>
        <div className="swatches">
          {ACCENTS.map((color) => (
            <button key={color} className={accent === color ? 'swatch active' : 'swatch'} style={{ backgroundColor: color }} onClick={() => setAccent(color)} aria-label={`Select ${color}`} />
          ))}
        </div>
      </aside>
      {isSettingsOpen && <div className="backdrop" onClick={() => setSettingsOpen(false)} />}

      {isLanguageModalOpen && (
        <div className="modal-wrap" onClick={() => setLanguageModalOpen(false)}>
          <article className="modal language-modal" onClick={(e) => e.stopPropagation()}>
            <h4>Choose Language</h4>
            <input className="search-input" placeholder="Search language or framework..." value={languageSearch} onChange={(e) => setLanguageSearch(e.target.value)} />
            <div className="lang-grid">
              {filteredModes.map((mode) => (
                <button key={mode.id} className={mode.id === modeId ? 'lang-card active' : 'lang-card'} onClick={() => { setModeId(mode.id); setLanguageModalOpen(false) }}>
                  <div className="emoji">{mode.icon}</div>
                  <strong>{mode.name}</strong>
                  <small>{mode.description}</small>
                  <span className="engine">{mode.engine}</span>
                </button>
              ))}
            </div>
          </article>
        </div>
      )}

      {showCompiledModal && (
        <div className="modal-wrap" onClick={() => setShowCompiledModal(false)}>
          <article className="modal" onClick={(e) => e.stopPropagation()}>
            <h4>Output</h4>
            <pre>{compiledDoc || terminalLines.map((line) => line.line).join('\n')}</pre>
            <button onClick={() => setShowCompiledModal(false)}>Close</button>
          </article>
        </div>
      )}
    </div>
  )
}

export default App
