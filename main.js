const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
const theme = $('#theme')
function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', dark)
  $('meta[name=theme-color]').content = dark ? '#1e1d1e' : '#faf8f2'
}
applyTheme(root.dataset.theme === 'dark')
theme.onclick = () => {
  applyTheme(root.dataset.theme !== 'dark')
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
}
const animations = new WeakMap()
function move(node, frames, duration, delay = 0) {
  if (reduced.matches || !node.animate) return
  animations.get(node)?.cancel()
  animations.set(node, node.animate(frames, {
    duration, delay, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'
  }))
}
reduced.addEventListener('change', () => {
  if (reduced.matches) document.getAnimations().forEach(a => a.cancel())
})

// Bring the name and the first project together once, without blocking navigation.
if (!location.hash && !reduced.matches) {
  move($('h1 a'), [{transform:'translateY(-18px)',opacity:.35},{transform:'none',opacity:1}],460)
  move($('#case-study h2 span'),[{transform:'translateX(36px)',opacity:.15},{transform:'none',opacity:1}],520)
  move($('#case-study h2 em'),[{transform:'translateX(-12%)',opacity:.15},{transform:'none',opacity:1}],670,60)
}

const menu=all('nav a')
const sections=menu.map(link=>$(link.hash))
let previous
function locate(){
  const bottom=window.scrollY + innerHeight >= root.scrollHeight-3
  const item=bottom ? menu.at(-1) : menu[sections.reduce((n,el,i)=>el.getBoundingClientRect().top<innerHeight*.34?i:n,0)]
  if(previous===item)return
  previous?.removeAttribute('aria-current')
  item.setAttribute('aria-current','location')
  $('nav span').style.transform='translateY('+item.offsetTop+'px)'
  previous=item
}
let pending=false
function schedule(){
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{pending=false;locate()})
}
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',()=>{previous=null;menu.forEach(a=>a.removeAttribute('aria-current'));schedule()})
locate()
const demo=$('#whiteboard-demo')
const opener=$('.action')
opener.setAttribute('aria-controls',demo.id)
opener.setAttribute('aria-expanded','false')
function openDemo(){
  demo.open=true
  demo.querySelector('summary').focus({preventScroll:true})
  demo.scrollIntoView({block:'start'})
}
opener.onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey)return
  event.preventDefault()
  if(location.hash!=='#whiteboard-demo')history.pushState(null,'','#whiteboard-demo')
  openDemo()
}
function follow(){
  if(location.hash==='#whiteboard-demo')openDemo()
  if(location.hash==='#architecture')$('#architecture').open=true
}
window.addEventListener('hashchange',follow)
follow()
all('details').forEach(item=>item.ontoggle=()=>{
  if(item===demo){
    opener.setAttribute('aria-expanded',String(item.open))
    if(!item.open && location.hash==='#whiteboard-demo'){
      history.replaceState(null,'','#case-study')
      opener.focus()
    }
  }
  if(item.open)move(item.querySelector('div'),[{transform:'translateY(-12px)',opacity:.5},{transform:'none',opacity:1}],240)
  schedule()
})
// Carry the selected project title into view as a reader jumps from the index.
menu.forEach(link=>link.addEventListener('click',()=>{
  const title=$(link.hash).querySelector('h2')
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    move(title,[{transform:'translateX(22px)',opacity:.5},{transform:'none',opacity:1}],360)
    observer.disconnect()
  })
  observer.observe(title)
  setTimeout(()=>observer.disconnect(),1600)
}))
// Local demo only. The server-backed project uses STOMP and room permissions.
const editors=all('.editors svg')
const strokes=new Map()
const channel=window.BroadcastChannel && new BroadcastChannel('harsh-whiteboard-preview-v2')
if (!channel) $('#second').hidden=true
let pen
function paint({id,d,side}) {
  if (!strokes.has(id)) {
    const paths=editors.map(svg=>{
      const path=document.createElementNS(svg.namespaceURI,'path')
      path.setAttribute('stroke',side?'var(--ink)':'var(--rust)')
      svg.append(path)
      return path
    })
    strokes.set(id,{paths,side,id})
  }
  const line=strokes.get(id)
  line.d=d
  line.paths.forEach(path=>path.setAttribute('d',d))
}
function clearBoard() {
  pen=null
  strokes.clear()
  editors.forEach(svg=>svg.replaceChildren())
  $('#sync').textContent='Both editors cleared.'
}
if(channel){
  channel.onmessage=({data})=>{
    if(data.type==='clear') clearBoard()
    if(data.type==='draw') paint(data)
    if(data.type==='join') strokes.forEach(({d,side,id})=>channel.postMessage({type:'draw',d,side,id}))
  }
  channel.postMessage({type:'join'})
}
function send(line) {
  paint(line)
  channel?.postMessage({type:'draw',...line})
}
editors.forEach((svg,side)=>{
  function trace(e) {
    if(!pen || pen.pointer!==e.pointerId || pen.side!==side)return
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    pen.d+=(pen.d?'L':'M')+Math.round(p.x)+' '+Math.round(p.y)
    if(!pen.d.includes('L'))pen.d+='l.1 0'
    send(pen)
  }
  svg.onpointerdown=e=>{
    if(pen || e.button!==0)return
    svg.setPointerCapture(e.pointerId)
    pen={side,id:crypto.randomUUID(),pointer:e.pointerId,d:''}
    trace(e)
  }
  svg.onpointermove=trace
  svg.onlostpointercapture=()=>pen=null
})
$('#sample').onclick=()=>{
  const id=crypto.randomUUID()
  send({side:0,id,d:'M175 125l45 42 85 -89'})
  strokes.get(id).paths.forEach((path,i)=>{
    path.setAttribute('pathLength',1)
    path.style.strokeDasharray='1 1'
    move(path,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],340,i*100)
  })
  $('#sync').textContent='Sample stroke added to both editors.'
}
$('#clear').onclick=()=>{
  clearBoard()
  channel?.postMessage({type:'clear'})
}
