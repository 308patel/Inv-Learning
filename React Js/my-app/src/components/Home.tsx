import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl p-8 sm:p-10">
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
                    Dashboard
                </span>
                <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                    Welcome to My App
                </h1>
                <p className="mt-3 max-w-2xl text-base text-slate-600">
                    Manage your users, explore components, and test CRUD operations with a clean, responsive interface.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                        to="/users"
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition"
                    >
                        View Users
                    </Link>
                    <Link
                        to="/about"
                        className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 transition"
                    >
                        Learn More
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-semibold text-slate-900">User Management</h2>
                    <p className="mt-2 text-sm text-slate-600">
                        Create, list, and delete users seamlessly through connected API endpoints.
                    </p>
                </div>
                <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-semibold text-slate-900">Fast &amp; Responsive</h2>
                    <p className="mt-2 text-sm text-slate-600">
                        Built with Vite, React, TypeScript, and Tailwind CSS for instant feedback.
                    </p>
                </div>
                <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-semibold text-slate-900">Clean Navigation</h2>
                    <p className="mt-2 text-sm text-slate-600">
                        Client-side routing powered by React Router for smooth page transitions.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Home
