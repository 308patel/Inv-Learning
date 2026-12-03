import { useState } from "react"
import Footer from "./Footer"
import Header from "./Header"
import Navbar from "./Navbar"

function UserCard({ name, designation, email }: {name:string, designation: string, email: string}) {
    const [showCard, setShowCard] = useState(true)
    function handleClickCard(e:any){
        setShowCard(!e)
    }
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />
            <Navbar />
            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 gap-6">
                <button
                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
                    onClick={() => handleClickCard(showCard)}
                >
                    Show Card
                </button>
                {showCard && (
                    <div className="w-full max-w-md bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl p-6 space-y-2">
                        <h2 className="text-lg font-bold text-slate-900">User Name: {name}</h2>
                        <p className="text-sm text-slate-600">Email: {email}</p>
                        <p className="text-sm font-medium text-indigo-600">Designation: {designation}</p>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    )
}


export default UserCard