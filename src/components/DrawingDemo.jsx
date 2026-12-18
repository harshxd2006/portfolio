import { useEffect, useRef, useState } from 'react'
import { FiExternalLink, FiTrash2 } from 'react-icons/fi'

export default function DrawingDemo() {
  const [lines,setLines] = useState({})
  const [linked,setLinked] = useState(false)
  const channel = useRef(null)
  const current = useRef(null)
  const drawing = useRef(null)

  useEffect(()=>{
    if (!window.BroadcastChannel) return
    const room = new BroadcastChannel('harsh-whiteboard-preview')
    channel.current = room
    room.onmessage = ({data}) => {
      if (data.type === 'join') room.postMessage({type:'sync',lines:drawing.current})
      if (data.type === 'sync') setLines(old => ({...data.lines,...old}))
      if (data.type === 'stroke') setLines(old => ({...old,[data.id]:data.line}))
      if (data.type === 'clear') {
        current.current = null
        setLines({})
      }
    }
    room.postMessage({type:'join'})
    setLinked(true)
    return ()=>room.close()
  },[])
  useEffect(()=>{drawing.current=lines},[lines])

  function stroke(id,line) {
    setLines(old=>({...old,[id]:line}))
    channel.current?.postMessage({type:'stroke',id,line})
  }
  function draw(event,side,start) {
    const svg = event.currentTarget
    const pos = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse())
    if (start) {
      if (current.current || event.button!==0) return
      svg.setPointerCapture(event.pointerId)
      current.current = { pointer:event.pointerId, id:crypto.randomUUID(),side,path:'' }
    }
    const pen = current.current
    if (!pen || pen.pointer!==event.pointerId || pen.side!==side) return
    const coords = Math.round(pos.x)+' '+Math.round(pos.y)
    pen.path += pen.path ? 'L'+coords : 'M'+coords+'l.1 0'
    stroke(pen.id,{side,path:pen.path})
  }
  const entries = Object.entries(lines)
  return <div className="demo">
    <p>Draw on either canvas and watch both update. This browser-only demo also syncs across tabs on this device. The full project uses Spring Boot to connect different users.</p>
    <div className="canvases">
      {['A','B'].map(side=><div key={side}>
        <b>Editor {side}</b>
        <svg className="dots" viewBox="0 0 480 240" aria-label={'Editor '+side+' drawing canvas'}
          onPointerDown={e=>draw(e,side,true)} onPointerMove={e=>draw(e,side,false)}
          onLostPointerCapture={e=>{if(current.current?.pointer===e.pointerId) current.current=null}}>
          {!entries.length && <text x="240" y="130" textAnchor="middle">{side==='A'?'Draw here…':'…or here!'}</text>}
          {entries.map(([id,line])=><path key={id} d={line.path} stroke={line.side==='A'?'var(--blue)':'var(--ink)'}/>)}
        </svg>
      </div>)}
    </div>
    <div className="links">
      <button className="textlink" onClick={()=>stroke(crypto.randomUUID(),{side:'A',path:'M177 122l39 39 85 -85'})}>Add a checkmark</button>
      <button className="textlink" disabled={!entries.length} onClick={()=>{
        current.current=null
        setLines({})
        channel.current?.postMessage({type:'clear'})
      }}><FiTrash2/> Clear both</button>
      {linked && <a className="textlink" href="#whiteboard-demo" target="_blank" rel="noopener">Open second tab <FiExternalLink/></a>}
    </div>
  </div>
}
