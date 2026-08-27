"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const invoices_1 = __importDefault(require("./routes/invoices"));
const request_logger_1 = require("./middleware/request-logger");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(request_logger_1.requestLogger);
app.use('/api/invoices', invoices_1.default);
exports.default = app;
