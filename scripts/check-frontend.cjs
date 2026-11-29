const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const required = [
  ["external stylesheet", /<link[^>]+href=["']\.\/styles\.css["']/i],
  ["calculator engine", /<script[^>]+src=["']\.\/calc\.js["']/i],
  ["application bundle", /<script[^>]+src=["']\.\/app\.js["']/i],
  ["document doctype", /^<!doctype html>/i]
];
const errors = required.filter(([name, pattern]) => !pattern.test(html)).map(([name]) => name);
if (/<style\b/i.test(html)) errors.push("inline style block remains in index.html");
if (/<script\s*>[\s\S]*?<\/script>/i.test(html)) errors.push("inline JavaScript remains in index.html");
for (const file of ["styles.css", "app.js", "calc.js", "calc.test.cjs"]) {
  if (!fs.existsSync(path.join(process.cwd(), file))) errors.push(file + " is missing");
}
let depth = 0;
for (const char of css) {
  if (char === "{") depth++;
  if (char === "}") depth--;
  if (depth < 0) break;
}
if (depth !== 0) errors.push("CSS braces are unbalanced");
if (errors.length) {
  console.error("Frontend checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("Frontend structure checks passed (external CSS/JS, HTML entry point, CSS balance).");
