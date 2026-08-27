"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanDatabase = exports.runMigrations = void 0;
const database_1 = require("./database");
const fs_1 = require("fs");
const path_1 = require("path");
const fs_2 = require("fs");
const MIGRATIONS_DIR = (0, path_1.join)(__dirname, 'sql');
const runMigrations = async () => {
    const client = await database_1.pool.connect();
    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        const appliedMigrations = await client.query('SELECT name FROM migrations ORDER BY id');
        const applied = appliedMigrations.rows.map((row) => row.name);
        const files = (0, fs_1.readdirSync)(MIGRATIONS_DIR)
            .filter(f => f.endsWith('.sql'))
            .sort();
        for (const file of files) {
            if (!applied.includes(file)) {
                const sql = (0, fs_2.readFileSync)((0, path_1.join)(MIGRATIONS_DIR, file), 'utf-8');
                await client.query('BEGIN');
                try {
                    await client.query(sql);
                    await client.query('INSERT INTO migrations (name) VALUES ($1)', [file]);
                    await client.query('COMMIT');
                    console.log(`✓ Migración aplicada: ${file}`);
                }
                catch (error) {
                    await client.query('ROLLBACK');
                    console.error(`✗ Error en migración ${file}:`, error);
                    throw error;
                }
            }
        }
        console.log('✓ Migraciones completadas');
    }
    finally {
        client.release();
    }
};
exports.runMigrations = runMigrations;
const cleanDatabase = async () => {
    const client = await database_1.pool.connect();
    try {
        await client.query('DROP TABLE IF EXISTS invoices CASCADE');
        await client.query('DROP TABLE IF EXISTS migrations CASCADE');
        console.log('✓ Base de datos limpiada');
    }
    finally {
        client.release();
    }
};
exports.cleanDatabase = cleanDatabase;
