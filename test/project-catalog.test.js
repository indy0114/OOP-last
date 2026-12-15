import assert from 'node:assert/strict'
import test from 'node:test'
import { Project, ProjectCatalog } from '../src/projects/ProjectCatalog.js'
import { projectRecords } from '../src/projects/project-data.js'

const originalIds = ['quizzly', 'n-cube-2025', 'logue', 'working']
const ids = (projects) => projects.map((project) => project.id)

test('the original four cards keep their order and optional links', () => {
  const catalog = new ProjectCatalog(projectRecords)
  const projects = catalog.find()

  assert.deepEqual(ids(projects), originalIds)
  assert.deepEqual(
    projects.map((project) => project.link),
    [
      'https://github.com/indy0114/2026-OSS-group5-project',
      'https://github.com/Hjl1436/N-CUBE-2025-summer_team3',
      null,
      null,
    ],
  )
  assert.deepEqual(projects[3].tags, [])
  assert.deepEqual(catalog.tags, ['React', 'FastAPI', 'Node.js', 'Express'])
})

test('search matches title, description and tags and combines with an exact tag', () => {
  const catalog = new ProjectCatalog(projectRecords)

  assert.deepEqual(ids(catalog.find({ query: '  QUIZZLY  ' })), ['quizzly'])
  assert.deepEqual(ids(catalog.find({ query: 'node.js' })), ['n-cube-2025', 'logue'])
  assert.deepEqual(
    ids(catalog.find({ query: '  StuDy ReSouRCes ', tag: ' Node.JS ' })),
    ['n-cube-2025'],
  )
  assert.deepEqual(catalog.find({ query: 'FastAPI', tag: 'Node.js' }), [])
})

test('no matches, clearing the conditions and editing a result leave the catalog intact', () => {
  const catalog = new ProjectCatalog(projectRecords)
  const original = catalog.find()

  assert.deepEqual(catalog.find({ query: 'zzzz' }), [])
  const filtered = catalog.find({ tag: 'FastAPI' })
  assert.deepEqual(ids(filtered), ['quizzly'])
  filtered.pop()
  assert.deepEqual(catalog.find({ query: '   ', tag: '' }), original)
  assert.deepEqual(ids(catalog.find()), originalIds)
})

test('an unknown filter throws and the next valid search still works', () => {
  const catalog = new ProjectCatalog(projectRecords)

  assert.throws(() => catalog.find({ tag: 'Rust' }), /Unknown project tag/)
  assert.deepEqual(ids(catalog.find({ tag: 'FastAPI' })), ['quizzly'])
  assert.deepEqual(ids(catalog.find()), originalIds)
})

test('a project rejects a blank title, blank tag or invalid link', () => {
  const record = projectRecords[0]

  assert.throws(() => new Project({ ...record, title: '   ' }), /Project title/)
  assert.throws(() => new Project({ ...record, tags: [''] }), /Project tag/)
  assert.throws(() => new Project({ ...record, link: '/quizzly' }), /HTTPS URL/)
})

test('the catalog rejects duplicate project IDs', () => {
  const first = projectRecords[0]
  assert.throws(
    () => new ProjectCatalog([first, { ...first, title: 'Another project' }]),
    /Duplicate project ID/,
  )
})

test('adding a data record supplies a selectable tag without changing the search code', () => {
  const tags = [' Python ', 'python']
  const sample = {
    id: 'sample',
    title: 'Sample project',
    description: 'A data-processing example.',
    tags,
  }
  const catalog = new ProjectCatalog([...projectRecords, sample])
  tags.push('Extra')

  assert.deepEqual(catalog.tags, ['React', 'FastAPI', 'Node.js', 'Express', 'Python'])
  assert.deepEqual(ids(catalog.find({ tag: 'Python' })), ['sample'])
  assert.deepEqual(catalog.find({ tag: 'Python' })[0].tags, ['Python'])
  assert.deepEqual(ids(catalog.find()), [...originalIds, 'sample'])
  assert.deepEqual(catalog.find({ query: 'Extra' }), [])
})
