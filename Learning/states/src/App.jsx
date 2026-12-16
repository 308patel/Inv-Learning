import { useContext } from 'react'
import './App.css'
import './index.css'
import { CartContext } from './context.jsx'
import CartPage from './Cart'
import { Route, Routes } from 'react-router-dom'
import Home from './Home'
import Shop from './Shop'
import ProtectedRoute from './ProtectedRoute.jsx'
import Login from './Login.jsx'
import Contactus from './Contactus.jsx'
import { Toaster } from 'react-hot-toast'
import Navbar from './Navbar.jsx'

function App() {
  const { cart, token, setToken, user, setUser, handleRemove } = useContext(CartContext);
  return (<>
    <Toaster />
    <Navbar />
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Home />} />
        <Route path='/contactus' element={<Contactus />} />
        <Route path='/cart' element={<CartPage cart={cart} removeCart={handleRemove} />} />
        <Route path='/shop' element={<Shop />} />

      </Route>
      <Route path='/login' element={<Login />} />

    </Routes>
    
  </>
  )
}

export default App
