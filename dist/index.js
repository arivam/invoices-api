"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = __importDefault(require("./app"));
const repositories_1 = require("./repositories");
const port = 3000;
const startServer = async () => {
    try {
        await (0, repositories_1.initRepository)();
        app_1.default.listen(port, () => {
            console.log(`✓ Server running at http://localhost:${port}`);
        });
    }
    catch (error) {
        console.error('✗ No se pudo iniciar la aplicación:', error.message);
        console.error('  Verifica que PostgreSQL esté ejecutándose y las credenciales sean correctas');
        process.exit(1);
    }
};
const shutdown = async () => {
    console.log('\n⏹ Cerrando aplicación...');
    await (0, repositories_1.closeRepository)();
    process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
startServer();
