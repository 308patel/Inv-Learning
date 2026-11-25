import './App.css'
import Timer from './components/Timer'
import Todo from './components/Todo'
import UserCard from './components/UserCard'
import UserForm from './components/UserForm'
import ListUsers from './components/Users/ListUsers'
import UseState from './components/UseState'

function App() {

  const profile = {
    name: 'Jaydeep Patel',
    designation: 'Software Engineer',
    email: 'jaydeep@example.com',
  }
  return (
    <>
        {/* <UserCard name={profile.name} designation={profile.designation} email={profile.email} /> */}
      {/* <UseState /> */}
      {/* <Todo /> */}
      {/* <Timer /> */}
      {/* <UserForm /> */}
      <ListUsers />
    </>     
  )
}

export default App
