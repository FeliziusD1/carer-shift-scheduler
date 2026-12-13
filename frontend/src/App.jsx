import { useState, useEffect } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import {useDraggable, DragDropProvider } from '@dnd-kit/react'

function CarerCard({ carer }) {
  const { ref } = useDraggable({ id: `carer-${carer.carer_id}` })
  return <p ref={ref}>  {carer.first_name}</p>
}

function App() {
  const [count, setCount] = useState(0)
  const [selectedDate, setSelectedDate] = useState('2026-11-02')
  const [coverageBlocks, setCoverageBlocks] = useState([])
  const [carers, setCarers] = useState([])
  const [assignments, setAssignment] = useState([])

  useEffect(() => {
    async function loadCoverageBlocks() {
      const response = await fetch( `http://127.0.0.1:8000/coverage_blocks?date=${selectedDate}`)
      const block = await response.json()

      setCoverageBlocks(block)

      const blockIds = block.map((block) => block.block_id)
      const assignmentUrls = blockIds.map((id) => `http://127.0.0.1:8000/assignments?block_id=${id}`)
      const responses = await Promise.all(assignmentUrls.map((url) => fetch(url)))
      const assignmentGroups = await Promise.all(responses.map((response) => response.json()))
      const Allasignments = assignmentGroups.flat()

      setAssignment(Allasignments)
    }

    loadCoverageBlocks()
  }, [selectedDate])

  useEffect(() => {
    async function loadCarers() {
      const response = await fetch( 'http://127.0.0.1:8000/carers')
      const carer_data = await response.json()
      setCarers(carer_data)
    }

    loadCarers()
  }, [])

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Care Home Rota</h1>
          <label htmlFor='rota-date'>Choose a date:</label>
          <input
            id="rota-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
          <div className='rota-layout'> 
            <section className="coverage-section">
              <h2> Coverage Blocks </h2>
              {coverageBlocks.map((block) => (
                <div key={block.block_id} className='coverage-card'>
                  <h4>{block.block_label}</h4> {block.block_start_time} - {block.block_end_time} - carers required: {block.carers_required} - senior required: {block.senior_carer_required ? 'Yes': 'No'}
                  {assignments
                    .filter((assignment) => assignment.block_id === block.block_id)
                    .map((assignment) => (
                      <p key={assignment.assignment_id}> {carers.find((carer) => carer.carer_id === assignment.carer_id)?.first_name} {assignment.carer_id} . {assignment.assigned_start_time} - {assignment.assigned_end_time} </p>
                    ))}
                </div>
              ))}
            </section>

            <section className='carers-section'>
              <h2> Carers </h2>
              {carers.map((carer) => (
                <p key={carer.carer_id} className='carer-card'>{carer.first_name} {carer.last_name} - {carer.carer_role}</p>
              ))}
            </section>
          </div>

          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
