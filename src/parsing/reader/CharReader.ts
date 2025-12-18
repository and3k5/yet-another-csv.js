import { TextReader } from "../../substitutions/TextReader";

export class CharReader {
    private _reader: TextReader;

    constructor(reader: TextReader) {
        this._reader = reader;
    }

    private static ToChar(v: number) {
        if (v == -1) return null;
        return String.fromCharCode(v);
    }

    private readonly _cache: string[] = [];

    public ReadChar(): string | undefined | null {
        // ReSharper disable once InvertIf
        if (this._cache.length > 0) {
            const nextChar = this._cache[0];
            this._cache.splice(0, 1);
            return nextChar;
        }

        return CharReader.ToChar(this._reader.Read());
    }

    PeekChar(i: number = 0) {
        if (i < 0) throw new Error("Invalid index");

        {
            while (this._cache.length <= i + 1) {
                const readChar = CharReader.ToChar(this._reader.Read());
                if (!(readChar != null)) break;
                this._cache.push(readChar);
            }

            if (this._cache.length > 0 && this._cache.length > i)
                return this._cache[i];
            return null;
        }
    }

    *PeekChars(start: number, length: number) {
        for (let i = start; i < length; i++) {
            yield this.PeekChar(i);
        }
    }

    PeekString(start: number, length: number) {
        return Array.from(this.PeekChars(start, length)).join("");
    }

    SkipChar() {
        if (this._cache.length > 0) {
            this._cache.splice(0, 1);
            return;
        }

        this._reader.Read();
    }

    SkipChars(skipChars: number) {
        for (let i = 0; i < skipChars; i++) {
            this.SkipChar();
        }
    }
}
