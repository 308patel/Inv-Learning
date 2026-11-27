import './App.css'
// import Timer from './components/Timer'
// import Todo from './components/Todo'
// import UserCard from './components/UserCard'
// import UserForm from './components/UserForm'
// import UseState from './components/UseState'
import ListUsers from './components/ListUsers'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './components/Home'
import About from './components/About'
import Layout from './components/Layout'

function App() {

  // const profile = {
  //   name: 'Jaydeep Patel',
  //   designation: 'Software Engineer',
  //   email: 'jaydeep@example.com',
  // }
  return (
    <>
        {/* <UserCard name={profile.name} designation={profile.designation} email={profile.email} /> */}
      {/* <UseState /> */}
      {/* <Todo /> */}
      {/* <Timer /> */}
      {/* <UserForm /> */}
      {/* <ListUsers /> */}
      <BrowserRouter>
      <Layout />
        <Routes>
          <Route path='/home' element={<Home />} />
          <Route path='/users' element={<ListUsers/>} />
          <Route path='/about' element={<About/>} />
        </Routes>
      </BrowserRouter>
    </>     
  )
}

export default App
