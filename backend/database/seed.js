/**
 * Seed script — creates admin + viewer users with correct bcrypt passwords.
 * Run AFTER schema.sql:
 *   node database/seed.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('../src/config/database');

async function seed() {
  await testConnection();

  const users = [
    { username: 'admin',  password: 'admin123',  name: 'Alex Admin',  role: 'admin'  },
    { username: 'viewer', password: 'viewer123', name: 'Val Viewer', role: 'viewer' },
  ];

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.execute(
      `INSERT INTO users (username, password, name, role)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password=VALUES(password), name=VALUES(name), role=VALUES(role)`,
      [u.username, hash, u.name, u.role]
    );
    console.log(`✅ Upserted user: ${u.username} (${u.role})`);
  }

  console.log('\n🎉 Seed complete. Login credentials:');
  console.log('   admin  / admin123');
  console.log('   viewer / viewer123\n');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
