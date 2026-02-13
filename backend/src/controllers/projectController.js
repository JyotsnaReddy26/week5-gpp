const { v4: uuidv4 } = require('uuid');
const logAudit = require('../utils/auditLogger');

const createProject = async (req, res) => {
    const db = req.db;
    const { name, description, status } = req.body;
    const { tenantId, userId } = req.user;

    if (!name) {
        return res.status(400).json({ success: false, message: 'Project name is required' });
    }

    try {
        // Check project limits
        const tenant = await db('tenants').where({ id: tenantId }).first();
        const projectCount = await db('projects').where({ tenant_id: tenantId }).count('id as count').first();

        if (parseInt(projectCount.count) >= tenant.max_projects) {
            return res.status(403).json({ success: false, message: 'Project limit reached' });
        }

        const projectId = uuidv4();
        const newProject = {
            id: projectId,
            tenant_id: tenantId,
            name,
            description,
            status: status || 'active',
            created_by: userId
        };

        await db('projects').insert(newProject);
        await logAudit(req, 'CREATE_PROJECT', 'project', projectId);

        res.status(201).json({ success: true, data: newProject });
    } catch (error) {
        console.error('Create Project error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getProjects = async (req, res) => {
    const db = req.db;
    const { tenantId } = req.user;
    const { status, search } = req.query;

    try {
        let query = db('projects').where({ tenant_id: tenantId });

        if (status) {
            query = query.where({ status });
        }
        if (search) {
            query = query.where('name', 'ilike', `%${search}%`);
        }

        const projects = await query.select('*').orderBy('created_at', 'desc');

        // Add stats (task count) - simplified, can be optimized
        for (let project of projects) {
            const taskCount = await db('tasks').where({ project_id: project.id }).count('id as count').first();
            project.taskCount = parseInt(taskCount.count);
        }

        res.json({ success: true, data: projects });
    } catch (error) {
        console.error('Get Projects error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getProjectById = async (req, res) => {
    const db = req.db;
    const { tenantId } = req.user;
    const { projectId } = req.params;

    try {
        const project = await db('projects').where({ id: projectId, tenant_id: tenantId }).first();
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }
        res.json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { createProject, getProjects, getProjectById };
