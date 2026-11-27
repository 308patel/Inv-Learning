import { BrowserRouter, Link } from 'react-router-dom'

function Navbar() {
    return (
        <nav >
            <ul>
                <li><Link to="/home">Home</Link></li>
                <li><Link to="/users">Users</Link></li>
                <li><Link to="/about">About</Link></li>
            </ul>
        </nav>
    )
}
export default Navbar