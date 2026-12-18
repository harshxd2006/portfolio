import { useEffect, useState } from 'react'
import { FaGithub } from 'react-icons/fa6'
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiPlay } from 'react-icons/fi'
import DrawingDemo from './DrawingDemo'

const repo = 'https://github.com/harshxd2006/Exaclidraw-frontend'
const backend = repo + '/tree/main/exacollab-backend'
const java = repo + '/blob/main/exacollab-backend/src/main/java/com/harsh/exacollab/'
const steps = [
  ['Editor', 'I keep the drawing preview on a separate canvas so dragging a shape doesn’t require repainting the whole scene. The client sends changed elements and deletion versions to the room.', 'js/features/api/drawing-sync.js'],
  ['Spring Boot', 'The server checks membership and editing rights. The room service compares element versions before accepting a change. Viewers can follow along without changing the drawing.', 'controller/CollaborationController.java'],
  ['PostgreSQL', 'I store the shared scene as JSONB keyed by room ID. A separate map keeps track of deletion versions, so a delayed edit can’t simply bring a deleted shape back.', 'entity/RoomState.java'],
  ['Other clients', 'Spring broadcasts the accepted changes to subscribers on that room’s drawing topic. Cursor positions travel on a separate topic so pointer movement stays out of the saved scene.', 'controller/CollaborationController.java']
]

function Architecture() {
  const [selected,select] = useState(1)
  const [title,body,file] = steps[selected]
  return <div className="architecture dots">
    <div className="annotation">Follow a drawing update</div>
    <div className="route" role="group" aria-label="Architecture steps">
      {steps.map(([name],i) => <div key={name}>
        {i>0 && <FiArrowRight aria-hidden="true"/>}
        <button aria-pressed={i===selected} onClick={()=>select(i)}>{name}</button>
      </div>)}
    </div>
    <div aria-live="polite">
      <p>{body}</p>
      <a className="textlink" href={(selected===0 ? repo+'/blob/main/' : java)+file}>{title} source <FiArrowUpRight/></a>
    </div>
  </div>
}

function Study() {
  return <div className="study">
    <h4>What if two people edit the same shape?</h4>
    <p>Imagine I move a rectangle while another editor deletes it. If my browser reconnects and sends an older copy of the canvas, it could overwrite their work.</p>
    <p>I send changes per element and compare versions on the server. If a deletion is already at version 8, a delayed move at version 7 loses. Keeping deletion records costs storage, so the service bounds the history it retains.</p>
    <a className="textlink" href={java+'service/RoomStateService.java'}>Read the merge logic <FiArrowUpRight/></a>
    <h4>Two ways to save work</h4>
    <p>I use REST for a person’s saved drawings and STOMP over WebSocket for shared rooms. Here are example requests with sample data.</p>
    <pre><code>{`POST /api/drawings
{
  "title": "System sketch",
  "sceneData": { "elements": [] }
}`}</code></pre>
    <p>The authenticated request creates an owner-scoped drawing and returns HTTP 201. The drawing ID lets its owner fetch it later with <code>GET /api/drawings/{'{id}'}</code>.</p>
    <pre><code>{`SEND /app/rooms/studio/drawing-delta
{
  "sender": "editor-a",
  "upsertedElements": [],
  "deletedElementVersions": { "rect-1": 8 }
}`}</code></pre>
    <p>This message deletes a rectangle. Clients listen on <code>/topic/rooms/studio/drawing-delta</code> for the server’s accepted changes.</p>
    <h4>Who can edit a room?</h4>
    <p>A user can join many rooms, with a different role in each. Owners and editors can draw. Viewers can only watch.</p>
    <dl>
      <dt>rooms</dt><dd>One owner per room. The room ID connects membership and drawing state.</dd>
      <dt>room_members</dt><dd>One row per room and user pair, with their role and join time.</dd>
      <dt>room_states</dt><dd>At most one saved scene per room, with elements, deletion versions and an update timestamp.</dd>
    </dl>
    <a className="textlink" href={backend+'/src/test/java/com/harsh/exacollab/security'}>Browse backend tests <FiArrowUpRight/></a>
  </div>
}

export default function Whiteboard() {
  const [panel,show] = useState(() => location.hash === '#whiteboard-demo' ? 'demo' : location.hash === '#case-study' ? 'study' : '')
  useEffect(()=>{
    function follow() {
      if (location.hash === '#whiteboard-demo') show('demo')
      if (location.hash === '#case-study') show('study')
    }
    follow()
    window.addEventListener('hashchange',follow)
    return ()=>window.removeEventListener('hashchange',follow)
  },[])
  useEffect(()=>{
    if (!panel) return
    const target = document.getElementById(panel==='demo'?'whiteboard-demo':'case-study')
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
  },[panel])
  return <div className="feature">
    <article>
      <div>
        <h3>Collaborative whiteboard</h3>
        <p>I’m building a shared canvas where people sketch diagrams, move shapes and edit notes together.</p>
        <p>The hardest part is keeping everyone’s canvas in sync when edits arrive out of order. I built a Spring Boot service to check each change before sharing it with the room.</p>
        <div className="links">
          <a className="button primary" href="#whiteboard-demo" onClick={()=>show('demo')}><FiPlay/> Live demo</a>
          <a className="textlink" href="#case-study" onClick={()=>show('study')}>Case study <FiArrowDown/></a>
        </div>
        <div className="links source"><a href={backend}><FaGithub/> Backend</a><a href={repo+'/tree/main/js'}><FaGithub/> Frontend</a></div>
      </div>
      <Architecture/>
    </article>
    {panel && <section id={panel==='demo'?'whiteboard-demo':'case-study'} tabIndex={-1} className="expanded">
      <div className="switch">
        <h3>{panel==='demo'?'Live drawing demo':'Inside the whiteboard'}</h3>
        <a className="textlink" href={panel==='demo'?'#case-study':'#whiteboard-demo'}>{panel==='demo'?'Read case study':'Try demo'} <FiArrowRight/></a>
      </div>
      {panel==='demo'?<DrawingDemo/>:<Study/>}
      <a className="textlink close" href="#projects" onClick={()=>show('')}>Close {panel==='demo'?'demo':'case study'}</a>
    </section>}
  </div>
}
