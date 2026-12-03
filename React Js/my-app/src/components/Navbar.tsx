import { NavLink } from 'react-router-dom'

function Navbar() {
    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`;

    return (
        <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                            R
                        </div>
                        <span className="text-lg font-bold tracking-tight text-slate-900">
                            My App
                        </span>
                    </div>
                    <ul className="flex items-center gap-2">
                        <li>
                            <NavLink to="/home" className={linkClass}>
                                Home
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/users" className={linkClass}>
                                Users
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/about" className={linkClass}>
                                About
                            </NavLink>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
