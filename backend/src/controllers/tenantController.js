const getTenant = async (req, res) => {
    const db = req.db;
    const { tenantId } = req.params;

    try {
        // Auth middleware usually ensures user belongs to tenant or is super admin.
        const tenant = await db('tenants').where({ id: tenantId }).first();
        if (!tenant) {
            return res.status(404).json({ success: false, message: 'Tenant not found' });
        }

        // Stats
        const totalUsers = await db('users').where({ tenant_id: tenantId }).count('id as count').first();
        const totalProjects = await db('projects').where({ tenant_id: tenantId }).count('id as count').first();
        const totalTasks = await db('tasks').where({ tenant_id: tenantId }).count('id as count').first();

        res.json({
            success: true,
            data: {
                ...tenant,
                stats: {
                    totalUsers: parseInt(totalUsers.count),
                    totalProjects: parseInt(totalProjects.count),
                    totalTasks: parseInt(totalTasks.count)
                }
            }
        });
    } catch (error) {
        console.error('Get Tenant error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getTenant };
