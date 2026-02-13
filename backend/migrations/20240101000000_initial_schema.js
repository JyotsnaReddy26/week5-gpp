/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('tenants', table => {
            table.uuid('id').primary().defaultTo(knex.fn.uuid());
            table.string('name').notNullable();
            table.string('subdomain').notNullable().unique();
            table.enu('status', ['active', 'suspended', 'trial']).defaultTo('active');
            table.enu('subscription_plan', ['free', 'pro', 'enterprise']).defaultTo('free');
            table.integer('max_users').defaultTo(5);
            table.integer('max_projects').defaultTo(3);
            table.timestamps(true, true);
        })
        .createTable('users', table => {
            table.uuid('id').primary().defaultTo(knex.fn.uuid());
            table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE').nullable(); // Nullable for superadmin
            table.string('email').notNullable();
            table.string('password_hash').notNullable();
            table.string('full_name').notNullable();
            table.enu('role', ['super_admin', 'tenant_admin', 'user']).defaultTo('user');
            table.boolean('is_active').defaultTo(true);
            table.timestamps(true, true);
            table.unique(['tenant_id', 'email']);
        })
        .createTable('projects', table => {
            table.uuid('id').primary().defaultTo(knex.fn.uuid());
            table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE').notNullable();
            table.string('name').notNullable();
            table.text('description');
            table.enu('status', ['active', 'archived', 'completed']).defaultTo('active');
            table.uuid('created_by').references('id').inTable('users').onDelete('CASCADE');
            table.timestamps(true, true);
            table.index(['tenant_id']);
        })
        .createTable('tasks', table => {
            table.uuid('id').primary().defaultTo(knex.fn.uuid());
            table.uuid('project_id').references('id').inTable('projects').onDelete('CASCADE').notNullable();
            table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE').notNullable();
            table.string('title').notNullable();
            table.text('description');
            table.enu('status', ['todo', 'in_progress', 'completed']).defaultTo('todo');
            table.enu('priority', ['low', 'medium', 'high']).defaultTo('medium');
            table.uuid('assigned_to').references('id').inTable('users').onDelete('SET NULL');
            table.date('due_date');
            table.timestamps(true, true);
            table.index(['tenant_id', 'project_id']);
        })
        .createTable('audit_logs', table => {
            table.uuid('id').primary().defaultTo(knex.fn.uuid());
            table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE');
            table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
            table.string('action').notNullable();
            table.string('entity_type');
            table.string('entity_id');
            table.string('ip_address');
            table.timestamp('created_at').defaultTo(knex.fn.now());
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .dropTableIfExists('audit_logs')
        .dropTableIfExists('tasks')
        .dropTableIfExists('projects')
        .dropTableIfExists('users')
        .dropTableIfExists('tenants');
};
