# ⬡ Mini Playground

> **A polyglot, browser-based interactive coding environment** — write, run, and preview code in 10+ languages without leaving your browser.

![Version](https://img.shields.io/badge/version-1.0.0-cba6f7?style=flat-square)
![Languages](https://img.shields.io/badge/languages-10+-a6e3a1?style=flat-square)
![Runtime](https://img.shields.io/badge/runtime-WASM%20powered-89b4fa?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-f9e2af?style=flat-square)

---

## ✨ What Is Mini Playground?

Mini Playground is a **fully browser-based, zero-install coding environment** inspired by CodePen, StackBlitz, and LiveCodes — but extended to support compiled languages like Python, C/C++, Java, and SQL alongside the full web stack.

Write code. Hit **▶ Run**. See results instantly.

No backend. No setup. No waiting.

---

## 🌍 Supported Languages & Frameworks

| Language | Engine | Output |
|---|---|---|
| 🌐 HTML / CSS / JS | Native iframe | Live visual preview |
| 🔷 TypeScript | Babel + TS preset | Live visual preview |
| ⚛️ React (JSX) | Babel + React 18 CDN | Live component render |
| 💚 Vue SFC | `@vue/compiler-dom` CDN | Live component render |
| 🔥 Svelte | Svelte compiler CDN | Live component render |
| 🌊 Tailwind CSS | Tailwind CDN Play | Live visual preview |
| 🐍 Python 3.11 | Pyodide WASM | Terminal output |
| ⚙️ C / C++ | Wandbox API / Emscripten | Terminal output |
| ☕ Java | Compiler Explorer API | Terminal output |
| 🗄️ SQL | sql.js (SQLite WASM) | Interactive table + console |

---

## 🚀 Getting Started

### Prerequisites

```bash
node >= 18.0.0
npm  >= 9.0.0
```

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mini-playground.git
cd mini-playground

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5174](http://localhost:5174) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🏗️ Project Structure

```
mini-playground/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header/
│   │   │   ├── Header.jsx
│   │   │   ├── TabBar.jsx
│   │   │   └── ActionButtons.jsx
│   │   ├── Editor/
│   │   │   ├── CodeEditor.jsx        ← CodeMirror 6 wrapper
│   │   │   ├── LineNumbers.jsx
│   │   │   └── SyntaxHighlighter.js
│   │   ├── Output/
│   │   │   ├── OutputPane.jsx        ← Switches between modes
│   │   │   ├── PreviewFrame.jsx      ← iframe sandbox
│   │   │   ├── Terminal.jsx          ← Python/C++/Java output
│   │   │   └── SqlTable.jsx          ← SQL result renderer
│   │   ├── Settings/
│   │   │   └── SettingsPanel.jsx
│   │   ├── LanguagePicker/
│   │   │   └── LanguageModal.jsx
│   │   └── StatusBar/
│   │       └── StatusBar.jsx
│   ├── engines/
│   │   ├── web.js                    ← HTML/CSS/JS iframe builder
│   │   ├── typescript.js             ← Babel TS transpiler
│   │   ├── react.js                  ← Babel JSX + React CDN
│   │   ├── vue.js                    ← Vue compiler
│   │   ├── svelte.js                 ← Svelte compiler
│   │   ├── python.js                 ← Pyodide loader & runner
│   │   ├── cpp.js                    ← Wandbox API client
│   │   ├── java.js                   ← Compiler Explorer client
│   │   └── sql.js                    ← sql.js engine
│   ├── hooks/
│   │   ├── useEditor.js
│   │   ├── useRuntime.js
│   │   └── useStorage.js
│   ├── store/
│   │   └── playgroundStore.js        ← Zustand global state
│   ├── themes/
│   │   ├── dark.css
│   │   ├── light.css
│   │   ├── dracula.css
│   │   └── onedark.css
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 🎨 Design System

Mini Playground uses a custom **Catppuccin Mocha-inspired** design system with full light/dark/Dracula/One Dark theme support.

### Color Tokens

```css
/* Core surfaces */
--bg-base:     #0e0e10   /* Editor background */
--bg-surface:  #181820   /* Header, status bar */
--bg-overlay:  #14141c   /* Settings panel */

/* Accents */
--accent:      #cba6f7   /* Purple — primary accent */
--green:       #a6e3a1   /* Success, run button */
--blue:        #89b4fa   /* Info, URLs, save */
--yellow:      #f9e2af   /* Warnings, JS */
--red:         #f38ba8   /* Errors, HTML */
--cyan:        #94e2d5   /* Hover states */
```

### Typography

| Context | Font | Size |
|---|---|---|
| UI Chrome | DM Sans | 12–13px |
| Code Editor | JetBrains Mono | 13px (adjustable) |
| Logo | Sora | 14px, weight 600 |
| Terminal | JetBrains Mono | 12px |

---

## ⚙️ Features

### Editor
- ✅ Multi-tab code editor (HTML / CSS / JS and language-specific tabs)
- ✅ Syntax highlighting for all 10 languages
- ✅ Line numbers with active line highlight
- ✅ Auto-close brackets, quotes, and HTML tags
- ✅ Tab key inserts spaces (2sp web, 4sp compiled)
- ✅ Word wrap toggle
- ✅ Adjustable font size (10–20px via settings slider)
- ✅ Emmet abbreviations for HTML/CSS

### Execution
- ✅ Live auto-update with configurable delay (0–3s)
- ✅ Manual **▶ Run** button with pulse animation
- ✅ Lazy-loads heavy runtimes (Pyodide, sql.js) on first use
- ✅ Runtime caching in IndexedDB (instant subsequent loads)
- ✅ Console output capture via `postMessage` for web languages
- ✅ Full stdout/stderr capture for Python, C++, Java

### Output
- ✅ **Visual Preview** — live iframe sandbox for web languages
- ✅ **Terminal** — styled dark terminal for compiled languages
- ✅ **SQL Table View** — sortable, exportable results table
- ✅ CSV and JSON export for SQL results
- ✅ Exit code display for C/C++/Java

### Settings Panel
- ✅ Auto Update / Auto Save toggles
- ✅ Format on Save
- ✅ Vertical / horizontal layout switch
- ✅ Theme selector (Dark, Light, Dracula, One Dark)
- ✅ Accent color picker (8 swatches)
- ✅ Compiler options (GCC/Clang, C++ standard, optimization level)
- ✅ Runtime lazy-load & cache toggles

### Developer UX
- ✅ Auto-save to `localStorage` on every keystroke
- ✅ Restore last session on page load
- ✅ Language picker modal with search
- ✅ Runtime loading progress bar
- ✅ Cursor position in status bar (Line : Col)
- ✅ Error count badge with inline editor underlines

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Enter` | Run code |
| `Ctrl + S` | Save to localStorage |
| `Ctrl + ,` | Toggle settings panel |
| `Ctrl + \`` | Toggle console/terminal |
| `Ctrl + L` | Open language picker |
| `Ctrl + /` | Toggle line comment |
| `Ctrl + D` | Duplicate line |
| `Ctrl + Shift + K` | Delete line |
| `Alt + ↑ / ↓` | Move line up/down |
| `Tab` | Indent (2sp or 4sp) |
| `Shift + Tab` | Unindent |
| `Escape` | Close modal/settings |

---

## 🔧 Runtime Engines

### Python — Pyodide
```
Runtime:  Pyodide 0.24.1 (CPython 3.11 compiled to WASM)
Size:     ~8 MB (CDN, cached in IndexedDB)
Supports: numpy, pandas, matplotlib, and all Pyodide packages
Load:     Lazy — loads only when Python tab is first run
```

### C / C++ — Wandbox API
```
Compiler: GCC 13 / Clang 16
API:      POST https://wandbox.org/api/compile.json
Flags:    -Wall, -O2, -std=c++17 (configurable in settings)
Offline:  Falls back to Emscripten WASM if API unavailable
```

### Java — Compiler Explorer
```
Runtime:  OpenJDK 21
API:      Compiler Explorer REST API
Auto-wrap: Wraps bare code in public class Main { public static void main() }
```

### SQL — sql.js
```
Engine:   SQLite 3 compiled to WASM via sql.js 1.10.2
Flow:     Run schema.sql → Run query.sql → Render ResultSet as table
Size:     ~1.2 MB (CDN, fast load)
```

---

## 🌈 Themes

| Theme | Preview |
|---|---|
| **Dark** (default) | Catppuccin Mocha-inspired, deep purple accents |
| **Light** | Clean white, muted grays, purple accents |
| **Dracula** | Classic Dracula purple/cyan palette |
| **One Dark** | Atom One Dark with warm accents |

Switch themes instantly via the **Settings panel → Theme** dropdown.

---

## 📱 Responsive Breakpoints

| Viewport | Layout |
|---|---|
| > 1400px | Full 50/50 split, all controls visible |
| 900–1400px | Compact header, language icon only |
| < 900px | Stacked layout (editor top, output bottom) |
| < 600px | Tab icons only, Save button hidden |
| < 400px | Single panel, floating ▶ Run button |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Editor | CodeMirror 6 |
| Python | Pyodide 0.24 |
| C/C++ | Wandbox REST API |
| Java | Compiler Explorer API |
| SQL | sql.js 1.10 (SQLite WASM) |
| TypeScript | @babel/standalone |
| React mode | Babel + React CDN |
| Vue mode | @vue/compiler-dom |
| Svelte mode | Svelte compiler CDN |
| Tailwind mode | Tailwind CDN Play |
| State | Zustand |
| Storage | localStorage + IndexedDB |
| Styling | CSS custom properties + DM Sans + JetBrains Mono |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

```bash
# Fork the repo, then:
git checkout -b feature/your-feature-name
npm install
npm run dev

# Make your changes, then:
npm run lint
npm run test
git commit -m "feat: your feature description"
git push origin feature/your-feature-name
# Open a Pull Request
```

### Contribution Ideas
- 🌐 Add more languages (Go, Rust, Ruby, PHP...)
- 🎨 New themes
- 🔌 Plugin system for custom languages
- 📤 Share/export snippets (URL encoding)
- 👥 Collaborative editing (WebRTC)
- 📦 npm package import support

---

## 📋 Roadmap

- [ ] **v1.1** — URL-based snippet sharing (base64 encoded)
- [ ] **v1.2** — Go and Rust support via WASM
- [ ] **v1.3** — File system support (multiple files, folders)
- [ ] **v1.4** — npm CDN imports (via esm.sh)
- [ ] **v1.5** — Collaborative editing mode
- [ ] **v2.0** — VS Code extension integration

---

## 📄 License

MIT © 2026 Mini Playground

Permission is hereby granted, free of charge, to any person obtaining a copy of this software to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.

---

## 🙏 Acknowledgements

- [Pyodide](https://pyodide.org) — Python in the browser via WASM
- [CodeMirror 6](https://codemirror.net) — Extensible code editor
- [sql.js](https://sql.js.org) — SQLite compiled to WASM
- [Wandbox](https://wandbox.org) — Online C/C++ compiler API
- [Catppuccin](https://catppuccin.com) — Color palette inspiration
- [Vite](https://vitejs.dev) — Lightning fast build tool

---

<div align="center">

**Built with ❤️ for developers who love writing code**

[⬡ Live Demo](https://mini-playground.dev) · [🐛 Report Bug](https://github.com/yourusername/mini-playground/issues) · [💡 Request Feature](https://github.com/yourusername/mini-playground/issues)

</div>