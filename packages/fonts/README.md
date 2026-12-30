# Fonts

`@repo/fonts` provides locally bundled WOFF2 fonts: Lato in weights 400 and 700, variable Inter in weights 100 through 900, variable Nunito Sans in weights 200 through 1000, and variable JetBrains Mono in weights 100 through 800. Lato, Nunito Sans, and JetBrains Mono come from Fontsource version 5.3.1; Inter comes from the [official Inter repository](https://github.com/rsms/inter/tree/v4.1).

Import `@repo/fonts/lato.css`, `@repo/fonts/inter.css`, `@repo/fonts/nunito-sans.css`, or `@repo/fonts/jetbrains-mono.css` to register the font you need. The website imports Nunito Sans and JetBrains Mono in `apps/website/src/app.css`; Nunito Sans is the default sans font and JetBrains Mono is the default monospace font.

The website also defines the `font-inter` utility and imports Inter for it.

All four families are licensed under the SIL Open Font License 1.1; see the license notices in their respective source directories.
