// Fustat draws capitals and digits well above the middle of their line: 1 px at the size of a button's label, so
// nothing in a button, badge or box looked centred. This moves the line, not the letters: only the font's two numbers
// for the room above and below change, and they still add up to the same height.
//
//   node scripts/level-font.mjs <fustat.woff2 from Google Fonts> <new file>
//
// It made the files in src/app/fonts. It's only needed again for a newer version of the font.
import { readFileSync, writeFileSync } from "node:fs";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

/** Thousandths of the text's size. Fustat has 1000 and 420, and capitals of 700. With browsers rounding to whole pixels, these come out nearest to the middle. */
const ASCENT = 1075, DESCENT = 345;

const [from, to] = process.argv.slice(2);
const file = readFileSync(from);
if (file.toString("latin1", 0, 4) !== "wOF2") throw new Error(`${from} isn't a .woff2 file`);

// A .woff2 file: 48 bytes, the list of tables, then all the tables in one compressed piece (https://www.w3.org/TR/WOFF2).
const HEAD = 1, HHEA = 2, OS2 = 6, GLYF = 10, LOCA = 11, OWN_NAME = 63;
let at = 48;
const number = () => {
  for (let value = 0; ; ) {
    const byte = file[at++];
    value = value * 128 + (byte & 127);
    if (byte < 128) return value;
  }
};
const start = {};
let end = 0;
for (let left = file.readUInt16BE(12); left > 0; left--) {
  const flags = file[at++], table = flags & 63, version = flags >> 6;
  if (table === OWN_NAME) at += 4;
  const length = number();
  start[table] = end;
  end += (table === GLYF || table === LOCA ? version !== 3 : version !== 0) ? number() : length;
}
const tables = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20)));
if (tables.length !== end || tables.readUInt16BE(start[HEAD] + 18) !== 1000) throw new Error("This font is built differently than expected");

for (const [table, ascent] of [[HHEA, 4], [OS2, 68]]) {
  tables.writeInt16BE(ASCENT, start[table] + ascent);
  tables.writeInt16BE(-DESCENT, start[table] + ascent + 2);
}

const packed = brotliCompressSync(tables, { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_SIZE_HINT]: tables.length } });
const top = Buffer.from(file.subarray(0, at)), length = Math.ceil((at + packed.length) / 4) * 4;
top.writeUInt32BE(length, 8);
top.writeUInt32BE(packed.length, 20);
writeFileSync(to, Buffer.concat([top, packed], length));
console.log(`${to}: ${length} bytes`);
