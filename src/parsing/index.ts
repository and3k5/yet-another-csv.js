import { ParseOptions } from "../ParseOptions";
import { CharReader } from "./reader/CharReader";
import { RowReader } from "./reader/RowReader";
import { ValueReader } from "./reader/ValueReader";

export class Parser {
    private _reader: CharReader;
    private _rowReader: RowReader;

    constructor(reader: CharReader, options: ParseOptions) {
        if (options == null) throw new Error("options is null");
        if (reader == null) throw new Error("reader is null");
        this._reader = reader;

        this._rowReader = new RowReader(new ValueReader(this._reader, options));
    }

    private *ReadAllRows() {
        let rowNumber = 0;
        while (this._reader.PeekChar() != null) {
            yield this._rowReader.ReadOneRowEnumerable(rowNumber++);
        }
    }

    ReadAsArrays() {
        return Array.from(this.ReadAllRows()).map((x) =>
            x.map(this.MakeString),
        );
    }

    MakeString(o: object | string | boolean | null) {
        if (typeof o === "string") return o;
        return o?.toString();
    }

    ReadAsJson() {
        const dt: Record<string, any>[] = [];
        const columns: string[] = [];
        const rowEnumerator = this.ReadAllRows();

        let current = rowEnumerator.next();
        if (!current) throw new Error("There are no rows to read data from");

        if (!Array.isArray(current.value))
            throw new Error("Row is not an array");

        const skippedColumns: number[] = [];

        let colIndex = 0;
        for (const col of current.value) {
            if (typeof col === "string" && col != null && col != "") {
                columns.push(col);
            } else {
                skippedColumns.push(colIndex);
            }

            colIndex++;
        }

        while ((current = rowEnumerator.next())) {
            if (current.done) break;
            if (current.value == null) throw new Error("Row is null");
            if (!Array.isArray(current.value))
                throw new Error("Row is not an array");
            const dtRow: Record<string, any> = {};
            colIndex = 0;
            let actualColIndex = 0;
            for (const columnValue of current.value) {
                if (
                    !skippedColumns.includes(actualColIndex) &&
                    columns.length > colIndex
                ) {
                    dtRow[columns[colIndex]] = columnValue;
                    colIndex++;
                }

                actualColIndex++;
            }

            dt.push(dtRow);
        }

        //ParsedDataTable?.Invoke(dt);

        return dt;
    }
}
