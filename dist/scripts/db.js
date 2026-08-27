"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const database_1 = require("../infraestructure/database");
const migrator_1 = require("../infraestructure/migrator");
const command = process.argv[2];
const main = async () => {
    await (0, database_1.connectDB)();
    switch (command) {
        case 'migrate':
            await (0, migrator_1.runMigrations)();
            break;
        case 'clean':
            await (0, migrator_1.cleanDatabase)();
            break;
        default:
            console.log('Comandos disponibles: migrate, clean');
    }
    await (0, database_1.disconnectDB)();
};
main().catch(console.error);
