# cz-receipt

Builds receipts for ESC/POS thermal printers with correct Czech characters (code page 852). No dependencies.

```js
const { Receipt } = require('./index.js');

const bytes = new Receipt({ width: 32 })
  .align('center').bold().text('Kavárna U Řeky').bold(false)
  .align('left').line()
  .row('Káva', 55)
  .row('Větrník', 69)
  .line()
  .bold().row('Celkem', 124).bold(false)
  .qr('https://example.com')
  .cut()
  .build(); // Uint8Array: send it over Bluetooth, USB or TCP
```

`width` is 32 characters for most 58 mm printers and 48 for most 80 mm printers.
If accents print wrong, set `codePage` to your printer's number for CP852 (default 18).

The library only builds the bytes. It does not connect to the printer or report sales to the tax office.

Run the tests with `npm test`. Status: early version, not yet tested on a wide range of printers.
