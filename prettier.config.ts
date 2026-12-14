import { type Config } from "prettier";

const config: Config = {
  singleQuote: false,
  semi: true,
  trailingComma: "all",
  tabWidth: 2,
  printWidth: 120,
  plugins: ["prettier-plugin-organize-imports"],
};

export default config;
