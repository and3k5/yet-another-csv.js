export interface TextReader {
    Read(): number;
}

export function createStringTextReader(text: string): TextReader {
    let position = 0;

    return {
        Read(): number {
            if (position >= text.length) {
                return -1;
            }
            const charCode = text.charCodeAt(position);
            position++;
            return charCode;
        },
    };
}
