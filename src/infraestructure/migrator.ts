import { pool } from './database';
import { readdirSync } from 'fs';
import { join } from 'path';
import { readFileSync } from 'fs';

const MIGRATIONS_DIR = join(__dirname, 'sql');

export const runMigrations = async (): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const appliedMigrations = await client.query('SELECT name FROM migrations ORDER BY id');
    const applied = appliedMigrations.rows.map((row: any) => row.name);

    const files = readdirSync(MIGRATIONS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      if (!applied.includes(file)) {
        const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf-8');
        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query('INSERT INTO migrations (name) VALUES ($1)', [file]);
          await client.query('COMMIT');
          console.log(`✓ Migración aplicada: ${file}`);
        } catch (error) {
          await client.query('ROLLBACK');
          console.error(`✗ Error en migración ${file}:`, error);
          throw error;
        }
      }
    }

    console.log('✓ Migraciones completadas');
  } finally {
    client.release();
  }
};

export const cleanDatabase = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('DROP TABLE IF EXISTS invoices CASCADE');
    await client.query('DROP TABLE IF EXISTS migrations CASCADE');
    console.log('✓ Base de datos limpiada');
  } finally {
    client.release();
  }
};
