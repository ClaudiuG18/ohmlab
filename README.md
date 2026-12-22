# OhmLab — Resistor Calculator

A bilingual, offline-first calculator for axial resistors built with React, TypeScript, Vite, Tailwind CSS and SVG.

## Try it

[Open the live calculator](https://claudiu-ghise.de/OhmLab)

Choose 4 bands and select yellow, violet, red and gold. The 47 × 100 Ω resistor has a nominal resistance of 4.7 kΩ and a ±5% range of 4.465–4.935 kΩ.

For the inverse calculation, choose 5 bands, select **Value → Colors**, enter 4.75 and choose kΩ. The first four rings should be yellow, violet, green and brown. Choose the tolerance independently. A sixth ring specifies the temperature coefficient in ppm/K.

- English and German interface, light and dark themes
- Up to 20 explicitly saved calculations in browser storage when available
- No API, remote assets, account or database required

## Development

Use Node.js 24 and npm. Run these commands from the repository root.

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Run the checks and build with

~~~sh
npm test
npm run build
~~~

Open dist/index.html directly or copy it to a static web directory served by Nginx. Use the same origin to retain saved calculations. Browser storage for local files can vary across browsers. Clipboard access may require HTTPS.

## Implementation and limits

- src/calculator.ts implements bidirectional conversion. Decimal strings avoid silently rounding extra significant digits. Four bands allow two significant digits and five or six allow three. Decimal commas and periods are accepted. Omit thousands separators. Zero-ohm jumpers, unmarked tolerances and special manufacturer codes are outside scope.
- src/Resistor.tsx draws the SVG, including the numbered band positions.
- src/main.tsx manages the interface and history.
- src/calculator.test.ts covers known examples, invalid values and 22,680 round trips across digit and multiplier combinations. GitHub Actions runs tests and a production build on push and pull request.

The color table follows the [Vishay color code chart](https://www.vishay.com/docs/20143/colorcod.pdf). Displayed ranges account for tolerance only. The actual component datasheet determines its specifications.
