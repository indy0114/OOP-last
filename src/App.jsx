import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const navItems = ['about', 'skills', 'projects', 'contact']
const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`

const skillGroups = [
  {
    title: 'Languages',
    skills: [
      { name: 'Java', level: 3 },
      { name: 'Python', level: 3 },
      { name: 'JavaScript', level: 2 },
      { name: 'C++', level: 2 },
      { name: 'C', level: 1 },
    ],
  },
  {
    title: 'Frameworks & Libraries',
    skills: [
      { name: 'React', level: 1 },
      { name: 'Node.js', level: 1 },
      { name: 'Pandas', level: 1}
    ],
  },
  {
    title: 'Tools & Platforms',
    skills: [
      { name: 'Git/GitHub', level: 2 },
    ],
  },
]

const projects = [
  {
    title: 'QUIZZLY',
    description: 'Interactive quiz platform with a React interface and FastAPI backend.',
    stack: ['React', 'FastAPI'],
    link: 'https://github.com/indy0114/2026-OSS-group5-project',
  },
  {
    title: 'N-CUBE-2025 summer project',
    description: 'School material sharing platform for students to upload and access study resources.',
    stack: ['React', 'Node.JS', 'Express'],
    link: 'https://github.com/Hjl1436/N-CUBE-2025-summer_team3',
  },
  {
    title: 'Logue',
    description: 'Blogging and archiving platform for sharing personal projects, music, reviews, essays, and other media.',
    stack: ['React', 'Node.JS', 'Express'],
    link: '',
  },
  {
    title: 'Working...',
    description: 'Working hard on it!',
    stack: [''],
    link: '',
  },
  
]

const contactLinks = {
  email: 'benny.seol@gmail.com',
  discord: 'https://discordapp.com/users/354759867925397504',
  github: 'https://github.com/indy0114',
}

const skillLevelLabels = {
  1: 'FAMILIAR',
  2: 'PROFICIENT',
  3: 'CORE',
}

function Header({ activeSection }) {
  const navRef = useRef(null)
  const [indicator, setIndicator] = useState({ x: 0, width: 0, visible: false })

  useLayoutEffect(() => {
    let frame
    let mounted = true

    const updateIndicator = () => {
      const nav = navRef.current
      const activeLink = nav?.querySelector(`a[href="#${activeSection}"]`)
      if (!nav || !activeLink) return

      const navRect = nav.getBoundingClientRect()
      const linkRect = activeLink.getBoundingClientRect()
      setIndicator({
        x: linkRect.left - navRect.left,
        width: linkRect.width,
        visible: true,
      })
    }

    const scheduleUpdate = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(updateIndicator)
    }

    scheduleUpdate()
    window.addEventListener('resize', scheduleUpdate)

    const resizeObserver = new ResizeObserver(scheduleUpdate)
    if (navRef.current) resizeObserver.observe(navRef.current)

    document.fonts?.ready.then(() => {
      if (mounted) scheduleUpdate()
    })

    return () => {
      mounted = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', scheduleUpdate)
      resizeObserver.disconnect()
    }
  }, [activeSection])

  return (
    <header className="site-header" aria-label="주요 메뉴">
      <a className="brand" href="#about" aria-label="첫 화면으로 이동">SDH.</a>
      <span className="nav-spacer" aria-hidden="true" />
      <nav ref={navRef}>
        {navItems.map((item) => (
          <a key={item} className={activeSection === item ? 'active' : ''} href={`#${item}`}>
            {item.toUpperCase()}
          </a>
        ))}
        <span
          className={`nav-indicator${indicator.visible ? ' visible' : ''}`}
          style={{ width: `${indicator.width}px`, transform: `translateX(${indicator.x}px)` }}
          aria-hidden="true"
        />
      </nav>
    </header>
  )
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}

function SkillLevel({ level }) {
  return (
    <span className="skill-level" aria-label={`숙련도 ${level}단계`}>
      <span className="skill-dots" aria-hidden="true">
        {Array.from({ length: level }, (_, index) => (
          <img key={index} src={asset('level-dot.svg')} alt="" />
        ))}
      </span>
      <span className="skill-level-label" aria-hidden="true">{skillLevelLabels[level]}</span>
    </span>
  )
}

function App() {
  const [activeSection, setActiveSection] = useState('about')
  const [copyLabel, setCopyLabel] = useState('Email')

  useEffect(() => { // 화면에 보이는 섹션을 감지해 네비게이션의 활성 메뉴를 변경
    let frame

    const updateActiveSection = () => {
      const marker = window.scrollY + window.innerHeight * 0.42
      const current = navItems.reduce((active, id) => {
        const section = document.getElementById(id)
        return section && section.offsetTop <= marker ? id : active
      }, navItems[0])

      setActiveSection(current)
    }

    const handleScroll = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(updateActiveSection)
    }

    updateActiveSection()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  useEffect(() => { // 마우스 휠 방향을 감지해 이전 또는 다음 섹션으로 부드럽게 이동
    const desktop = window.matchMedia('(min-width: 681px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let wheelAmount = 0
    let locked = false
    let resetTimer
    let unlockTimer

    const handleWheel = (event) => {
      if (!desktop.matches || reducedMotion.matches || event.ctrlKey) return

      event.preventDefault()
      if (locked) return

      wheelAmount += event.deltaY
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => { wheelAmount = 0 }, 140)

      if (Math.abs(wheelAmount) < 36) return

      const sections = navItems
        .map((id) => document.getElementById(id))
        .filter(Boolean)
      const currentIndex = sections.reduce((closest, section, index) => {
        const currentDistance = Math.abs(sections[closest].offsetTop - window.scrollY)
        const nextDistance = Math.abs(section.offsetTop - window.scrollY)
        return nextDistance < currentDistance ? index : closest
      }, 0)
      const direction = wheelAmount > 0 ? 1 : -1
      const nextIndex = Math.min(sections.length - 1, Math.max(0, currentIndex + direction))

      wheelAmount = 0
      if (nextIndex === currentIndex) return

      locked = true
      sections[nextIndex].scrollIntoView({ behavior: 'smooth', block: 'start' })
      unlockTimer = window.setTimeout(() => { locked = false }, 850)
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      window.removeEventListener('wheel', handleWheel)
      window.clearTimeout(resetTimer)
      window.clearTimeout(unlockTimer)
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactLinks.email)
      setCopyLabel('Copied!')
      window.setTimeout(() => setCopyLabel('Email'), 1600)
    } catch {
      window.location.href = `mailto:${contactLinks.email}`
    }
  }

  return (
    <div className="portfolio-shell">
      <Header activeSection={activeSection} />

      <main>
        <section className="hero section" id="about">
          <img className="glow hero-glow" src={asset('skills-glow.svg')} alt="" />
          <div className="hero-content">
            <p className="eyebrow">SOFTWARE DEVELOPER</p>
            <h1>SEOL DONGHWAN<br />PORTFOLIO</h1>
            <p className="hero-description">Computer Science, Hankuk University of Foreign Studies</p>
            <a className="explore-button" href="#skills">EXPLORE <span aria-hidden="true">↗</span></a>
          </div>
          <a className="scroll-cue" href="#skills"><span>SCROLL</span><i /></a>
        </section>

        <section className="skills section" id="skills">
          <img className="glow skills-glow" src={asset('skills-glow.svg')} alt="" />
          <div className="section-container">
            <SectionHeading eyebrow="TECHNICAL SKILLS" title="SKILLS" />
            <div className="skill-grid">
              {skillGroups.map((group) => (
                <article className="skill-card" key={group.title}>
                  <span className="card-accent" />
                  <h3>{group.title}</h3>
                  <ul>
                    {group.skills.map((skill) => (
                      <li key={skill.name}>
                        <span>{skill.name}</span>
                        <SkillLevel level={skill.level} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <p className="level-key"><span>○ FAMILIAR</span><span>○ ○ PROFICIENT</span><span>○ ○ ○ CORE</span></p>
          </div>
        </section>

        <section className="projects section" id="projects">
          <img className="glow projects-glow" src={asset('skills-glow.svg')} alt="" />
          <div className="section-container wide">
            <SectionHeading
              eyebrow="FEATURED WORK"
              title="PROJECTS"
              description="A selection of projects focused on practical problem solving and clean implementation."
            />
            <div className="project-grid">
              {projects.map((project) => {
                const Card = project.link ? 'a' : 'article'
                const linkProps = project.link
                  ? { href: project.link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${project.title} 프로젝트 열기` }
                  : {}

                return (
                  <Card className="project-card" key={project.title} {...linkProps}>
                    <span className="card-accent" />
                    <div className="project-title-row"><h3>{project.title}</h3><span aria-hidden="true">↗</span></div>
                    <p>{project.description}</p>
                    <div className="project-stack">
                      {project.stack.map((item) => <span key={item}>{item}</span>)}
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        <section className="contact section" id="contact">
          <img className="glow contact-glow" src={asset('contact-glow.svg')} alt="" />
          <div className="section-container">
            <SectionHeading eyebrow="GET IN TOUCH" title="CONTACT" />
            <div className="contact-actions">
              <button className="contact-button email" type="button" onClick={copyEmail}>
                <span className="contact-icon text-icon">@</span><strong>{copyLabel}</strong><span aria-hidden="true">↗</span>
              </button>
              <a className="contact-button" href={contactLinks.discord} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon"><img src={asset('discord-icon.png')} alt="" /></span><strong>Discord</strong><span aria-hidden="true">↗</span>
              </a>
              <a className="contact-button" href={contactLinks.github} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon"><img src={asset('github-icon.png')} alt="" /></span><strong>GitHub</strong><span aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="contact-note">EMAIL COPIES TO CLIPBOARD · SOCIAL BUTTONS OPEN LINKS</p>
          </div>
          <footer>© 2026 SDH.</footer>
        </section>
      </main>
    </div>
  )
}

export default App
