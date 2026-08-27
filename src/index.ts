import 'dotenv/config';
import app from './app';
import { initRepository, closeRepository } from './repositories';

const port = 3000;

const startServer = async () => {
  try {
    await initRepository();
    app.listen(port, () => {
      console.log(`✓ Server running at http://localhost:${port}`);
    });
  } catch (error: any) {
    console.error('✗ No se pudo iniciar la aplicación:', error.message);
    console.error('  Verifica que PostgreSQL esté ejecutándose y las credenciales sean correctas');
    process.exit(1);
  }
};

const shutdown = async () => {
  console.log('\n⏹ Cerrando aplicación...');
  await closeRepository();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
