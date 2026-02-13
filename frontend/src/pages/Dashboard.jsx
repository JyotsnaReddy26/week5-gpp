import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [recentProjects, setRecentProjects] = useState([]);
    const [myTasks, setMyTasks] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Tenant Stats
                if (user.tenantId) {
                    const tenantRes = await api.get(`/tenants/${user.tenantId}`);
                    setStats(tenantRes.data.data.stats);
                }

                // Fetch Recent Projects
                const projectsRes = await api.get('/projects?limit=5');
                setRecentProjects(projectsRes.data.data);

                // Fetch My Tasks
                const tasksRes = await api.get(`/tasks?assignedTo=${user.id}&status=todo`); // or all pending
                setMyTasks(tasksRes.data.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        fetchData();
    }, [user]);

    return (
        <Layout>
            <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Total Projects</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalProjects || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalUsers || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 text-sm font-medium">Total Tasks</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalTasks || 0}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Projects */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                    <div className="p-6 border-b">
                        <h2 className="text-lg font-semibold">Recent Projects</h2>
                    </div>
                    <div className="p-6">
                        {recentProjects.length > 0 ? (
                            <div className="space-y-4">
                                {recentProjects.map((project) => (
                                    <div key={project.id} className="flex justify-between items-center pb-4 border-b last:border-0 last:pb-0">
                                        <div>
                                            <h4 className="font-medium text-gray-900">{project.name}</h4>
                                            <p className="text-sm text-gray-500 truncate">{project.description}</p>
                                        </div>
                                        <span className={`px-2 py-1 text-xs rounded-full ${project.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {project.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm">No projects found.</p>
                        )}
                    </div>
                </div>

                {/* My Tasks */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                    <div className="p-6 border-b">
                        <h2 className="text-lg font-semibold">My Pending Tasks</h2>
                    </div>
                    <div className="p-6">
                        {myTasks.length > 0 ? (
                            <div className="space-y-4">
                                {myTasks.map((task) => (
                                    <div key={task.id} className="flex justify-between items-center pb-4 border-b last:border-0 last:pb-0">
                                        <div>
                                            <h4 className="font-medium text-gray-900">{task.title}</h4>
                                            <p className="text-sm text-gray-500">Priority: {task.priority}</p>
                                        </div>
                                        <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                                            {task.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm">No pending tasks.</p>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
