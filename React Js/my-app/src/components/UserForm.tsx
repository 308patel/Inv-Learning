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
        <>
            <div className="flex flex-col h-screen justify-center items-center">
                <form action="post">
                    <label htmlFor="username" className="p-2 m-2 font-bold text-2xl">Name</label>
                    <input type="text" name="username" className="border-2" onChange={ (e) => setUser((prev)=>({...prev, username: e.target.value}))} /><br />

                    <label htmlFor="email" className="p-2 m-2 font-bold text-2xl">Email </label>
                    <input type="email" name="email" ref={emailRef} className="border-2" onChange={ (e) => setUser((prev)=>({...prev, email: e.target.value}))} /><br />

                    <label htmlFor="gender" className="p-2 m-2 font-bold text-2xl">Gender </label>
                    <input type="radio" name="male" value={"male"} checked={user.gender === "male"} className="p-2 ml-4" onChange={ (e) => setUser((prev)=>({...prev, gender: e.target.value}))} /> Male
                    <input type="radio" name="female" value={"female"} checked={user.gender === "female"} className="p-2 ml-4" onChange={ (e) => setUser((prev)=>({...prev, gender: e.target.value}))}/> Female
                    <br />


                    <label htmlFor="hobies" className="p-2 m-2 font-bold text-2xl">Hobbies </label>
                    <div className="ml-30">
                        <label htmlFor="hobies" className="p-2 m-2">
                            <input
                                type="checkbox"
                                name="hobbies"
                                value="Reading"
                                checked={user.hobbies.includes("Reading")}
                                onChange={(e) =>
                                    setUser((prev) => ({
                                    ...prev,
                                    hobbies: e.target.checked
                                        ? [...prev.hobbies, e.target.value]
                                        : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                    }))
                                }
                                /> Reading
                        </label><br />
                        <label htmlFor="hobies" className="p-2 m-2">
                            <input
                                type="checkbox"
                                name="hobbies"
                                value="Gamming"
                                checked={user.hobbies.includes("Gamming")}
                                onChange={(e) =>
                                    setUser((prev) => ({
                                    ...prev,
                                    hobbies: e.target.checked
                                        ? [...prev.hobbies, e.target.value]
                                        : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                    }))
                                }
                                /> Gamming
                        </label><br />
                        <label htmlFor="hobies" className="p-2 m-2">
                        <input
                                type="checkbox"
                                name="hobbies"
                                value="Programming"
                                checked={user.hobbies.includes("Programming")}
                                onChange={(e) =>
                                    setUser((prev) => ({
                                    ...prev,
                                    hobbies: e.target.checked
                                        ? [...prev.hobbies, e.target.value]
                                        : prev.hobbies.filter((hobby) => hobby !== e.target.value),
                                    }))
                                }
                                /> Programming
                        </label><br />
                    </div>

                    <input type="submit" value="Submit" className="rounded-2xl bg-blue-500 text-white m-2 p-2" onClick={(e)=>handleSubmit(e) }
                    />

                    Search <input type="search" name="search" className="border-2" />
                </form>

                <h1>

                    {isUser ?
                        `Hello ${user.username} your email is ${user.email} and gender is ${user.gender}.your hobbies is ${user.hobbies.map((h)=>h)}` : ""
                    }
                </h1>
            </div>
        </>
    )
}

export default UserForm