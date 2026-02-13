const tenantMiddleware = (req, res, next) => {
    // Super admin can access all tenants, so we don't strictly enforce tenantId match unless needed
    if (req.user.role === 'super_admin') {
        return next();
    }

    // For regular users and tenant admins, ensure they access their own tenant's data
    // This middleware might be used to validate if the requested resource belongs to the tenant
    // But primarily, we trust the tenantId in the JWT for filtering queries.
    // We can also check if the user is trying to access a specific tenant route
    if (req.params.tenantId && req.params.tenantId !== req.user.tenantId) {
        return res.status(403).json({ success: false, message: 'Forbidden: Accessing other tenant data' });
    }

    next();
};

module.exports = tenantMiddleware;
