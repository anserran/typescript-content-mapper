import Header from "./header.html";

export function renderHeader() {
  const header = Header();
  header.language.setText("ES");
  header.search.setValue("TypeScript");
  return header.render();
}
