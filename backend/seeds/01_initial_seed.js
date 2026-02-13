const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
    // Deletes ALL existing entries
    await knex('audit_logs').del();
    await knex('tasks').del();
    await knex('projects').del();
    await knex('users').del();
    await knex('tenants').del();

    const superAdminPassword = await bcrypt.hash('Admin@123', 10);
    const demoAdminPassword = await bcrypt.hash('Demo@123', 10);
    const userPassword = await bcrypt.hash('User@123', 10);

    // 1. Super Admin
    const superAdminId = uuidv4();
    await knex('users').insert({
        id: superAdminId,
        email: 'superadmin@system.com',
        password_hash: superAdminPassword,
        full_name: 'Super Admin',
        role: 'super_admin',
        tenant_id: null
    });

    // 2. Demo Tenant
    const tenantId = uuidv4();
    await knex('tenants').insert({
        id: tenantId,
        name: 'Demo Company',
        subdomain: 'demo',
        status: 'active',
        subscription_plan: 'pro'
    });

    // 3. Tenant Admin
    const adminId = uuidv4();
    await knex('users').insert({
        id: adminId,
        email: 'admin@demo.com',
        password_hash: demoAdminPassword,
        full_name: 'Demo Admin',
        role: 'tenant_admin',
        tenant_id: tenantId
    });

    // 4. Regular Users
    const user1Id = uuidv4();
    const user2Id = uuidv4();
    await knex('users').insert([
        {
            id: user1Id,
            email: 'user1@demo.com',
            password_hash: userPassword,
            full_name: 'User One',
            role: 'user',
            tenant_id: tenantId
        },
        {
            id: user2Id,
            email: 'user2@demo.com',
            password_hash: userPassword,
            full_name: 'User Two',
            role: 'user',
            tenant_id: tenantId
        }
    ]);

    // 5. Projects
    const project1Id = uuidv4();
    const project2Id = uuidv4();
    await knex('projects').insert([
        {
            id: project1Id,
            tenant_id: tenantId,
            name: 'Project Alpha',
            description: 'First demo project',
            created_by: adminId
        },
        {
            id: project2Id,
            tenant_id: tenantId,
            name: 'Project Beta',
            description: 'Second demo project',
            created_by: adminId
        }
    ]);

    // 6. Tasks
    await knex('tasks').insert([
        {
            id: uuidv4(),
            project_id: project1Id,
            tenant_id: tenantId,
            title: 'Design UI',
            status: 'completed',
            priority: 'high',
            assigned_to: user1Id
        },
        {
            id: uuidv4(),
            project_id: project1Id,
            tenant_id: tenantId,
            title: 'Implement API',
            status: 'in_progress',
            priority: 'high',
            assigned_to: user2Id
        }
    ]);
};
