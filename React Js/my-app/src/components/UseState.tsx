import { useState } from 'react';
import '../index.css'

function UseState() {
    const [user, setUser] = useState({ name: "jaydeep" })
    const [age, setAge] = useState(0)
    function handleInputChange(e: string) {
        setUser({ ...user, name: e })
    }

    function incrementAge() {
        setAge((prev: number) => { return prev + 1 })
    }
    return (
        <div className='flex flex-col h-screen justify-center items-center' >
            <div className='m-2'>
                <p className=' '>{user.name}</p>
                <input className=' mt-2 border-2 border-black-200' placeholder='Type Name...' defaultValue={user.name} type="text" onChange={(e) => handleInputChange(e.target.value)} />
            </div>

            <div className=' m-2'>
                <p className=''>{age}</p>
                <input className=' border-2 m-3 p-3 border-black ' type="button" onClick={incrementAge} value="Incress Age" />
            </div>
        </div>
    )
}

export default UseState;