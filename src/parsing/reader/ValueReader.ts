import { ParseOptions } from "../../ParseOptions";
import { CharReader } from "./CharReader";

export class ValueReader {
    private _reader: CharReader;
    private _options: ParseOptions;

    constructor(reader: CharReader, options: ParseOptions) {
        this._reader = reader;
        this._options = options;
    }

    ReadOneValueObject(rowIndex: number, colIndex: number) {
        let insideQuotedValue = false;

        const chars = [] as string[];
        let endRow = false;
        let nextI = 0;

        do {
            const i = nextI++;

            if (!insideQuotedValue && this.PeekAndSkipNewline()) {
                endRow = true;
                break;
            }

            const ch = this._reader.ReadChar();

            if (ch == null) {
                endRow = true;
                break;
            }

            const nextCh = this._reader.PeekChar();

            if (ch == this._options.QuoteChar) {
                if (i <= 0) {
                    insideQuotedValue = true;
                    continue;
                }

                if (nextCh == this._options.QuoteChar) {
                    chars.push(this._options.QuoteChar);
                    if (insideQuotedValue) this._reader.SkipChar();
                    continue;
                }

                if (nextCh == null) {
                    endRow = true;
                    break;
                }

                if (nextCh == this._options.ColumnSeparator) {
                    if (!insideQuotedValue) chars.push(ch);

                    this._reader.SkipChar();
                    break;
                }

                if (this.PeekAndSkipNewline()) {
                    if (!insideQuotedValue) chars.push(ch);
                    endRow = true;
                    break;
                }
            }

            if (!insideQuotedValue) {
                if (ch == this._options.ColumnSeparator) {
                    //_reader.SkipChar();
                    break;
                }

                if (nextCh == this._options.ColumnSeparator) {
                    chars.push(ch);
                    this._reader.SkipChar();
                    break;
                }

                if (this.PeekAndSkipNewline()) {
                    chars.push(ch);
                    endRow = true;
                    break;
                }
            }

            chars.push(ch);
        } while (true);

        let value: string | null = null;
        if (insideQuotedValue || chars.length != 0) {
            value = chars.join("");
        }

        return [endRow, value];
    }

    IsMatch(test: string): boolean {
        const match = test === this._reader.PeekString(0, test.length);
        if (match) this._reader.SkipChars(test.length);
        return match;
    }

    private PeekAndSkipNewline() {
        if (!(this._reader.PeekChar() != null)) return true;

        if (this.IsMatch("\r\n")) return true;

        if (this.IsMatch("\n")) return true;

        return false;
    }
}
