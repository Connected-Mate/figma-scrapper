'use strict'
// Translated pages load with the matching build before restoring the share URL.
if(/^https?:$/.test(location.protocol)&&/^\?fsrev=[0-9a-f]{12}$/.test(location.search)){
  history.replaceState(history.state,'',location.pathname+location.hash)
}
const select = selector => document.querySelector(selector)
const en = document.documentElement.lang === 'en'
const t = (fr,english) => en ? english : fr
const menu = select('#menu')
const nav = select('#nav')
function openMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => { if (!menu.contains(event.target)) openMenu(false) })
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false)
    menu.focus()
  }
})
const roll = select('.roll')
const repeat = roll.firstElementChild.cloneNode(true)
repeat.setAttribute('aria-hidden', 'true')
roll.append(repeat)
const agents={
  codex: {
    info:t('Colle le prompt 1 dans Codex sur ton ordinateur. Avec Computer Use, il peut ouvrir Figma Desktop, importer FS et vérifier la connexion. Il peut aussi enregistrer les 20 outils MCP pour tes prochaines sessions.','Paste prompt 1 into Codex on your computer. With Computer Use it can launch Figma Desktop, import FS and verify the connection. It can also register the 20 MCP tools for future sessions.'),
    code:'fs_files   fs_context   fs_node\nfs_assets  fs_pull      fs_preview\nfs_compare fs_storage   fs_cleanup',
    label:'Codex · MCP + CLI',
    url:'https://developers.openai.com/codex/mcp/'
  },
  claude:{
    info:t('Donne le prompt 1 à Claude Code. Il prépare le pont et configure son serveur MCP local. Si Claude Code peut contrôler l’écran, il termine aussi l’import dans Figma. Sinon, il te montre les clics restants.','Give Claude Code prompt 1. It sets up the bridge and its local MCP server. With desktop control, it can also import the plugin in Figma. Otherwise it shows you the remaining clicks.'),
    code:'fs_files   fs_context   fs_preview\nfs_pull    fs_compare   fs_changes\nfs_storage fs_cleanup',
    label:'Claude Code · MCP + CLI',
    url:'https://code.claude.com/docs/en/mcp'
  },
  chatgpt:{
    info:t('Pour installer FS sur ton ordinateur, donne le prompt 1 à un agent local avec accès au bureau. Pour ChatGPT en ligne, il faut ensuite un tunnel MCP sécurisé autorisé par ton espace. Le prompt n’ouvre aucun accès distant.','Give prompt 1 to a local desktop agent to install FS. To use ChatGPT online, your workspace also needs an approved secure MCP tunnel. The prompt never opens remote access.'),
    code:t('Figma Desktop  /  FS  /  MCP local\nTunnel autorisé  /  ChatGPT','Figma Desktop  /  FS  /  Local MCP\nApproved tunnel  /  ChatGPT'),
    label:'ChatGPT · MCP',
    url:'https://developers.openai.com/apps-sdk/deploy/connect-chatgpt/'
  },
  cli:{
    info:t('Un agent avec terminal local peut installer le pont et utiliser toutes les commandes sans configuration MCP. Avec accès au bureau, il peut également importer le plugin et vérifier la connexion automatique.','An agent with a local terminal can install the bridge and use the commands without configuring MCP. With desktop access it can also import the plugin and verify the automatic connection.'),
    code:t('node fs.mjs setup\nnode fs.mjs check\nnode fs.mjs guide','node fs.mjs setup --lang en\nnode fs.mjs check --lang en\nnode fs.mjs guide --lang en'),
    label:'Node.js 20+ · CLI'
  }
}
const tabs = document.querySelectorAll('.code-tabs button')
function choose(key){
  const agent=agents[key]
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.file===key)))
  select('#snippet').textContent=agent.code
  select('#instructions').textContent=agent.info
  select('#pathname').textContent=agent.label
  select('#agent-help').hidden=!agent.url
  if(agent.url)select('#agent-help').href=agent.url
  select('#agent-copy').hidden=key==='chatgpt'
  select('#tunnel').hidden=key!=='chatgpt'
}
tabs.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.file)))
choose('codex')
const install=select('#prompt-one').content.textContent.trim()
const sample=select('#prompt-two').content.textContent.trim()
const cleanup=select('#prompt-cleanup').content.textContent.trim()
const promptValue=step=>step==='cleanup'?cleanup:step?install:sample
const reader=select('#reader')
const box=select('#prompt-text')
const toast=select('#toast')
let notifyTimer
const labelTimer=new WeakMap()
function read(first,manual=false){
  select('#reader-title').textContent=first==='cleanup'?t('Nettoyage de fin de tâche','End-of-task cleanup'):first?t('Prompt 1 · Installer FS','Prompt 1 · Install FS'):t('Prompt 2 · Développer la sélection','Prompt 2 · Build the selection')
  select('#reader-note').textContent=manual
    ?t('La copie automatique est bloquée. Utilise ⌘ C sur Mac ou Ctrl C sur Windows.','Automatic copying is blocked. Use ⌘ C on Mac or Ctrl C on Windows.')
    :first==='cleanup'?t('Colle cette consigne dans la conversation de travail de ton agent.','Paste these instructions into the same conversation with your agent.'):first?t('Colle-le dans ton agent de code sur cet ordinateur.','Paste it into your coding agent on this computer.')
          :t('Sélectionne une frame dans Figma et laisse FS ouvert pendant le travail.','Select a frame in Figma and keep FS open while the agent works.')
  select('#reader-language').hash=first==='cleanup'?'prompt-cleanup':first?'prompt-1':'prompt-2'
  box.value=promptValue(first)
  box.scrollTop=0
  const readerCopy=select('#copy-in-reader')
  readerCopy.hidden=manual
  readerCopy.onclick=()=>copy(readerCopy,first)
  readerCopy.querySelector('span').textContent=copyLabel(first)
  select('#select-all').hidden=false
  if(!reader.open)reader.showModal()
  if(manual){box.focus();box.select()}
}
document.querySelectorAll('[data-read]').forEach(a=>a.onclick=e=>{e.preventDefault();read(a.dataset.read==='cleanup'?'cleanup':a.dataset.read==='1')})
select('#select-all').onclick=()=>{box.focus();box.select()}
reader.addEventListener('click',e=>{
  if(e.target!==reader)return
  const area=reader.getBoundingClientRect()
  if(e.clientX<area.left||e.clientX>area.right||e.clientY<area.top||e.clientY>area.bottom)reader.close()
})
const copyLabel=first=>first==='cleanup'?t('Copier la consigne','Copy cleanup prompt'):t('Copier le prompt ','Copy prompt ')+(first?'1':'2')
async function copy(button,first=true) {
  const prompt=promptValue(first)
  let ok=false
  try{await navigator.clipboard.writeText(prompt);ok=true}catch{
    const area=document.createElement('textarea')
    area.readOnly=true
    area.style.cssText='position:fixed;top:0;left:0;opacity:0'
    area.value=prompt
    ;(reader.open?reader:document.body).append(area)
    area.select()
    try{ok=document.execCommand('copy')}catch{}
    area.remove()
  }
  if(!ok){read(first,true);return}
  if(reader.open)reader.close()
  if(button!==select('#copy-in-reader')){
  const label=button.querySelector('span')
  clearTimeout(labelTimer.get(button))
  label.textContent='Prompt '+(first?'1':'2')+t(' copié !',' copied!')
  labelTimer.set(button,setTimeout(()=>{label.textContent=copyLabel(first)},2800))
  }
  clearTimeout(notifyTimer)
  toast.textContent=first==='cleanup'?t('Consigne copiée. Colle-la dans la conversation de travail.','Cleanup prompt copied. Paste it into the same conversation.'):first?t('Prompt 1 copié. Colle-le dans ton agent local.','Prompt 1 copied. Paste it into your local agent.'):t('Prompt 2 copié. Garde ta sélection dans Figma et colle-le dans ton agent.','Prompt 2 copied. Keep your selection in Figma and paste it into your agent.')
  toast.hidden=false
  notifyTimer=setTimeout(()=>{toast.hidden=true},5500)
}
document.querySelectorAll('[data-install]').forEach(button=>button.onclick=()=>copy(button))
document.querySelectorAll('[data-work]').forEach(button=>button.onclick=()=>copy(button,false))
if(location.hash==='#tech')select('#tech').open=true
// Switching languages from the reader opens the same step on the translated page.
function openTranslatedPrompt(){
  if(!['#prompt-1','#prompt-2','#prompt-cleanup'].includes(location.hash))return
  const first=location.hash==='#prompt-cleanup'?'cleanup':location.hash==='#prompt-1'
  const trigger=select(first==='cleanup'?'[data-read="cleanup"]':first?'[data-read="1"]':'[data-read="2"]')
  trigger.focus({preventScroll:true})
  read(first)
}
reader.addEventListener('close',()=>{
  if(!['#prompt-1','#prompt-2','#prompt-cleanup'].includes(location.hash))return
  const first=location.hash==='#prompt-cleanup'?'cleanup':location.hash==='#prompt-1'
  const trigger=select(first==='cleanup'?'[data-read="cleanup"]':first?'[data-read="1"]':'[data-read="2"]')
  const target=first==='cleanup'?'#cleanup':first?'#installation':'#selection'
  if(location.protocol==='https:'||location.protocol==='http:')history.replaceState(null,'',target)
  else location.hash=target
  trigger.focus({preventScroll:true})
  trigger.scrollIntoView({block:'center',behavior:'instant'})
})
window.addEventListener('hashchange',openTranslatedPrompt)
openTranslatedPrompt()

// Keep playback local. Nothing is fetched from the bridge by the public demo.
const movie=select('#walkthrough')
const startMovie=select('.movie-go')
const warning=select('.movie-warning')
const chapters=[...document.querySelectorAll('[data-seconds]')]
let pendingSeek=null
const updateMovie=()=>{
  const seconds=movie.currentTime
  const active=chapters.filter(c=>Number(c.dataset.seconds)<=seconds).at(-1)
  for(const chapter of chapters){
    if(chapter===active&&!movie.ended)chapter.setAttribute('aria-current','step')
    else chapter.removeAttribute('aria-current')
  }
}
function loadChapter(){
  if(pendingSeek==null)return
  movie.currentTime=pendingSeek
  pendingSeek=null
  updateMovie()
}
async function playMovie(seconds){
  startMovie.hidden=true
  warning.hidden=true
  pendingSeek=seconds
  if(movie.readyState>0)loadChapter()
  try{await movie.play()}
  catch(error){
    if(error.name==='AbortError')return
    if(movie.paused)startMovie.hidden=false
    warning.hidden=true
    if(error.name!=='NotAllowedError')warning.hidden=false
  }
}
movie.addEventListener('loadedmetadata',loadChapter)
movie.addEventListener('play',()=>{startMovie.hidden=true;warning.hidden=true})
movie.addEventListener('timeupdate',updateMovie)
movie.addEventListener('ended',()=>{startMovie.hidden=false;updateMovie()})
movie.addEventListener('error',()=>{startMovie.hidden=true;warning.hidden=false})
startMovie.hidden=!!movie.error
startMovie.onclick=()=>playMovie(movie.ended?0:movie.currentTime)
for(const chapter of chapters)chapter.onclick=()=>{
  const bounds=movie.getBoundingClientRect()
  if(bounds.top<0||bounds.bottom>innerHeight)movie.scrollIntoView({block:'center'})
  playMovie(Number(chapter.dataset.seconds)+.48)
}
