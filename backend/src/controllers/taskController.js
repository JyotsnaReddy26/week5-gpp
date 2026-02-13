const { v4: uuidv4 } = require('uuid');
const logAudit = require('../utils/auditLogger');

const createTask = async (req, res) => {
    const db = req.db;
    const { projectId, title, description, assignedTo, priority, dueDate } = req.body;
    const { tenantId } = req.user;

    if (!projectId || !title) {
        return res.status(400).json({ success: false, message: 'Project ID and Title are required' });
    }

    try {
        // Verify project belongs to tenant
        const project = await db('projects').where({ id: projectId, tenant_id: tenantId }).first();
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        // Verify assigned user belongs to tenant
        if (assignedTo) {
            const user = await db('users').where({ id: assignedTo, tenant_id: tenantId }).first();
            if (!user) {
                return res.status(400).json({ success: false, message: 'Assigned user does not belong to this tenant' });
            }
        }

        const taskId = uuidv4();
        const newTask = {
            id: taskId,
            project_id: projectId,
            tenant_id: tenantId,
            title,
            description,
            status: 'todo',
            priority: priority || 'medium',
            assigned_to: assignedTo,
            due_date: dueDate
        };

        await db('tasks').insert(newTask);
        await logAudit(req, 'CREATE_TASK', 'task', taskId, { project_id: projectId });

        res.status(201).json({ success: true, data: newTask });
    } catch (error) {
        console.error('Create Task error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getTasks = async (req, res) => {
    const db = req.db;
    const { tenantId } = req.user;
    const { projectId, status, assignedTo } = req.query;

    try {
        let query = db('tasks').where({ tenant_id: tenantId });

        if (projectId) {
            query = query.where({ project_id: projectId });
        }
        if (status) {
            query = query.where({ status });
        }
        if (assignedTo) {
            query = query.where({ assigned_to: assignedTo });
        }

        // Join to get assignee name
        query.leftJoin('users', 'tasks.assigned_to', 'users.id')
            .select('tasks.*', 'users.full_name as assigneeName');

        const tasks = await query.orderBy('created_at', 'desc');
        res.json({ success: true, data: tasks });
    } catch (error) {
        console.error('Get Tasks error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateTaskStatus = async (req, res) => {
    const db = req.db;
    const { tenantId } = req.user;
    const { taskId } = req.params;
    const { status } = req.body;

    if (!['todo', 'in_progress', 'completed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    try {
        const task = await db('tasks').where({ id: taskId, tenant_id: tenantId }).first();
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        await db('tasks').where({ id: taskId }).update({ status });
        await logAudit(req, 'UPDATE_TASK_STATUS', 'task', taskId, { status });

        res.json({ success: true, data: { ...task, status } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { createTask, getTasks, updateTaskStatus };
