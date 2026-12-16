import { createContext, useCallback, useState } from 'react'
export const CartContext = createContext()

export function Root({children}) {
  const [cart, setCart] = useState([]);
  const [loggedInUser, setLoggedInUser] = useState(localStorage.getItem("loggedInUser") === "true");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

const handleRemove = useCallback((id) => {
    const idx = cart.findIndex(item => item.id == id);
    if (idx !== -1) {
        cart.splice(idx, 1);
        setCart([...cart]);
    }
}, [cart])
console.log("logged cont", loggedInUser);
  return (
    <CartContext.Provider value={{ cart, setCart, handleRemove, loggedInUser, setLoggedInUser, token, setToken, user, setUser }}>
        {children}
    </CartContext.Provider>
  )
}
export default Root