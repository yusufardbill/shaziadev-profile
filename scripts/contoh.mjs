// npm run contoh: astro dev dengan artikel contoh, boleh berdampingan dengan npm run dev. Tambahan argumen diteruskan, mis. -- --port 4610
import { spawn } from 'node:child_process';
import { startFake, TOKEN } from './check/fake-shazydoc.mjs';

const fake = await startFake();
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'dev', '--ignore-lock', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, SHAZYDOC_API: fake.api, SHAZYDOC_TOKEN: TOKEN },
});
child.on('close', (code) => { fake.close(); process.exit(code ?? 0); });
