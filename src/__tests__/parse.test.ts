import { describe, expect, it } from "vitest";
import { parseToObjects } from "../parse";

describe("Parse", () => {
    it("works", () => {
        const result = parseToObjects("a,b,c\n1,2,3", {
            ColumnSeparator: ",",
            QuoteChar: '"',
        });
        expect(result).toEqual([{ a: "1", b: "2", c: "3" }]);
    });
});
