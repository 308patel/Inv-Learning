import { useEffect, useState } from "react"
import { API_ENDPOINTS } from '../../api-routes/index.ts';
import axios from 'axios';

function ListUsers() {
    interface Users{
        id:number,
        name:string,
        email:string,
        age:number
    }
    const [users, setUsers] = useState<Users[]>()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        const cancelToken = axios.CancelToken.source();

        const fetchUsers = async () => {
            try {
                setLoading(true)
                const res = await axios.get(API_ENDPOINTS.getUsers, {
                    cancelToken: cancelToken.token
                });
                console.log(">>>>>", res.data.data)
                if (res.status === 200) {
                    setUsers(res.data.data)
                }

            } catch (error) {
                if (axios.isCancel(error)) {
                    console.log('Request cancelled:', error.message);
                    return;
                }
            } finally {
                setLoading(false);
            }
        }

        fetchUsers()
    }, [])
    return (
        <>
            <div className="flex flex-col h-screen justify-item-center items-center">
                <h1>User List</h1>
                <table className="table-fixed text-white">
                    <thead className="bg-mist-700">
                        <tr className="p-4 m-2">
                            <th className="border-2 px-6 py-1">ID</th>
                            <th className="border-2 px-6 py-1">Name</th>
                            <th className="border-2 px-6 py-1">Email</th>
                            <th className="border-2 px-6 py-1">Age</th>
                            <th className="border-2 px-6 py-1">Update</th>
                            <th className="border-2 px-6 py-1">Delete</th>
                        </tr>
                    </thead>


                    {
                        users && users.length > 0 ? (
                            <tbody className="bg-mist-500 border-2">
                                {
                                    users.map((u) => (
                                        <tr className="border-2 p-4 m-2" key={u.id}>
                                            <td className="border-2 p-2 m-2">{u.id}</td>
                                            <td className="border-2 p-2 m-2">{u.name}</td>
                                            <td className="border-2 p-2 m-2">{u.email}</td>
                                            <td className="border-2 p-2 m-2">{u.age}</td>
                                            <td className="border-2 p-2 m-2">Update</td>
                                            <td className="border-2 p-2 m-2">Delete</td>
                                        </tr>
                                    ))
                                }

                            </tbody>) : <></>

                    }



                </table>
            </div>
        </>
    )
}

export default ListUsers