const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const logAudit = require('../utils/auditLogger');

const getUsers = async (req, res) => {
    const db = req.db;
    const { tenantId, role } = req.user;

    try {
        // If super admin, can list all or filter by tenantId query
        let query = db('users').select('id', 'email', 'full_name', 'role', 'is_active', 'created_at');

        if (role !== 'super_admin') {
            query = query.where({ tenant_id: tenantId });
        } else if (req.query.tenantId) {
            query = query.where({ tenant_id: req.query.tenantId });
        }

        const users = await query;
        res.json({ success: true, data: users });
    } catch (error) {
        console.error('Get Users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const createUser = async (req, res) => {
    const db = req.db;
    const { tenantId, role } = req.user;
    const { email, password, fullName, role: newRole } = req.body;

    if (role !== 'tenant_admin' && role !== 'super_admin') {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (!email || !password || !fullName) {
        return res.status(400).json({ success: false, message: 'Missing fields' });
    }

    try {
        const existingUser = await db('users').where({ email, tenant_id: tenantId }).first();
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'User already exists' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const userId = uuidv4();

        await db('users').insert({
            id: userId,
            tenant_id: tenantId,
            email,
            password_hash: passwordHash,
            full_name: fullName,
            role: newRole || 'user'
        });

        await logAudit(req, 'CREATE_USER', 'user', userId, { email, role: newRole });

        res.status(201).json({ success: true, data: { id: userId, email, fullName, role: newRole } });
    } catch (error) {
        console.error('Create User error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getUsers, createUser };
