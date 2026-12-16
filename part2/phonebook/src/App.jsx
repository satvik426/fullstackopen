import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState({ message: null, type: 'success' })

  useEffect(() => {
    personService.getAll().then((initialPersons) => {
      setPersons(initialPersons)
    })
  }, [])

  const showMessage = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification({ message: null, type: 'success' })
    }, 4000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find(
      (person) => person.name.toLowerCase() === newName.trim().toLowerCase()
    )

    if (existing) {
      const ok = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!ok) {
        return
      }

      const changedPerson = { ...existing, number: newNumber }
      personService
        .update(existing.id, changedPerson)
        .then((returnedPerson) => {
          setPersons(persons.map((p) => (p.id !== existing.id ? p : returnedPerson)))
          setNewName('')
          setNewNumber('')
          showMessage(`Updated ${returnedPerson.name}`)
        })
        .catch((error) => {
          const msg =
            error.response?.data?.error ||
            `Information of ${existing.name} has already been removed from server`
          showMessage(msg, 'error')
          if (error.response?.status === 404) {
            setPersons(persons.filter((p) => p.id !== existing.id))
          }
        })
      return
    }

    const personObject = {
      name: newName.trim(),
      number: newNumber,
    }

    personService
      .create(personObject)
      .then((returnedPerson) => {
        setPersons(persons.concat(returnedPerson))
        setNewName('')
        setNewNumber('')
        showMessage(`Added ${returnedPerson.name}`)
      })
      .catch((error) => {
        showMessage(error.response?.data?.error || 'Could not add person', 'error')
      })
  }

  const handleDelete = (person) => {
    if (!window.confirm(`Delete ${person.name} ?`)) {
      return
    }

    personService
      .remove(person.id)
      .then(() => {
        setPersons(persons.filter((p) => p.id !== person.id))
        showMessage(`Deleted ${person.name}`)
      })
      .catch(() => {
        showMessage(
          `Information of ${person.name} has already been removed from server`,
          'error'
        )
        setPersons(persons.filter((p) => p.id !== person.id))
      })
  }

  const filteredPersons = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification.message} type={notification.type} />
      <Filter filter={filter} onChange={(e) => setFilter(e.target.value)} />

      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={(e) => setNewName(e.target.value)}
        newNumber={newNumber}
        onNumberChange={(e) => setNewNumber(e.target.value)}
      />

      <h3>Numbers</h3>
      <Persons persons={filteredPersons} onDelete={handleDelete} />
    </div>
  )
}

export default App
