import { ValueReader } from "./ValueReader";

export class RowReader {
    private _reader: ValueReader;

    constructor(reader: ValueReader) {
        this._reader = reader;
    }

    ReadOneRowEnumerable(
        rowIndex: number,
    ): (object | string | boolean | null)[] {
        const row = [] as (object | string | boolean | null)[];
        let colIndex = 0;
        while (true) {
            const [endRow, value] = this._reader.ReadOneValueObject(
                rowIndex,
                colIndex++,
            );
            row.push(value);
            if (endRow) break;
        }

        return row;
    }
}
