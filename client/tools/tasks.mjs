#!/usr/bin/env node
// Usage: npm run task <build|lint|format|clean|images|analyze|brotli|css-to-scss>
import { execSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  mkdirSync,
} from "node:fs";
import { join, relative, dirname } from "node:path";

const cmd = process.argv[2];
/**
 * Executes a shell command.
 * @param {string} c The command to execute.
 * @param {object} [options] Options for execution.
 * @param {string} [options.hint] A hint to show on failure.
 * @param {boolean} [options.ignoreFailure=false] If true, will not stop the process on error.
 */
const run = (c, { hint, ignoreFailure = false } = {}) => {
  try {
    console.log("▶", c);
    execSync(c, { stdio: "inherit" });
  } catch (error) {
    if (ignoreFailure) {
      console.log("\n🟡 ESLint found issues, but continuing execution as requested.");
      return; // Exit the function without setting a failure exit code
    }
    console.log("\n⚠  Failed:", c);
    if (hint) console.log("   Hint:", hint);
    process.exitCode = 1;
  }
};

// Walk helper (reused)
function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

switch (cmd) {
  case "build":
    run("vite build", "Install Vite: npm i -D vite");
    break;

case "lint":
  run(
    'npx eslint "src/**/*.{js,jsx,ts,tsx}"',
    {
      hint: "Install ESLint & plugins: npm i -D eslint @eslint/js globals eslint-plugin-react eslint-config-prettier",
      ignoreFailure: true
    }
  );
  break;

  case "format":
    run(
      'npx prettier -w "src/**/*.{js,jsx,ts,tsx,css,md}"',
      "Install Prettier: npm i -D prettier"
    );
    break;

  case "clean":
    run(
      "npx rimraf dist .vite .parcel-cache",
      "Install rimraf: npm i -D rimraf"
    );
    break;

  case "images": {
    const hasSharp = existsSync("node_modules/sharp");
    const hasSvgo = existsSync("node_modules/svgo");
    if (!hasSharp && !hasSvgo) {
      console.log("ℹ  Optional: npm i -D sharp svgo");
      break;
    }

    const roots = ["public", "src/assets"].filter((d) => existsSync(d));
    if (!roots.length) {
      console.log("ℹ  No public/ or src/assets found");
      break;
    }

    const fs = await import("node:fs");
    const path = await import("node:path");
    const sharp = hasSharp ? (await import("sharp")).default : null;
    const { optimize } = hasSvgo ? await import("svgo") : { optimize: null };

    let optimized = 0,
      svgs = 0;
    const walkLocal = function* (dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walkLocal(p);
        else yield p;
      }
    };

    for (const root of roots) {
      for (const f of walkLocal(root)) {
        const ext = path.extname(f).toLowerCase();
        if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext) && sharp) {
          const buf = fs.readFileSync(f);
          let img = sharp(buf)
            .rotate()
            .resize({ width: 2000, withoutEnlargement: true });
          if (ext === ".png") img = img.png({ compressionLevel: 9, palette: true });
          if (ext === ".jpg" || ext === ".jpeg")
            img = img.jpeg({ quality: 82, mozjpeg: true });
          if (ext === ".webp") img = img.webp({ quality: 82 });
          fs.writeFileSync(f, await img.toBuffer());
          optimized++;
        } else if (ext === ".svg" && optimize) {
          const res = optimize(fs.readFileSync(f, "utf8"), { multipass: true });
          fs.writeFileSync(f, res.data);
          svgs++;
        }
      }
    }
    console.log(`✔ Optimized images: ${optimized}, SVGs: ${svgs}`);
    break;
  }

  case "analyze": {
    if (!existsSync("node_modules/vite-bundle-visualizer")) {
      console.log("ℹ  npm i -D vite-bundle-visualizer");
      break;
    }
    process.env.VISUALIZER = "true";
    run("vite build");
    console.log("➡  Open dist/stats.html");
    break;
  }

  case "brotli": {
    if (!existsSync("dist")) {
      console.log("ℹ  Build first");
      break;
    }
    const zlib = await import("node:zlib");
    const fs = await import("node:fs");
    const path = await import("node:path");
    const walkLocal = function* (dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walkLocal(p);
        else yield p;
      }
    };
    let c = 0;
    for (const f of walkLocal("dist")) {
      const br = zlib.brotliCompressSync(fs.readFileSync(f));
      fs.writeFileSync(f + ".br", br);
      c++;
    }
    console.log(`✔ Precompressed ${c} files`);
    break;
  }

  case "css-to-scss": {
      let postcss, postcssScss;
      try {
          postcss = (await import("postcss")).default;
          postcssScss = (await import("postcss-scss")).default;
      } catch {
          console.log("ℹ  Missing dependencies for css-to-scss. Please install them by running:");
          console.log("   npm install -D postcss postcss-scss");
          break;
      }

      const { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } = await import("fs");
      const { relative, join, dirname } = await import("path");

      function* walk(dir) {
          const files = readdirSync(dir, { withFileTypes: true });
          for (const file of files) {
              const fullPath = join(dir, file.name);
              if (file.isDirectory()) {
                  yield* walk(fullPath);
              } else {
                  yield fullPath;
              }
          }
      }

      const srcDir = "src";
      const outDir = "src/scss";

      if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

      function astToScssString(node, indent = 0) {
          let out = "";
          const pad = "  ".repeat(indent);

          if (node.type === "rule") {
              out += `${pad}${node.selector.trim()} {\n`;
              const sortedNodes = [...node.nodes].sort((a, b) => {
                  const typeOrder = { 'decl': 1, 'rule': 2, 'atrule': 3 };
                  return (typeOrder[a.type] || 4) - (typeOrder[b.type] || 4);
              });
              for (const child of sortedNodes) {
                  out += astToScssString(child, indent + 1);
              }
              out += `${pad}}\n`;
          } else if (node.type === "decl") {
              out += `${pad}${node.prop}: ${node.value};\n`;
          } else if (node.type === "atrule") {
              out += `${pad}@${node.name} ${node.params} {\n`;
              for (const child of node.nodes) {
                  out += astToScssString(child, indent + 1);
              }
              out += `${pad}}\n`;
          } else if (node.type === "comment") {
              const content = node.text.trim().split('\n').map(l => ` * ${l.trim()}`).join('\n');
              out += `${pad}/*\n${pad}${content}\n${pad} */\n`;
          }
          return out;
      }
      
      /**
       * The core logic to convert a flat list of CSS rules into a nested SCSS structure.
       * @param {import('postcss').Rule[]} rules - The flat list of PostCSS rules.
       * @returns {import('postcss').Rule[]} A new list of root-level rules with children nested.
       */
      function nestRules(rules) {
          const rootRules = [];

          // Sort rules by selector length to ensure parents are generally processed before children.
          const sortedRules = [...rules].sort((a, b) => a.selector.length - b.selector.length);

          for (const rule of sortedRules) {
              let parentNode = null;
              let bestParentSelector = null;

              // This function recursively searches the entire tree of already-placed rules
              // to find the deepest, most specific parent for the current rule.
              const findParent = (container, parentSelectorChain) => {
                  for (const node of container) {
                      if (node.type !== 'rule') continue;

                      const currentSelectorChain = parentSelectorChain ? `${parentSelectorChain} ${node.selector}` : node.selector;

                      if (rule.selector.startsWith(currentSelectorChain) && rule.selector.length > currentSelectorChain.length) {
                          const nextChar = rule.selector[currentSelectorChain.length];
                          if ([' ', '>', '+', '~', ':', '.', '['].includes(nextChar)) {
                              // This is a potential parent. Is it better than the last one?
                              if (!bestParentSelector || currentSelectorChain.length > bestParentSelector.length) {
                                  bestParentSelector = currentSelectorChain;
                                  parentNode = node;
                              }
                          }
                      }
                      if (node.nodes) {
                          findParent(node.nodes, currentSelectorChain);
                      }
                  }
              };
              
              findParent(rootRules, '');

              if (parentNode) {
                  let newSelector = rule.selector.substring(bestParentSelector.length);
                  if (![' ', '>', '+', '~'].includes(newSelector[0])) {
                      newSelector = '&' + newSelector;
                  }
                  rule.selector = newSelector.trim();
                  parentNode.append(rule);
              } else {
                  rootRules.push(rule);
              }
          }
          return rootRules;
      }

      /**
       * Recursively walks the nested rule tree and merges rules with identical declarations.
       * @param {import('postcss').Container} container - The container node (or a wrapper) to process.
       * @param {number} depth - The current nesting depth for formatting.
       */
      function mergeIdenticalRules(container, depth = 0) {
          if (!container.nodes) return;
          const declsMap = new Map();
          const pad = '  '.repeat(depth + 1);
          let i = 0;
          while(i < container.nodes.length) {
              const node = container.nodes[i];
              if(node.type === 'rule') {
                  const decls = node.nodes.filter(n => n.type === 'decl').map(d => d.toString()).join(';');
                  if(decls) {
                      if(declsMap.has(decls)) {
                          const existingRule = declsMap.get(decls);
                          existingRule.selector += `,\n${pad}${node.selector}`;
                          container.nodes.splice(i, 1); // Use standard array splice
                      } else {
                          declsMap.set(decls, node);
                          i++;
                      }
                  } else { i++; }
              } else { i++; }
          }
          for(const node of container.nodes) {
              if (node.type === 'rule') mergeIdenticalRules(node, depth + 1);
          }
      }

      console.log("🚀 Starting CSS to SCSS conversion...");

      for (const file of walk(srcDir)) {
          if (!file.endsWith(".css")) continue;

          let css = readFileSync(file, "utf8");
          let variables = "";

          const rootVars = [...css.matchAll(/--([\w-]+):\s*([^;]+);/g)];
          if (rootVars.length > 0) {
              variables = rootVars.map(([, name, value]) => `$${name}: ${value.trim()};\n`).join('');
              css = css.replace(/:root\s*{[^}]+}\s*/g, "");
          }
          css = css.replace(/var\(--([\w-]+)\)/g, (_, v) => `$${v}`);

          const root = postcss().process(css, { syntax: postcssScss }).root;

          const processContainer = (container) => {
              // First, de-group all comma-separated selectors into individual rules.
              const degroupedNodes = container.nodes.flatMap(node => {
                  if (node.type === 'rule' && node.selector.includes(',')) {
                      return node.selector.split(',').map(s => node.clone({ selector: s.trim() }));
                  }
                  return node;
              });
              
              const rules = degroupedNodes.filter(n => n.type === 'rule');
              const otherNodes = degroupedNodes.filter(n => n.type !== 'rule');

              // Second, build the nested structure from the de-grouped rules.
              const nestedRules = nestRules(rules);

              // Third, merge identical rules in the newly created structure.
              mergeIdenticalRules({ nodes: nestedRules }, 0);
              
              container.removeAll();
              container.append([...otherNodes, ...nestedRules]);

              // Finally, do the same for any nested @-rules.
              container.walkAtRules(atRule => processContainer(atRule));
          };

          processContainer(root);
          
          let scssBody = `// Auto-converted from ${relative(srcDir, file)}\n`;
          scssBody += `@import "variables";\n@import "mixins";\n\n`;
          scssBody += root.nodes.map(node => astToScssString(node, 0)).join("\n");

          const relPath = relative(srcDir, file);
          const outFile = join(outDir, relPath).replace(/\.css$/, ".scss");
          mkdirSync(dirname(outFile), { recursive: true });
          writeFileSync(outFile, scssBody);
          console.log(`✔ Converted ${file} → ${outFile}`);

          const variablesFile = join(outDir, "_variables.scss");
          if (!existsSync(variablesFile)) {
              writeFileSync(variablesFile, "// Global SCSS Variables\n\n");
          }
          if (variables) {
              writeFileSync(variablesFile, variables + "\n", { flag: "a" });
          }

          const mixinsFile = join(outDir, "_mixins.scss");
          if (!existsSync(mixinsFile)) {
              writeFileSync(
                  mixinsFile,
                  `// Common mixins\n\n@mixin flex-center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n`
              );
          }
      }

      console.log("✔ Finished converting CSS to SCSS.");
      break;
  }


  default:
    console.log(
      "Usage: npm run task <build|lint|format|clean|images|analyze|brotli|css-to-scss>"
    );
}