---
description: Examples of markdown and the resulting output.
---

## Headings

```md
# h1 Heading

## h2 Heading

### h3 Heading

#### h4 Heading

##### h5 Heading

###### h6 Heading
```

<h1 ignoreId>h1 Heading</h1>

<h2 ignoreId>h2 Heading</h2>

<h3 ignoreId>h3 Heading</h3>

<h4 ignoreId>h4 Heading</h4>

<h5 ignoreId>h5 Heading</h5>

<h6 ignoreId>h6 Heading</h6>

---

## Styling Text

```md
This is **bold text**
This is _italic text_
This is ~strikethrough text~
This is **_bold & italic text_**
This is <sub>subscript text</sub>
This is <sup>superscript text</sup>
This is <ins>underline text</ins>
```

This is **bold text**\
This is _italic text_\
This is ~strikethrough text~\
This is **_bold & italic text_**\
This is <sub>subscript text</sub>\
This is <sup>superscript text</sup>\
This is <ins>underline text</ins>

---

## Links

```md
This is an [internal link](/docs)
This is an [external link](https://example.com)
```

This is an [internal link](/docs)\
This is an [external link](https://example.com)

---

## Line Breaks

```md
This is a\\
line break
```

This is a\
line break

---

## Lists

#### Unordered List

```md
- First
- Second
- Third
```

- First
- Second
- Third

#### Ordered List

```md
1. First
2. Second
3. Third
```

1. First
2. Second
3. Third

#### Nested List

```md
1. First
    - This explains the first
    2. Second
        - This explains the second
        3. Third
            - This explains the third
```

1. First
    - This explains the first
    2. Second
        - This explains the second
        3. Third
            - This explains the third

#### Task List

```md
- [x] Complete
- [ ] Pending
```

- [x] Complete
- [ ] Pending

---

## Quote Blocks

#### Quoting Text

```md
> This is a quote block example
```

> This is a quote block example

#### Quoting Code

```md
This is `quoted code`
```

This is `quoted code`

#### Quoting Code Blocks

````md
This is a code block:

```ts
var str: string = 'hello world';
console.log(str);
```
````

This is a code block:

```ts
var str: string = 'hello world';
console.log(str);
```

#### Code Blocks: Kitchen Sink

````md
Refactor a greeting:

```ts diffAdd{3-4, 8} diffRemove{2} highlight{7} showLineNumbers{10} title="greet.ts" caption="Refactor the greeting and add a second example."
function greet(name: string) {
	return 'Hello, ' + name;
	const greeting = `Hello, ${name}!`;
	return greeting;
}

console.log(greet('world'));
console.log(greet('Svelte'));
```
````

Refactor a greeting:

```ts diffAdd{3-4, 8} diffRemove{2} highlight{7} showLineNumbers{10} title="greet.ts" caption="Refactor the greeting and add a second example."
function greet(name: string) {
	return 'Hello, ' + name;
	const greeting = `Hello, ${name}!`;
	return greeting;
}

console.log(greet('world'));
console.log(greet('Svelte'));
```

The title appears in the header, the caption below the code, and line numbers
start at 10. Within the fence, line 2 is removed, lines 3-4 and 8 are added,
and line 7 is highlighted. The removed line shows the previous implementation;
the added lines replace it and introduce another example. These selections
do not overlap and are independent of the displayed line numbers.

#### Code Groups

````md
<CodeGroup value="npm">
	```sh title="npm"
	npm install
	```

    ```sh title="bun"
    bun install
    ```

</CodeGroup>
````

<CodeGroup value="npm">
	```sh title="npm"
	npm install
	```

    ```sh title="bun"
    bun install
    ```

</CodeGroup>

---

## Steps

````md
<Steps start="2">
<Step title="Install">

Install the dependencies:

```sh
bun install
```

</Step>
	<Step title="Start">
		Run the development server.
	</Step>
</Steps>
````

<Steps start="2">
<Step title="Install">

Install the dependencies:

```sh
bun install
```

</Step>
	<Step title="Start">
		Run the development server.
	</Step>
</Steps>

---

## Alerts

### Default

```md
> [!ALERT]
> An alert using the default style.
```

> [!ALERT]
> An alert using the default style.

### Note

```md
> [!NOTE]
> Useful information that users should know, even when skimming content.
```

> [!NOTE]
> Useful information that users should know, even when skimming content.

### Tip

```md
> [!TIP]
> Helpful advice for doing things better or more easily.
```

> [!TIP]
> Helpful advice for doing things better or more easily.

### Important

```md
> [!IMPORTANT]
> Key information users need to achieve their goal.
```

> [!IMPORTANT]
> Key information users need to achieve their goal.

### Warning

```md
> [!WARNING]
> Important information to avoid potential problems.
```

> [!WARNING]
> Important information to avoid potential problems.

### Caution

```md
> [!CAUTION]
> Negative consequences of an action.
```

> [!CAUTION]
> Negative consequences of an action.

### Custom Title

Add a custom title to any alert type by placing it in brackets immediately after the marker.

```md
> [!ALERT][Custom title]
> An alert with a custom title.
```

> [!ALERT][Custom title]
> An alert with a custom title.

---

## Tables

```md
| Left-aligned | Center-aligned | Right-aligned |
| :----------- | :------------: | ------------: |
| 1            |       2        |             3 |
| 4            |       5        |             6 |
```

| Left-aligned | Center-aligned | Right-aligned |
| :----------- | :------------: | ------------: |
| 1            |       2        |             3 |
| 4            |       5        |             6 |

---

## Footnotes

```md
Footnote[^first].
Footnote[^second].

[^first]: This links to the Footnote 1

[^second]: This links to the Footnote 2
```

Footnote[^first].
Footnote[^second].

[^first]: This links to the Footnote 1

[^second]: This links to the Footnote 2

---
