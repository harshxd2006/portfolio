import { useRef, useState, useEffect } from 'react'
import { FiMousePointer, FiEdit2, FiSquare, FiCircle, FiCornerUpLeft, FiTrash2 } from 'react-icons/fi'

const tools = { Pointer: FiMousePointer, Pencil: FiEdit2, Rectangle: FiSquare, Circle: FiCircle }

export default function Board() {
  const [tool, select] = useState('Pointer')
  const [history, setHistory] = useState([])
  const [current, setCurrent] = useState(null)
  const pointer = useRef(null)
  const drawing = tool !== 'Pointer'

  useEffect(() => {
    function escape(event) {
      if (event.key === 'Escape') {
        pointer.current = null
        setCurrent(null)
        select('Pointer')
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  function point(e) {
    const box = e.currentTarget.getBoundingClientRect()
    return [e.clientX - box.left, e.clientY - box.top]
  }

  function start(e) {
    if (!drawing || e.button !== 0 || pointer.current !== null) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x,y] = point(e)
    pointer.current = { id:e.pointerId, x,y }
    setCurrent('M'+x+' '+y+'l.01 0')
  }

  function move(e) {
    if (pointer.current?.id !== e.pointerId) return
    const {x,y} = pointer.current
    const [a,b] = point(e)
    const r = Math.hypot(a-x,b-y)
    if (tool === 'Rectangle') setCurrent(`M${x} ${y}H${a}V${b}H${x}Z`)
    else if (tool === 'Circle') setCurrent(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`)
    else setCurrent(path => path + 'L'+a+' '+b)
  }

  function end(e) {
    if (pointer.current?.id !== e.pointerId) return
    pointer.current = null
    if (current) setHistory(paths => [...paths,current])
    setCurrent(null)
  }

  return <>
    <svg className={'drawing' + (drawing ? ' active' : '')} aria-hidden="true"
      onPointerDown={start} onPointerMove={move} onLostPointerCapture={end}>
      {history.map((d,i) => <path key={i} d={d}/>)}
      {current && <path d={current}/>}
    </svg>
    <div className="dock" role="group" aria-label="Draw on the introduction">
      <span className="hint">{drawing ? 'Sketch here!' : 'Try drawing!'}
        <svg viewBox="0 0 60 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 3Q19 37 56 15M44 12l13 3-8 11"/></svg>
      </span>
      {Object.entries(tools).map(([name,Icon]) =>
        <button key={name} title={name} aria-label={name} aria-pressed={tool===name}
          onClick={() => select(tool===name ? 'Pointer' : name)}><Icon/></button>)}
      <button title="Undo" aria-label="Undo" disabled={!history.length} onClick={() => setHistory(history.slice(0,-1))}><FiCornerUpLeft/></button>
      <button title="Clear drawing" aria-label="Clear drawing" disabled={!history.length} onClick={() => setHistory([])}><FiTrash2/></button>
    </div>
  </>
}
