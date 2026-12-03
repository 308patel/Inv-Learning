function About() {
    return (
        <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl p-8 sm:p-10 space-y-6">
                <div>
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
                        About
                    </span>
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                        About This Application
                    </h1>
                    <p className="mt-3 text-base text-slate-600 leading-relaxed">
                        This React application demonstrates modern frontend patterns including component composition,
                        state management, client-side routing, and REST API integration.
                    </p>
                </div>

                <div className="border-t border-slate-200 pt-6">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                        Tech Stack
                    </h2>
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {["React 19", "TypeScript", "Tailwind CSS", "React Router"].map((tech) => (
                            <div
                                key={tech}
                                className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-200 text-center"
                            >
                                {tech}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default About
