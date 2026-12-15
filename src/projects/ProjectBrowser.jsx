import { useState } from 'react'
import { ProjectCatalog } from './ProjectCatalog.js'
import { projectRecords } from './project-data.js'

const catalog = new ProjectCatalog(projectRecords)

function ProjectCard({ project }) {
  const Card = project.link ? 'a' : 'article'
  const linkProps = project.link
    ? { href: project.link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Open ${project.title} project` }
    : {}

  return (
    <Card className="project-card" {...linkProps}>
      <span className="card-accent" />
      <div className="project-title-row">
        <h3>{project.title}</h3>
        {project.link && <span aria-hidden="true">��</span>}
      </div>
      <p>{project.description}</p>
      {project.tags.length > 0 && (
        <div className="project-stack">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      )}
    </Card>
  )
}

export default function ProjectBrowser() {
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('')
  const projects = catalog.find({ query, tag })

  const clearFilters = () => {
    setQuery('')
    setTag('')
  }

  return (
    <>
      <div className="project-controls">
        <label>
          Search projects
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label>
          Technology
          <select value={tag} onChange={(event) => setTag(event.target.value)}>
            <option value="">All technologies</option>
            {catalog.tags.map((label) => <option key={label}>{label}</option>)}
          </select>
        </label>
        <button type="button" onClick={clearFilters}>Clear filters</button>
      </div>

      <p className="project-status" role="status">
        {projects.length === 0
          ? 'No projects match your filters.'
          : `Showing ${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`}
      </p>

      <div className="project-grid">
        {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
    </>
  )
}
