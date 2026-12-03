import { useRef, useState } from "react";


function UserForm() {
    const [isUser, setIsUser] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null)
    
    interface User {
    username: string;
    email: string;
    gender: string;
    search: string;
    hobbies: string[];
}
    const [user, setUser] = useState<User>({
        username: "",
        email: "",
        gender: "",
        search:"",
        hobbies: []
    })

    function handleSubmit(e:any) {
        e.preventDefault()
        if (user.email === "") {
            emailRef.current?.focus()
        } 
        console.log(">>>>>>>>>>>>>>>>>", user)
        if (user.email !== '' && user.username !== '' && user.gender !== '' && user.hobbies.length >= 1) {
            setIsUser(true)
        }else{
            setIsUser(false)
        }
    }
   

    return (
        <div className="max-w-xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">User Form</h1>
                <form action="post" className="space-y-5">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
                        <input
                            type="text"
                            name="username"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            onChange={(e) => setUser((prev) => ({ ...prev, username: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            name="email"
                            ref={emailRef}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            onChange={(e) => setUser((prev) => ({ ...prev, email: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-slate-700 mb-2">Gender</label>
                        <div className="flex items-center gap-6 text-sm text-slate-700">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="male" value={"male"} checked={user.gender === "male"} className="text-indigo-600 focus:ring-indigo-500" onChange={(e) => setUser((prev) => ({ ...prev, gender: e.target.value }))} /> Male
                            </label>
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="female" value={"female"} checked={user.gender === "female"} className="text-indigo-600 focus:ring-indigo-500" onChange={(e) => setUser((prev) => ({ ...prev, gender: e.target.value }))} /> Female
                            </label>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="hobies" className="block text-sm font-medium text-slate-700 mb-2">Hobbies</label>
                        <div className="flex flex-col gap-2 text-sm text-slate-700">
                            <label htmlFor="hobies" className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="hobbies"
                                    value="Reading"
                                    checked={user.hobbies.includes("Reading")}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    onChange={(e) =>
                                        setUser((prev) => ({
                                            ...prev,
                                            hobbies: e.target.checked
                                                ? [...prev.hobbies, e.target.value]
                                                : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                        }))
                                    }
                                /> Reading
                            </label>
                            <label htmlFor="hobies" className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="hobbies"
                                    value="Gamming"
                                    checked={user.hobbies.includes("Gamming")}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    onChange={(e) =>
                                        setUser((prev) => ({
                                            ...prev,
                                            hobbies: e.target.checked
                                                ? [...prev.hobbies, e.target.value]
                                                : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                        }))
                                    }
                                /> Gamming
                            </label>
                            <label htmlFor="hobies" className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="hobbies"
                                    value="Programming"
                                    checked={user.hobbies.includes("Programming")}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    onChange={(e) =>
                                        setUser((prev) => ({
                                            ...prev,
                                            hobbies: e.target.checked
                                                ? [...prev.hobbies, e.target.value]
                                                : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                        }))
                                    }
                                /> Programming
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Search</label>
                        <input type="search" name="search" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
                    </div>

                    <input
                        type="submit"
                        value="Submit"
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
                        onClick={(e) => handleSubmit(e)}
                    />
                </form>

                {isUser && (
                    <div className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
                        {`Hello ${user.username} your email is ${user.email} and gender is ${user.gender}.your hobbies is ${user.hobbies.map((h) => h)}`}
                    </div>
                )}
            </div>
        </div>
    )
}

export default UserForm