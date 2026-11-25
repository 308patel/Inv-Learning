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
        <>
            <div className="flex flex-col h-screen justify-center items-center">
                <h1 className="text-5xl">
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
        </>
    )
}

export default Timer