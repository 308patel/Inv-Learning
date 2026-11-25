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
        <>

            {task.length > 0 ?
                <table className="table-fixed">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Description</th>
                            <th>Update</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {task.map((t) =>
                            <tr key={t.id}>
                                <td className="m-2 p-2">{t.id}</td>
                                <td className="m-2 p-2">
                                    {inputField === t.id ?
                                        (<input className="border-2" type="text" value={description}
                                            onChange={(e) => handleChangeInput(e.target.value)} />) : (t.description)}
                                </td>
                                <td className="m-2 p-2" >
                                    <button key={t.id} className="rounded-full bg-emerald-600 text-white" onClick={(e) => handleUpdate(e, t.id)}>Update</button>
                                </td>
                                <td className="m-2 p-2">
                                    <button key={t.id} className="rounded-full bg-red-600 text-white" onClick={() => handleDelete(t.id)}>Delete</button>
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
                : "No Data Available"
            }

            <br />
            <input className="border-2" type="text" name="description"
                id="#desc" placeholder="Add task description..."
                value={newTask}
                onChange={(e) => handleNewTask(e.target.value)} required />

            <button className="rounded-full bg-blue-500 text-white" onClick={handleSetTask}>
                Add Task
            </button>
        </>
    )
}

export default Todo