import mongoose from 'mongoose'

if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

const password = process.argv[2]
const url = `mongodb+srv://fullstack:${password}@cluster0.1hpszea.mongodb.net/phonebookApp?retryWrites=true&w=majority&appName=Cluster0`

mongoose.set('strictQuery', false)
await mongoose.connect(url)

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (process.argv.length === 3) {
  const persons = await Person.find({})
  console.log('phonebook:')
  persons.forEach((person) => {
    console.log(`${person.name} ${person.number}`)
  })
  await mongoose.connection.close()
} else if (process.argv.length >= 5) {
  const person = new Person({
    name: process.argv[3],
    number: process.argv[4],
  })
  await person.save()
  console.log(`added ${person.name} number ${person.number} to phonebook`)
  await mongoose.connection.close()
} else {
  console.log('provide both name and number')
  await mongoose.connection.close()
}
