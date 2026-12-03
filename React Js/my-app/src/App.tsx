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
import Footer from './components/Footer'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
function App() {

  // const profile = {
  //   name: 'Jaydeep Patel',
  //   designation: 'Software Engineer',
  //   email: 'jaydeep@example.com',
  // }
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {/* <UserCard name={profile.name} designation={profile.designation} email={profile.email} /> */}
      {/* <UseState /> */}
      {/* <Todo /> */}
      {/* <Timer /> */}
      {/* <UserForm /> */}
      {/* <ListUsers /> */}
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="light"
        />
        <Layout />
        <main className="flex-1">
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/home' element={<Home />} />
            <Route path='/users' element={<ListUsers/>} />
            <Route path='/about' element={<About/>} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </div>     
  )
}

export default App
