import { Pool, PoolClient } from 'pg';
import { config } from '../config';

const pool = new Pool({
  ...config.db,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('✗ Error inesperado en el pool de BD:', err.message);
});

pool.on('connect', () => {
  console.log('✓ Nuevo cliente conectado a BD');
});

const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const connectDB = async (retries = MAX_RETRIES): Promise<void> => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const client = await pool.connect();
      console.log(`✓ Conectado a PostgreSQL (intento ${attempt}/${retries})`);
      client.release();
      return;
    } catch (error: any) {
      const message = error.message || 'Error desconocido';
      console.error(`✗ Intento ${attempt}/${retries} fallido: ${message}`);

      if (attempt < retries) {
        console.log(`  Reintentando en ${RETRY_DELAY / 1000}s...`);
        await sleep(RETRY_DELAY);
      } else {
        console.error('✗ No se pudo conectar a PostgreSQL después de varios intentos');
        throw new Error(`Error de conexión a BD: ${message}`);
      }
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await pool.end();
    console.log('✓ Desconectado de PostgreSQL');
  } catch (error: any) {
    console.error('✗ Error desconectando de PostgreSQL:', error.message);
  }
};

export const checkDBHealth = async (): Promise<boolean> => {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    return true;
  } catch {
    return false;
  }
};

export const queryDB = async <T = any>(text: string, params?: any[]): Promise<T[]> => {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
};

export { pool };
