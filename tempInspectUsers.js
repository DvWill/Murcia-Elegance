require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
(async () => {
  try {
    const rows = await pool.query("select table_schema, table_name from information_schema.tables where table_name='users';");
    console.log('tables:', JSON.stringify(rows.rows, null, 2));
    const schema = await pool.query("select current_schema() as current_schema, current_schemas(true) as search_path;");
    console.log('search_path:', JSON.stringify(schema.rows, null, 2));
    const triggers = await pool.query("select tgname, tgenabled, tgtype from pg_trigger where tgrelid = 'public.users'::regclass;");
    console.log('triggers:', JSON.stringify(triggers.rows, null, 2));
    const constraints = await pool.query("select conname, contype, conkey from pg_constraint where conrelid = 'public.users'::regclass;");
    console.log('constraints:', JSON.stringify(constraints.rows, null, 2));
    const users = await pool.query("select * from public.users limit 1;");
    console.log('sample users:', JSON.stringify(users.rows, null, 2));
  } catch (err) {
    console.error('ERR', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
