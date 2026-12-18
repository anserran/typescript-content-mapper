# TypeScript Content Mapper

A library to create your own TypeScript Content Mappers.

## Installation

Update your `.npmrc`:

```
@anserran:registry=https://npm.pkg.github.com
```

and then:

```
npm i @anserran/typescript-content-mapper
```

## Usage Example

Imagine you want to import `.env` files safely in your TypeScript project like this:

#### dev.env

```dotEnv
HOST=anserran.dev
```

#### readEnv.ts

```ts
import dev from "./.env";

if (dev.HOST) {
  // Do something
}

if (dev.WATCH) {
  // TS2339: Property WATCH does not exist on type { DEBUG: string; }
}
```

You can do so with a TypeScript Content Mapper.

### Create a Content Mapper package

Create a Node.js package for your Content Mapper:

#### package.json

```json
{
  "name": "env-content-mapper",
  "typescript": {
    "contentMapper": {
      "exec": ["node", "src/run.js"]
    }
  },
  "dependencies": {
    "@anserran/typescript-content-mapper": "latest"
  }
}
```

Note the `typescript` block. This is key for TypeScript to invoke your Content Mapper properly.

#### src/run.js

```js
import { runContentMapper } from "@anserran/typescript-content-mapper";
import { readFileSync } from "node:fs";

runContentMapper(process.stdin, process.stdout, {
  initialize: (params) => ({
    positionEncoding: "utf-16",
    diagnosticSource: "env",
  }),
  openProject: (params) => ({}),
  transform: (params) => {
    const vars = Object.fromEntries(
      readFileSync(params.fileName, "utf8")
        .toString()
        .split("\n")
        .map((line) => line.split("="))
        .filter((parts) => parts.length === 2),
    );
    return {
      text: `const vars = ${JSON.stringify(vars)}; export default vars;`,
      extension: ".ts",
    };
  },
  closeProject: (params) => null,
});
```

In `transform`, we return the virtual file we want TypeScript to consider when importing an `.env` file.

### Use the Content Mapper in your project

Add your content mapper as a dependency in the project you want to use it:

#### package.json

```json
{
  // ...

  "dependencies": {
    "env-content-mapper": "latest"
  }
}
```

Add the content mapper to the TypeScript project:

```json
{
  // ...

  "contentMappers": [
    {
      "package": "env-content-mapper",
      "extensions": [".env"]
    }
  ]
}
```

And now if you run `tsc` against the initial code, you'll see you can import `.env` files with type safety.

## Examples

- [`.env` Content Mapper](./example/env-content-mapper)
- [`.html` Content Mapper](./example/html-content-mapper)
- [Project using Content Mappers](./example/web-app)

## License

This project is licensed under the [MIT License](https://opensource.org/license/mit).
