// Reports what the React Compiler does with each component and hook:
// node scripts/compiler-report.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { transformSync } from '@babel/core';

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (
      /\.tsx?$/.test(name) &&
      !/\.(test|stories)\.tsx?$|\.d\.ts$/.test(name) &&
      !path.includes('/mocks/') &&
      !path.includes('/test/')
    )
      files.push(path);
  }
})('src');

const counts = { CompileSuccess: 0, CompileSkip: 0, CompileError: 0 };
const notes = [];
for (const file of files) {
  transformSync(readFileSync(file, 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins: [
      [
        'babel-plugin-react-compiler',
        {
          logger: {
            logEvent(_filename, event) {
              if (event.kind in counts) counts[event.kind] += 1;
              if (event.kind === 'CompileSkip' || event.kind === 'CompileError') {
                const reason =
                  event.reason ??
                  event.detail?.reason ??
                  event.detail?.options?.reason ??
                  JSON.stringify(event.detail ?? {}).slice(0, 120);
                notes.push(
                  `${event.kind}  ${relative('.', file)}:${event.fnLoc?.start.line ?? '?'}  ${String(reason).slice(0, 140)}`,
                );
              }
            },
          },
        },
      ],
    ],
  });
}
console.log(
  `${files.length} files: ${counts.CompileSuccess} functions compiled, ${counts.CompileSkip} skipped, ${counts.CompileError} could not be compiled`,
);
for (const note of notes) console.log(`  ${note}`);
