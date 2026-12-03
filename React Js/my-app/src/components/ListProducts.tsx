import { useEffect, useState } from "react"
import { API_ENDPOINTS } from '../api-routes/index.ts';
import axios from 'axios';
import { toast } from "react-toastify";

function ListUsers() {
    interface Product {
        id?: number,
        name: string,
        price: number,
        description : string
    }

    const [products, setProducts] = useState<Product[]>()
    const [newProduct, setNewProduct] = useState<Product>({
        id: 0,
        name: "",
        price: 0,
        description: ""
    })
    const [editingUser, setEditingUser] = useState<Product | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<any>(null);
    const fetchUsers = async () => {
        const cancelToken = axios.CancelToken.source();

        try {
            setLoading(true)
            const res = await axios.get(API_ENDPOINTS.getProducts, {
                cancelToken: cancelToken.token
            });
            console.log(">>>>>", res.data.data)
            if (res.status === 200) {
                setProducts(res.data.data)
            }

            if (res.status === 400 || res.status === 401 || res.status === 404 || res.status === 403) {
                setError(res.data.message)
            }

        } catch (error: any) {
            setError(error.message)
            if (axios.isCancel(error)) {
                console.log('Request cancelled:', error.message);
                return;
            }
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        fetchUsers()
    }, [])

    async function handleUpdateUser(e: any) {
        e.preventDefault();
        if (!editingUser?.id) return;
        const id = editingUser.id;
        try {
            const user = await axios.put(
                API_ENDPOINTS.updateProduct(id), { ...editingUser }
            )
            if (user.status === 200) {
                setProducts((prevProducts) => prevProducts?.map((p) => p.id === id ? user.data.data : p));
                setEditingUser(null);
            }

            if (user.status === 400 || user.status === 401 || user.status === 404 || user.status === 403) {
                setError(user.data.message)
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log("Error message:", error.message);
                console.log("Error code:", error.code);
                console.log("Response:", error.response);
                console.log("Request:", error.request);
                toast.error(`Error: ${error.response?.data?.message || error.message}`, {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                });
            } else {
                console.log("Unknown error:", error);
            }
            setError(error)
        }
    }

    async function handleCreateUser(e: any) {
        try {
            e.preventDefault()
            console.log("1. Before API call");

            const user = await axios.post(
                API_ENDPOINTS.createProduct, { ...newProduct },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            )
            console.log("2. API response:", user);
            if (user.status === 201) {
                setProducts((prevProducts) => [...(prevProducts || []), user.data.data]);
                setNewProduct({
                    id: 0,
                    name: "",
                    price: 0,
                    description: ""
                })
            }

            if (user.status === 400 || user.status === 401 || user.status === 404 || user.status === 403) {
                setError(user.data.message)
                toast.error(user.data.message, {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                });
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log("Error message:", error.message);
                console.log("Error code:", error.code);
                console.log("Response:", error.response);
                console.log("Request:", error.request);
                toast.error(`Error: ${error.response?.data?.message || error.message}`, {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                });
            } else {
                console.log("Unknown error:", error);
            }

            setError(error)
        }
    }

    async function handleDeleteUser(id: any) {
        try {
            const user = await axios.delete(
                API_ENDPOINTS.deleteProduct(id)
            )
            if (user.status === 200) {
                setProducts((prevProducts) => prevProducts?.filter((p) => p.id !== id));
                toast.success("Product deleted successfully", {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                });
            }

            if (user.status === 400 || user.status === 401 || user.status === 404 || user.status === 403) {
                setError(user.data.message)
            }
        } catch (error) {
            setError(error)

        }

    }
    return (
        <>
            <div className="py-10 px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto space-y-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">User List</h1>
                            <p className="mt-1 text-sm text-slate-500">Manage registered users and add new records.</p>
                        </div>
                        {loading && (
                            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
                                Loading...
                            </span>
                        )}
                    </div>

                    <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                <thead className="bg-slate-800 text-slate-100">
                                    <tr>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">ID</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Age</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Update</th>
                                        <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Delete</th>
                                    </tr>
                                </thead>

                                {
                                    products && products.length > 0 ? (
                                        <tbody className="divide-y divide-slate-200 bg-white">
                                            {
                                                products.map((p) => (
                                                    <tr className="hover:bg-slate-50 transition-colors" key={p.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{p.id}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-slate-700">{p.name}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">{p.price}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-slate-700">{p.description}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                type="button"
                                                                className="inline-flex items-center rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                                                                onClick={() => setEditingUser(p)}
                                                            >
                                                                Update
                                                            </button>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                className="inline-flex items-center rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-100 transition-colors cursor-pointer"
                                                                onClick={() => handleDeleteUser(p.id)}
                                                            >
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            }
                                        </tbody>
                                    ) : <></>
                                }
                            </table>
                        </div>
                    </div>

                    <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Add New User</h2>
                        <form method="get" action="#" className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                                    Name
                                    <input
                                        type="text"
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                        placeholder="Enter name"
                                        value={newProduct.name}
                                        onChange={(e) => setNewProduct((prev) => ({
                                            ...prev,
                                            name: e.target.value
                                        }))}
                                    />
                                </label>

                                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                    Email
                                    <input
                                        type="number"
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                        placeholder="Enter price"
                                        value={newProduct.price}
                                        onChange={(e) => setNewProduct((prev) => ({
                                            ...prev,
                                            price: e.target.valueAsNumber
                                        }))}
                                    />
                                </label>

                                <label htmlFor="age" className="block text-sm font-medium text-slate-700">
                                    Age
                                    <input
                                        type="text"
                                        className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                        placeholder="Enter description"
                                        value={newProduct.description}
                                        onChange={(e) => setNewProduct((prev) => ({
                                            ...prev,
                                            description: e.target.value
                                        }))}
                                    />
                                </label>
                            </div>

                            <div className="pt-2">
                                <button
                                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition cursor-pointer"
                                    onClick={(e) => handleCreateUser(e)}
                                >
                                    Submit
                                </button>
                            </div>
                        </form>
                    </div>

                    {error !== '' || error !== null && <p className="text-sm font-medium text-red-600">{error}</p>}
                </div>
            </div>

            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-lg font-semibold text-slate-900">Update User</h2>
                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleUpdateUser} className="space-y-4">
                            <label className="block text-sm font-medium text-slate-700">
                                Name
                                <input
                                    type="text"
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                    value={editingUser.name}
                                    onChange={(e) => setEditingUser((prev) => prev ? { ...prev, name: e.target.value } : null)}
                                    required
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Description
                                <input
                                    type="text"
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                    value={editingUser.description}
                                    onChange={(e) => setEditingUser((prev) => prev ? { ...prev, email: e.target.value } : null)}
                                    required
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Age
                                <input
                                    type="number"
                                    className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
                                    value={editingUser.price}
                                    onChange={(e) => setEditingUser((prev) => prev ? { ...prev, age: e.target.valueAsNumber } : null)}
                                    required
                                />
                            </label>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingUser(null)}
                                    className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}

export default ListUsers