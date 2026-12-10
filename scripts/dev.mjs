import { spawn } from 'node:child_process';
import path from 'node:path';

const portArg = process.argv.find((arg) => arg.startsWith('--port='))?.split('=')[1];
const port = portArg || process.env.PORT || '3000';
const nextBin = path.join(process.cwd(), 'node_modules', '.bin', 'next');

const child = spawn(nextBin, ['dev', '-p', port, '-H', '0.0.0.0'], {
  stdio: 'inherit',
  env: process.env,
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal);
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
