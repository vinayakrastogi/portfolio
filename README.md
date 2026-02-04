Terminal-style portfolio

Files:
- index.html — single-page site
- styles.css — styles
- script.js — command parser, fake filesystem, CLI interactions

How to run:
1. Open `index.html` in your browser (double-click or `open index.html`).
2. Click the terminal area to ensure focus, then type commands.

Implemented commands:
- `help`, `whoami`, `ls`, `cd <dir>`, `cat <file>`, `projects`, `skills`, `open <github|linkedin|medium>`, `clear`, `tools [name]`, `sudo`, `rm -rf /` (simulated), `history`, `man`, `theme dark|light`.

Extras:
- Command history with Up/Down arrows
- Tab-based simple autocomplete
- Simulated tools output

Notes:
- Frontend-only, no backend.
- Keyboard-first interaction; clicking focuses the hidden input.

If you want, I can add more project entries, polish styling, or add animations for typing output.