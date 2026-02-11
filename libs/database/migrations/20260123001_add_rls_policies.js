/**
 * MIGRATION - Row Level Security Policies
 * Enables RLS on tenant-scoped tables with automatic filtering by account_id.
 *
 * Tables with direct account_id:
 * - users, audit_logs, subscriptions, invites
 *
 * Admin bypass: current_setting('app.is_admin', true) = 'true'
 *
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  // Tables with direct account_id column
  const directAccountTables = [
    'users',
    'audit_logs',
    'subscriptions',
    'invites'
  ];

  // Enable RLS and create policies for tables with direct account_id
  for (const table of directAccountTables) {
    await knex.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
    await knex.raw(`
      CREATE POLICY rls_${table}_tenant ON ${table}
        FOR ALL USING (
          account_id = current_setting('app.current_account_id')::uuid
          OR current_setting('app.is_admin', true) = 'true'
        )
    `);
  }

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  // All tables that had RLS enabled
  const allTables = [
    'users',
    'audit_logs',
    'subscriptions',
    'invites'
  ];

  // Drop policies and disable RLS for each table
  for (const table of allTables) {
    await knex.raw(`DROP POLICY IF EXISTS rls_${table}_tenant ON ${table}`);
    await knex.raw(`ALTER TABLE ${table} DISABLE ROW LEVEL SECURITY`);
  }
};
