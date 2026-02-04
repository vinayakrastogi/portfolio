// Terminal portfolio - client-side only
// Keep code readable; this implements a fake filesystem, command parser,
// history, tab completion, and a handful of commands requested.

const terminalBody = document.getElementById('terminal-body');
const cmdLineEl = document.getElementById('cmd-line');
const cursorEl = document.getElementById('cursor');
const cmdWrapEl = document.querySelector('.cmd-wrap');
const headerTitleEl = document.querySelector('.terminal-header .title');

function detectBrowserName(){
  const ua = navigator.userAgent;
  if(/Edg\//.test(ua)) return 'Microsoft Edge';
  if(/OPR\//.test(ua) || /Opera/.test(ua)) return 'Opera';
  if(/CriOS/.test(ua)) return 'Google Chrome (iOS)';
  if(/Chrome\//.test(ua) && !/Chromium/.test(ua) && !/Edg\//.test(ua)) return 'Google Chrome';
  if(/Firefox\//.test(ua)) return 'Firefox';
  if(/Safari\//.test(ua) && !/Chrome\//.test(ua)) return 'Safari';
  return 'Browser';
}

// update header to show detected browser name
if(headerTitleEl) headerTitleEl.textContent = `${detectBrowserName()} > vinayakrastogi > portfolio $`;
const hiddenInput = document.getElementById('hidden-input');

// Focus management: always focus hidden input so keyboard works
document.getElementById('app').addEventListener('click', ()=> hiddenInput.focus());
hiddenInput.addEventListener('blur', ()=> setTimeout(()=> hiddenInput.focus(), 0));
hiddenInput.focus();

// State
let inputBuffer = '';
let history = [];
let historyIndex = -1;
let startTime = performance.now();

// Fake filesystem
const FS = {
  name: '/',
  type: 'dir',
  children: {
    home: {
      name: 'home', type: 'dir', children: {
        vinayakrastogi: {
          name: 'vinayakrastogi', type:'dir', children: {
            'about.txt': {name:'about.txt', type:'file', content: `Hi — I'm Vinayak.\nI'm a developer focused on building small reliable systems, CLIs, and web apps.\nI enjoy Rust, Node, and compiler-like projects.`},
            'skills.txt': {name:'skills.txt', type:'file', content: `Languages: JavaScript, TypeScript, Python, Rust\nTools: Git, Docker, VS Code\nInterests: compilers, realtime, distributed systems`},
            projects: {name:'projects', type:'dir', children: {
              'socket-chat.md': {name:'socket-chat.md', type:'file', content: `Socket Chat\nA realtime chat using WebSocket and a lightweight server. Features: rooms, presence.`},
              'minilang-compiler.md': {name:'minilang-compiler.md', type:'file', content: `Minilang Compiler\nA tiny compiler that outputs bytecode and a VM for educational use.`}
            }},
            tools: {name:'tools', type:'dir', children: {}}
          }
        }
      }
    }
  }
};

let cwd = ['/','home','vinayakrastogi'];

// Helpers for FS traversal
function nodeAt(pathArray){
  let node = FS;
  for(let i=1;i<pathArray.length;i++){
    const part = pathArray[i];
    if(!node.children || !node.children[part]) return null;
    node = node.children[part];
  }
  return node;
}

function resolvePath(arg){
  if(!arg) return cwd.slice();
  if(arg.startsWith('/')) return ['/', ...arg.split('/').filter(Boolean)];
  const parts = arg.split('/').filter(Boolean);
  const res = cwd.slice();
  for(const p of parts){
    if(p==='..') res.pop();
    else if(p!=='.') res.push(p);
  }
  return res.length? res : ['/'];
}

// Output helpers
function print(text, classes=''){
  const el = document.createElement('div');
  el.className = `line ${classes}`.trim();
  el.textContent = text;
  terminalBody.appendChild(el);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}
function printHtml(html, classes=''){
  const el = document.createElement('div');
  el.className = `line ${classes}`.trim();
  el.innerHTML = html;
  terminalBody.appendChild(el);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}
function printPrompt(){
  const prompt = `vinayakrastogi@web:${cwd.length>1? '/'+cwd.slice(1).join('/') : '/'}$ `;
  printHtml(`<span class='prompt'>${prompt}</span>`);
}

// Initial neofetch-like summary (~6 lines)
function firstLoadSummary(){
  const ua = navigator.userAgent;
  const os = (()=>{ if(/Windows/.test(ua)) return 'Windows'; if(/Mac|iPhone|iPad/.test(ua)) return 'macOS'; if(/Linux/.test(ua)) return 'Linux'; return 'Browser'; })();
  const res = `${screen.width}x${screen.height}`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const uptime = Math.round((performance.now()-startTime)/1000);
  printHtml(`OS: <span class='muted'>${os}</span>`);
  printHtml(`Resolution: <span class='muted'>${res}</span>`);
  printHtml(`Timezone: <span class='muted'>${tz}</span>`);
  printHtml(`Uptime: <span class='muted'>${uptime}s</span>`);
  printHtml(`Type <span class='muted'>help</span> to list commands.`);
}

// Commands
const commands = {
  help(){
    print('Available commands: help, whoami, ls, cd, cat, projects, skills, open, clear, tools, sudo, rm, history, man, theme');
    printHtml('Try: <span class="muted">ls</span>, <span class="muted">cat about.txt</span>, <span class="muted">open github</span>');
  },
  whoami(){
    print('vinayakrastogi — developer, tinkerer, and builder of small systems.');
  },
  ls(args){
    const path = resolvePath(args[0]||'.');
    const node = nodeAt(path);
    if(!node) return print('ls: no such file or directory');
    if(node.type==='file') return print(node.name);
    const names = Object.values(node.children).map(n=> n.type==='dir'? n.name + '/' : n.name);
    print(names.join('  '));
  },
  cd(args){
    const target = args[0]|| '/home/vinayakrastogi';
    const path = resolvePath(target);
    const node = nodeAt(path);
    if(!node || node.type!=='dir') return print(`cd: ${target}: No such directory`);
    cwd = path;
  },
  cat(args){
    if(!args[0]) return print('cat: missing file operand');
    const path = resolvePath(args[0]);
    const node = nodeAt(path);
    if(!node) return print(`cat: ${args[0]}: No such file`);
    if(node.type==='dir') return print(`cat: ${args[0]}: Is a directory`);
    print(node.content);
  },
  projects(){
    const projPath = ['/', 'home','vinayakrastogi','projects'];
    const node = nodeAt(projPath);
    if(!node) return print('No projects found.');
    for(const f of Object.values(node.children)){
      print(`${f.name.replace('.md','')} — ${f.type==='file'? 'Readme available' : ''}`);
    }
  },
  skills(){
    const skills = nodeAt(['/', 'home','vinayakrastogi','skills.txt']);
    if(skills) print(skills.content);
    else print('No skills file.');
  },
  open(args){
    const mapping = {github:'https://github.com/vinayakrastogi', linkedin:'https://www.linkedin.com', medium:'https://medium.com'};
    const target = args[0];
    if(!target) return print('open: missing target (github|linkedin|medium)');
    if(!mapping[target]) return print(`open: unknown target: ${target}`);
    window.open(mapping[target], '_blank');
    print(`Opened ${target} in a new tab.`);
  },
  clear(){
    terminalBody.innerHTML = '';
  },
  tools(){
    print('Available tools: scheduler, netscan, fake-build');
    print('Try: <span class="muted">tools scheduler</span>');
  },
  sudo(){
    print('Sorry, try again.');
    print('Permission denied: you are not allowed to run this.');
  },
  rm(args){
    const argstr = args.join(' ');
    if(argstr.trim()==='-rf /' || argstr.trim()==='-rf / --no-preserve-root'){
      print('rm: it is not a good idea to do that here. Try `rm -rf /` in a real shell if you must.');
      print('Really though: backups are for a reason.');
      return;
    }
    print(`rm: would remove ${argstr} (simulation).`);
  },
  history(){
    history.forEach((h,i)=> print(`${i+1}  ${h}`));
  },
  man(){
    printHtml(`<strong>vinayak</strong> — Developer and portfolio (one-page).\nSee <span class='muted'>whoami</span> and <span class='muted'>about.txt</span> for details.`);
  },
  theme(args){
    const t = args[0];
    if(t==='light'){
      document.body.classList.add('theme-light');
      document.body.style.background = ''; // allow CSS class to control terminal look
      document.body.style.color = '';
      print('Theme: light');
    } else if(t==='dark'){
      document.body.classList.remove('theme-light');
      document.body.style.background = '';
      document.body.style.color = '';
      print('Theme: dark');
    } else print('theme: usage `theme dark|light`');
  }
};

// Tools subcommands
function runTool(name){
  if(name==='scheduler'){
    print('Scheduler start — simulating tasks...');
    print('task[1] scheduled at t+0s: build-index');
    print('task[2] scheduled at t+1s: backup');
    print('All tasks simulated successfully.');
  } else if(name==='netscan'){
    print('Scanning local network...');
    print('192.168.1.1 - router');
    print('192.168.1.42 - device');
    print('Scan complete. (simulated)');
  } else if(name==='fake-build'){
    print('Starting fake build...');
    print('[+] transpile modules');
    print('[+] bundle assets');
    print('[+] succeed');
  } else print('tools: unknown tool');
}

// Command execution
function executeCommand(raw){
  if(!raw.trim()) return;
  printHtml(`<span class='prompt-inline'>vinayakrastogi@web:</span> ${raw}`);
  history.push(raw);
  historyIndex = history.length;

  const parts = raw.trim().split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);

  // special-case: tools X
  if(cmd==='tools' && args.length){
    runTool(args[0]);
    return;
  }

  // dispatch
  if(commands[cmd]){
    try{ commands[cmd](args); }catch(e){ print('Error running command'); }
  } else {
    print(`${cmd}: command not found`);
  }
}

// Keyboard handling
hiddenInput.addEventListener('keydown', (ev)=>{
  if(ev.key.length===1 && !ev.ctrlKey && !ev.metaKey){
    inputBuffer += ev.key; ev.preventDefault();
  } else if(ev.key==='Backspace'){
    inputBuffer = inputBuffer.slice(0,-1); ev.preventDefault();
  } else if(ev.key==='Enter'){
    const toRun = inputBuffer;
    inputBuffer = '';
    updateCmdLine();
    executeCommand(toRun);
    ev.preventDefault();
    return;
  } else if(ev.key==='ArrowUp'){
    if(history.length===0) return;
    historyIndex = Math.max(0, historyIndex-1);
    inputBuffer = history[historyIndex] || ''; ev.preventDefault();
  } else if(ev.key==='ArrowDown'){
    historyIndex = Math.min(history.length, historyIndex+1);
    inputBuffer = history[historyIndex] || ''; ev.preventDefault();
  } else if(ev.key==='Tab'){
    ev.preventDefault();
    doAutocomplete();
  }
  updateCmdLine();
});

function updateCmdLine(){
  cmdLineEl.textContent = inputBuffer;
  terminalBody.scrollTop = terminalBody.scrollHeight;
  // keep input scrolled horizontally so caret (cursor) stays visible
  if(cmdWrapEl){ cmdWrapEl.scrollLeft = cmdWrapEl.scrollWidth; }
}

// Simple tab-autocomplete for commands and files
function completionsFor(prefix){
  const cmds = Object.keys(commands).concat(['open','cat','ls','cd','projects','skills','tools']);
  const files = listCurrentNames();
  return [...new Set([...cmds, ...files])].filter(x=> x.startsWith(prefix));
}
function listCurrentNames(){
  const node = nodeAt(cwd);
  if(!node || node.type==='file') return [];
  return Object.values(node.children).map(n=> n.type==='dir'? n.name + '/' : n.name);
}

function doAutocomplete(){
  const parts = inputBuffer.split(/\s+/);
  const last = parts[parts.length-1]||'';
  const opts = completionsFor(last);
  if(opts.length===1){
    parts[parts.length-1] = opts[0];
    inputBuffer = parts.join(' ');
  } else if(opts.length>1){
    print(opts.join('  '));
  }
  updateCmdLine();
}

// Blinking cursor visual is driven by CSS.
hiddenInput.addEventListener('input', ()=>{});

// Init
firstLoadSummary();
print('');
print('Type \"help\" for commands.');
print('');
printHtml(`<span class='notice'>Welcome to the terminal portfolio. Keyboard only — start typing.</span>`);

// Ensure hidden input is invisible but receives keys
hiddenInput.style.opacity = 0; hiddenInput.style.height = '1px'; hiddenInput.style.position='absolute'; hiddenInput.style.left='-9999px';

// Reflect buffer into visible cmd area at 30fps
setInterval(updateCmdLine, 33);

// Expose for debugging (optional)
window._term = {FS, cwd, history};
