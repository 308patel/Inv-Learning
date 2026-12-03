import { useEffect, useState } from "react"

function Timer() {

    const [time, setTime] = useState(1000)

    useEffect(() => {
        // setTime(setInterval((prev:number)=>{
        //     prev=prev+1000
        //     console.log("ticking...");
        // }, 1000))
        const timer: number = setInterval(() => {
            setTime((prev: number) => prev + 1000);
            console.log("ticking...", timer);
        }, 1000);

        return (() => {
            clearInterval(time)
        })
    }, [])

    return (
        <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl px-10 py-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Elapsed Time
                </p>
                <h1 className="text-5xl font-mono font-bold tracking-tight text-slate-900">
                    {
                        Math.floor(time / 3600000)
                    }:
                    {
                        Math.floor((time % 3600000) / 60000)
                    }:
                    {
                        Math.floor((time % 60000) / 1000)
                    }
                </h1>
            </div>
        </div>
    )
}

export default Timer