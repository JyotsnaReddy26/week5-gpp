const { v4: uuidv4 } = require('uuid');

const logAudit = async (req, action, entityType, entityId, details = {}) => {
    const db = req.db;
    const user = req.user;

    try {
        await db('audit_logs').insert({
            id: uuidv4(),
            tenant_id: user ? user.tenantId : details.tenantId, // Fallback if user not logged in (e.g. registration)
            user_id: user ? user.userId : null,
            action,
            entity_type: entityType,
            entity_id: entityId,
            ip_address: req.ip
        });
    } catch (error) {
        console.error('Audit logging failed:', error);
        // Don't block main flow if audit logging fails, but log to console
    }
};

module.exports = logAudit;
