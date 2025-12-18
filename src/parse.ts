import { ParseOptions } from "./ParseOptions";
import { Parser } from "./parsing";
import { CharReader } from "./parsing/reader/CharReader";
import { createStringTextReader } from "./substitutions/TextReader";

export function parseToObjects(
    csvText: string,
    options?: ParseOptions,
): object[] {
    const parser = new Parser(
        new CharReader(createStringTextReader(csvText)),
        options,
    );
    return parser.ReadAsJson();
}
