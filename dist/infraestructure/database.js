"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = exports.queryDB = exports.checkDBHealth = exports.disconnectDB = exports.connectDB = void 0;
const pg_1 = require("pg");
const config_1 = require("../config");
const pool = new pg_1.Pool({
    ...config_1.config.db,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});
exports.pool = pool;
pool.on('error', (err) => {
    console.error('✗ Error inesperado en el pool de BD:', err.message);
});
pool.on('connect', () => {
    console.log('✓ Nuevo cliente conectado a BD');
});
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const connectDB = async (retries = MAX_RETRIES) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const client = await pool.connect();
            console.log(`✓ Conectado a PostgreSQL (intento ${attempt}/${retries})`);
            client.release();
            return;
        }
        catch (error) {
            const message = error.message || 'Error desconocido';
            console.error(`✗ Intento ${attempt}/${retries} fallido: ${message}`);
            if (attempt < retries) {
                console.log(`  Reintentando en ${RETRY_DELAY / 1000}s...`);
                await sleep(RETRY_DELAY);
            }
            else {
                console.error('✗ No se pudo conectar a PostgreSQL después de varios intentos');
                throw new Error(`Error de conexión a BD: ${message}`);
            }
        }
    }
};
exports.connectDB = connectDB;
const disconnectDB = async () => {
    try {
        await pool.end();
        console.log('✓ Desconectado de PostgreSQL');
    }
    catch (error) {
        console.error('✗ Error desconectando de PostgreSQL:', error.message);
    }
};
exports.disconnectDB = disconnectDB;
const checkDBHealth = async () => {
    try {
        const client = await pool.connect();
        await client.query('SELECT 1');
        client.release();
        return true;
    }
    catch {
        return false;
    }
};
exports.checkDBHealth = checkDBHealth;
const queryDB = async (text, params) => {
    const client = await pool.connect();
    try {
        const result = await client.query(text, params);
        return result.rows;
    }
    finally {
        client.release();
    }
};
exports.queryDB = queryDB;
