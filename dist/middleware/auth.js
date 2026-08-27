"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const errors_1 = require("../types/errors");
const config_1 = require("../config");
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token || token !== config_1.config.apiToken) {
        const error = new errors_1.AppError('No autorizado', 401);
        return res.status(error.statusCode).json({ error: error.message });
    }
    next();
};
exports.authMiddleware = authMiddleware;
