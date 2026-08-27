import 'dotenv/config';
import { connectDB, disconnectDB } from '../infraestructure/database';
import { runMigrations, cleanDatabase } from '../infraestructure/migrator';

const command = process.argv[2];

const main = async () => {
  await connectDB();

  switch (command) {
    case 'migrate':
      await runMigrations();
      break;
    case 'clean':
      await cleanDatabase();
      break;
    default:
      console.log('Comandos disponibles: migrate, clean');
  }

  await disconnectDB();
};

main().catch(console.error);
