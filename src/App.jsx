import { useEffect, useState } from 'react'
import { FaGithub, FaLinkedinIn, FaInstagram } from 'react-icons/fa6'
import { FiArrowDown, FiArrowUp, FiArrowUpRight, FiDownload, FiMail, FiMenu, FiX } from 'react-icons/fi'
import Board from './components/Board'
import Whiteboard from './components/Whiteboard'
import { FiMoon, FiSun } from 'react-icons/fi'
import { FLAGSHIP_PROJECTS, MORE_PROJECTS } from './constants/projectsData'

const github = 'https://github.com/harshxd2006'
const email = 'harsh25006@gmail.com'
const nav = ['Home','Projects','Skills','About','Contact']
const projects = [
  ['Personal portfolio', 'The site you’re on. I built the interactive drawing surface with React, SVG and pointer events.', github+'/portfolio'],
  ...FLAGSHIP_PROJECTS.map(({name},i) => [
    name, i ? 'An insurance comparison tool that combines live risk data with recommendations from over 20 plans.' :
    'A credit assessment platform that uses cash flow and salary data to explain a borrower’s risk score.',
    github+(i ? '/InsureSense-GenAI-Hackathon---' : '/Credit-Flow')
  ]),
  ...MORE_PROJECTS.map(({name,description,link}) => [name,description,link])
]

function Socials() {
  return <div className="social">
    <a href={github} aria-label="GitHub"><FaGithub/></a>
    <a href="https://www.linkedin.com/in/harsh--25abc25/" aria-label="LinkedIn"><FaLinkedinIn/></a>
    <a href={'mailto:'+email} aria-label="Email Harsh"><FiMail/></a>
  </div>
}

function Header() {
  const [dark,setDark] = useState(document.documentElement.dataset.theme === 'dark')
  function toggleTheme() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setDark(!dark)
    try { localStorage.setItem('theme',next) } catch { /* Session-only preference */ }
  }
  const [open,setOpen] = useState(false)
  const [active,setActive] = useState('Home')
  useEffect(() => {
    const sections = nav.map(name => document.getElementById(name.toLowerCase()))
    function update() {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      setActive(bottom ? 'Contact' : nav[sections.filter(el => el.getBoundingClientRect().top < innerHeight*.38).length-1])
    }
    update()
    window.addEventListener('scroll',update)
    return () => window.removeEventListener('scroll',update)
  },[])
  return <header onKeyDown={e => e.key==='Escape' && setOpen(false)}>
    <div className="wrap bar">
      <a className="signature" href="#home" onClick={()=>setOpen(false)}>Harsh<span>.</span></a>
      <nav id="navigation" className={open?'open':''}>
        {nav.map(item => <a key={item} href={'#'+item.toLowerCase()} aria-current={item===active?'location':undefined} onClick={()=>setOpen(false)}>{item}</a>)}
      </nav>
      <div className="utilities">
        <button className="theme" onClick={toggleTheme} aria-label={dark?'Use light mode':'Use dark mode'}>{dark?<FiSun/>:<FiMoon/>}</button>
        <a className="button cv" href="/Harsh-CV.pdf" download><FiDownload/> Download CV</a>
      </div>
      <button className="menu" aria-controls="navigation" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<FiX/>:<FiMenu/>}</button>
    </div>
  </header>
}

function Intro() {
  return <section id="home" className="dots">
    <div className="wrap intro">
      <div>
        <h1>Hi, I’m <span>Harsh<svg viewBox="0 0 250 21" aria-hidden="true"><path d="M3 16Q106 -5 246 10Q143 5 44 19"/></svg></span>.</h1>
        <h2>Backend Developer</h2>
        <p>I study Engineering Physics at <strong>NIT&nbsp;Hamirpur</strong> and build real-time applications with <strong>Java</strong>, <strong>Spring Boot</strong> and <strong>PostgreSQL</strong>.</p>
        <a className="availability" href="#contact">Open to backend internships</a>
        <div className="actions"><a className="button primary" href="#projects">View projects <FiArrowDown/></a><Socials/></div>
      </div>
      <img src="/computer.png" width="1254" height="1254" alt="A smiling retro computer with a cup of coffee" />
    </div>
    <Board/>
  </section>
}

function Projects() {
  return <section id="projects" className="wrap block">
    <h2>Projects<span>.</span></h2>
    <Whiteboard/>
    <h3>Additional projects</h3>
    {projects.map(([name,desc,url]) => <div className="row" key={name}>
      <h4>{url?<a href={url}>{name} <FiArrowUpRight/></a>:name}</h4><p>{desc}</p>
    </div>)}
  </section>
}

const skills = [
  ['Languages & web', 'Java, C++, JavaScript, HTML, CSS'],
  ['Backend', 'Spring Boot, Spring MVC, REST APIs, WebSocket, STOMP'],
  ['Data & persistence', 'PostgreSQL, MySQL, Hibernate, JPA'],
  ['Development tools', 'Git, Linux (Ubuntu), Windows']
]

function Skills() {
  return <section id="skills" className="block wrap">
    <h2>Skills<span>.</span></h2>
    {skills.map(([label,items]) => <div className="row" key={label}><h3>{label}</h3><p>{items}</p></div>)}
  </section>
}

function About() {
  return <section id="about"><div className="wrap block">
    <h2>About me<span>.</span></h2>
    <div className="row"><h3>Education</h3><p>B.Tech in Engineering Physics at NIT Hamirpur since August 2024. My current CGPA is 7.78/10.</p></div>
    <div className="row"><h3>Team ABRAXAS</h3><p>As an executive since January 2025, I’ve built an RC car game and helped organize Physics Carnival and National Science Day.</p></div>
    <div className="row achievements" id="achievements"><h3>Achievements</h3>
      <ol>
        <li><time>2026</time><h4>INNOVFEST · 11th of 850+ teams</h4><p>CreditFlow reached the fintech grand finale at Chandigarh University.</p></li>
        <li><time>2025</time><h4>RoboWeek · Two first places</h4><p>I built a bot from scratch in 24 hours and won Mecha Mayhem and Bowl the Derby at NIT Hamirpur.</p></li>
        <li><time>2025</time><h4>GDG HackCentrix · 16th of 390+ teams</h4><p>In Mathura, I worked on credit assessment for people without a traditional credit history.</p></li>
      </ol>
    </div>
  </div></section>
}

export default function App() {
  return <>
    <Header/>
    <main><Intro/><Projects/><Skills/><About/></main>
    <footer className="dots" id="contact"><div className="wrap block">
      <h2>Get in touch<span>.</span></h2>
      <p>I’m open to backend internships, collaborations and hackathons.</p>
      <a className="textlink" href={'mailto:'+email}>{email} <FiArrowUpRight/></a>
      <div className="actions"><Socials/><a aria-label="Instagram" href="https://www.instagram.com/itsharsh4433"><FaInstagram/></a>
      <a href="tel:+918077490190">+91 80774 90190</a><a href="#home" aria-label="Back to top"><FiArrowUp/></a></div>
    </div></footer>
  </>
}
