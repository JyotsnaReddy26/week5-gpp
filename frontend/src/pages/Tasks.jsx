import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Tasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                // Fetch tasks assigned to me
                const res = await api.get(`/tasks?assignedTo=${user.id}`);
                setTasks(res.data.data);
            } catch (error) {
                console.error('Error fetching tasks:', error);
            }
        };
        fetchTasks();
    }, [user.id]);

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
            // Update local state
            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    return (
        <Layout>
            <h1 className="text-2xl font-bold mb-6">My Tasks</h1>
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {tasks.map((task) => (
                        <li key={task.id} className="px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                                    <p className="text-sm text-gray-500">{task.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">Due: {task.due_date || 'No due date'}</p>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${task.priority === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {task.priority}
                                    </span>
                                    <select
                                        value={task.status}
                                        onChange={(e) => handleStatusUpdate(task.id, e.target.value)}
                                        className="block py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>
                        </li>
                    ))}
                    {tasks.length === 0 && <li className="px-6 py-4 text-gray-500 text-center">No tasks assigned to you.</li>}
                </ul>
            </div>
        </Layout>
    );
};

export default Tasks;
