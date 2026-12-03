import { useState } from "react"
import '../index.css'
interface Task {
    id: number;
    description: string;
}
function Todo() {

    const [task, setTask] = useState<Task[]>([
        { id: 1, description: '' }
    ]);
    const [description, setDescription] = useState<string>('')
    const [inputField, setInputField] = useState<number | null>(null);
    const [newTask, setNewTask] = useState<string>('')
    function handleSetTask() {
        const data = {
            id: task[task.length - 1]?.id + 1 || 1,
            description: newTask
        }
        setTask((prev) => ([...prev, data]))
        setNewTask('')
    }
    function handleNewTask(e: string) {
        setNewTask(e)
    }

    function handleChangeInput(e: string) {
        setDescription(e)
    }

    function handleUpdate(e: any, id: number) {
        e.preventDefault()
        if (inputField === id) {
            setTask((prev) =>
                prev.map((t) =>
                    t.id === id
                        ? { ...t, description: description }
                        : t
                )
            );
            setInputField(null)
            setDescription('');

        } else {
            const selectedTask = task.find((t) => t.id === id);
            setDescription(selectedTask?.description || "");
            setInputField(id);
        }
    }

    function handleDelete(id: number) {
        const tasks = task.filter((t) =>
            t.id !== id)
        setTask([...tasks])
    }

    return (
        <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="bg-white shadow-sm ring-1 ring-slate-200 rounded-xl p-6">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-4">Todo List</h1>

                {task.length > 0 ? (
                    <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-800 text-slate-100">
                                <tr>
                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">ID</th>
                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">Description</th>
                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">Update</th>
                                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">Delete</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                                {task.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-medium text-slate-900">{t.id}</td>
                                        <td className="px-4 py-3 text-slate-700">
                                            {inputField === t.id ? (
                                                <input
                                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                                    type="text"
                                                    value={description}
                                                    onChange={(e) => handleChangeInput(e.target.value)}
                                                />
                                            ) : (
                                                t.description
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                key={t.id}
                                                className="inline-flex items-center rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                                                onClick={(e) => handleUpdate(e, t.id)}
                                            >
                                                Update
                                            </button>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                key={t.id}
                                                className="inline-flex items-center rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-100 transition-colors cursor-pointer"
                                                onClick={() => handleDelete(t.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-sm text-slate-500 py-4 text-center">No Data Available</p>
                )}

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <input
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        type="text"
                        name="description"
                        id="#desc"
                        placeholder="Add task description..."
                        value={newTask}
                        onChange={(e) => handleNewTask(e.target.value)}
                        required
                    />

                    <button
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer"
                        onClick={handleSetTask}
                    >
                        Add Task
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Todo