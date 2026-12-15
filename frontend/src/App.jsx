import { useState, useEffect } from 'react'
import './App.css'
import {useDraggable, DragDropProvider } from '@dnd-kit/react'

function CarerCard({ carer }) {
  const { ref } = useDraggable({ id: `carer-${carer.carer_id}` })
  return <p ref={ref}>  {carer.first_name}</p>
}

function App() {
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
    <DragDropProvider> 
      <section id="center">
        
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
                  <h3>{block.block_label}</h3> <p>{block.block_start_time} - {block.block_end_time} - carers required: {block.carers_required} - senior required: {block.senior_carer_required ? 'Yes': 'No'}</p>
                  {assignments
                    .filter((assignment) => assignment.block_id === block.block_id)
                    .map((assignment) => (
                      <p key={assignment.assignment_id} className="assignment-row"> {carers.find((carer) => carer.carer_id === assignment.carer_id)?.first_name} {carers.find((carer) => carer.carer_id === assignment.carer_id)?.last_name}: {assignment.assigned_start_time} - {assignment.assigned_end_time} </p>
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

          
        </div>
        
      </section>

    </DragDropProvider>
    )
    
  }

  

export default App
