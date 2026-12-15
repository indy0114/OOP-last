function normalize(text) {
  return text.trim().toLowerCase()
}

function requiredText(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`${field} must be a non-empty string.`)
  }
  return value.trim()
}

export class Project {
  #id
  #title
  #description
  #tags
  #link

  constructor({ id, title, description, tags = [], link = null }) {
    this.#id = requiredText(id, 'Project ID')
    this.#title = requiredText(title, 'Project title')
    this.#description = requiredText(description, 'Project description')

    if (!Array.isArray(tags)) {
      throw new TypeError('Project tags must be an array.')
    }
    const uniqueTags = new Map()
    for (const value of tags) {
      const label = requiredText(value, 'Project tag')
      const key = normalize(label)
      if (!uniqueTags.has(key)) uniqueTags.set(key, label)
    }
    this.#tags = Object.freeze([...uniqueTags.values()])

    if (link !== null) {
      link = requiredText(link, 'Project link')
      if (!link.toLowerCase().startsWith('https://') || !URL.canParse(link)) {
        throw new TypeError('Project link must be an absolute HTTPS URL.')
      }
    }
    this.#link = link
  }

  get id() { return this.#id }
  get title() { return this.#title }
  get description() { return this.#description }
  get tags() { return this.#tags }
  get link() { return this.#link }

  matches(query, tag) {
    const matchesTag = tag === '' || this.#tags.some((label) => normalize(label) === tag)
    const searchable = [this.#title, this.#description, ...this.#tags]
    return matchesTag && searchable.some((value) => normalize(value).includes(query))
  }
}

export class ProjectCatalog {
  #projects
  #tags

  constructor(records) {
    const ids = new Set()
    const uniqueTags = new Map()

    this.#projects = records.map((record) => {
      const project = new Project(record)
      if (ids.has(project.id)) {
        throw new TypeError(`Duplicate project ID: ${project.id}`)
      }
      ids.add(project.id)

      for (const label of project.tags) {
        const key = normalize(label)
        if (!uniqueTags.has(key)) uniqueTags.set(key, label)
      }
      return project
    })
    this.#tags = Object.freeze([...uniqueTags.values()])
  }

  get tags() { return this.#tags }

  find({ query = '', tag = '' } = {}) {
    const keyword = normalize(query)
    const tagKey = normalize(tag)

    if (tagKey !== '' && !this.#tags.some((label) => normalize(label) === tagKey)) {
      throw new RangeError(`Unknown project tag: ${tag}`)
    }

    return this.#projects.filter((project) => project.matches(keyword, tagKey))
  }
}
