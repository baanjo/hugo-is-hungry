const test = require("node:test");
const assert = require("node:assert/strict");
const { recalculateNumbers } = require("../themes/recipe-theme/static/js/adjust-quantities.js");

for (const [quantity, expected] of [
    ["0.25", "0,375"],
    ["0,25", "0,375"],
    ["2–4 EL", "3–6 EL"],
    ["20 g", "30 g"],
    ["optional", "optional"]
]) {
    test(`scale ${quantity} from two to three portions`, () => {
        assert.equal(recalculateNumbers(quantity, 3, 2), expected);
    });
}
