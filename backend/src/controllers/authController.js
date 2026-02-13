const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const registerTenant = async (req, res) => {
    const { tenantName, subdomain, adminEmail, adminPassword, adminFullName } = req.body;
    const db = req.db;

    if (!tenantName || !subdomain || !adminEmail || !adminPassword || !adminFullName) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Transaction for atomic tenant + admin creation
    try {
        const result = await db.transaction(async (trx) => {
            // 1. Check if subdomain exists
            const existingTenant = await trx('tenants').where({ subdomain }).first();
            if (existingTenant) {
                throw new Error('Subdomain already exists');
            }

            // 2. Check if email exists (globally unique per tenant, but here checking new tenant context)
            // Actually email uniqueness is per tenant. But for a new tenant, it's fine.

            // 3. Create Tenant
            const tenantId = uuidv4();
            await trx('tenants').insert({
                id: tenantId,
                name: tenantName,
                subdomain: subdomain.toLowerCase(),
                status: 'active',
                subscription_plan: 'free'
            });

            // 4. Hash Password
            const passwordHash = await bcrypt.hash(adminPassword, 10);

            // 5. Create Admin User
            const userId = uuidv4();
            const newUser = {
                id: userId,
                tenant_id: tenantId,
                email: adminEmail,
                password_hash: passwordHash,
                full_name: adminFullName,
                role: 'tenant_admin'
            };
            await trx('users').insert(newUser);

            return { tenantId, subdomain, adminUser: { id: userId, email: adminEmail, fullName: adminFullName, role: 'tenant_admin' } };
        });

        res.status(201).json({ success: true, message: 'Tenant registered successfully', data: result });
    } catch (error) {
        if (error.message === 'Subdomain already exists') {
            return res.status(409).json({ success: false, message: error.message });
        }
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
};

const login = async (req, res) => {
    const { email, password, tenantSubdomain } = req.body;
    const db = req.db;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    try {
        let user;
        let tenantId = null;

        // Check if Super Admin (using special email domain or just logic)
        // The requirement says Super Admin has tenant_id = NULL.
        // We first try to find user by email.

        // If tenantSubdomain is provided, we lookup tenant first
        if (tenantSubdomain) {
            const tenant = await db('tenants').where({ subdomain: tenantSubdomain }).first();
            if (!tenant) {
                return res.status(404).json({ success: false, message: 'Tenant not found' });
            }
            if (tenant.status === 'suspended') {
                return res.status(403).json({ success: false, message: 'Tenant is suspended' });
            }
            tenantId = tenant.id;

            user = await db('users').where({ email, tenant_id: tenantId }).first();
        } else {
            // Allow super admin login without subdomain (or if they provide it, they might be logging into a context)
            // Check for super admin specifically if no subdomain or if user not found in tenant
            user = await db('users').where({ email, role: 'super_admin' }).first();
        }

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (!user.is_active) {
            return res.status(403).json({ success: false, message: 'Account is inactive' });
        }

        // Verify password
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id, tenantId: user.tenant_id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.full_name,
                    role: user.role,
                    tenantId: user.tenant_id
                },
                token,
                expiresIn: 86400
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};

const getMe = async (req, res) => {
    const db = req.db;
    try {
        const user = await db('users').where({ id: req.user.userId }).first();
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        let tenant = null;
        if (user.tenant_id) {
            tenant = await db('tenants').where({ id: user.tenant_id }).first();
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role,
                isActive: user.is_active,
                tenant
            }
        });
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { registerTenant, login, getMe };
