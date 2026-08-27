"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
function sum(a, b) {
    return a + b;
}
(0, vitest_1.describe)('sum', () => {
    (0, vitest_1.it)('should add two numbers', () => {
        (0, vitest_1.expect)(sum(1, 2)).toBe(3);
    });
    (0, vitest_1.it)('should handle negative numbers', () => {
        (0, vitest_1.expect)(sum(-1, -2)).toBe(-3);
    });
});
