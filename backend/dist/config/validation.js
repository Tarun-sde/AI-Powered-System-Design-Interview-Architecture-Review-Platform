"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const validate = (config) => {
    if (!config.DATABASE_URL)
        throw new Error('DATABASE_URL is required');
    const secret = config.JWT_SECRET;
    if (!secret || secret === 'dev-secret-change-me') {
        throw new Error('JWT_SECRET is required and must not be the dev default');
    }
    return config;
};
exports.validate = validate;
//# sourceMappingURL=validation.js.map