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
        <>
            <Header />
            <Navbar />
            <button className="center-item" onClick={()=>handleClickCard(showCard)}> Show Card</button>
            {showCard && 
                <div id="center">
                    <div id='box'>
                        <div className="user-card">
                            <h2>User Name: {name}</h2>
                            <p>Email: {email}</p>
                            <p>Designation: {designation}</p>
                        </div>
                    </div>
                </div>
            }
            <Footer />
        </>
    )
}


export default UserCard