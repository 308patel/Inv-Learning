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
        <div className='max-w-md mx-auto py-12 px-4'>
            <div className='bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl p-6 space-y-6'>
                <div>
                    <p className='text-sm font-medium text-slate-500'>Name</p>
                    <p className='text-lg font-semibold text-slate-900 mt-0.5'>{user.name}</p>
                    <input
                        className='mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
                        placeholder='Type Name...'
                        defaultValue={user.name}
                        type="text"
                        onChange={(e) => handleInputChange(e.target.value)}
                    />
                </div>

                <div className='border-t border-slate-200 pt-4 flex items-center justify-between'>
                    <div>
                        <p className='text-sm font-medium text-slate-500'>Age</p>
                        <p className='text-2xl font-bold text-slate-900'>{age}</p>
                    </div>
                    <input
                        className='rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer'
                        type="button"
                        onClick={incrementAge}
                        value="Increase Age"
                    />
                </div>
            </div>
        </div>
    )
}

export default UseState;