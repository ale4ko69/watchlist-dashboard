const { TextDecoder, TextEncoder } = require('node:util');

globalThis.TextDecoder ??= TextDecoder;
globalThis.TextEncoder ??= TextEncoder;

// jsdom omits CSS.escape, which React Aria uses when opening a popover.
globalThis.CSS ??= {};
globalThis.CSS.escape ??= (value) => String(value).replace(/[^a-zA-Z_]/g, (character) => '\\' + character.codePointAt(0).toString(16) + ' ');
