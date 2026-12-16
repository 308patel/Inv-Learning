import { createContext,  useEffect,  useState } from "react";

export const Context = createContext();

const ContextProvider = ({ children }) => {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [page, setPage] = useState('Dashboard');

    useEffect(()=>{
        if (!token) setToken(localStorage.getItem('token'));
        if (!user) setUser(JSON.parse(localStorage.getItem('user')))
    }, [token, user])

    return (
        <Context.Provider value={{user, token, setUser, setToken, page, setPage}}>
            {children}
        </Context.Provider>
    )
}

export default ContextProvider;