const pool = require('./config/database');
const fs = require('fs');

async function runMigration() {
  try {
    const sql = fs.readFileSync('./migrations/001_create_orders.sql', 'utf8');
    await pool.query(sql);
    console.log('✅ Migración aplicada correctamente.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error aplicando la migración:', err.message || err);
    process.exit(1);
  }
}

runMigration();
