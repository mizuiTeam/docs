// Inicia o `next dev` a partir do caminho com a letra do drive em maiúscula.
// No Windows, abrir o projeto como "c:\..." (padrão do terminal do VS Code) faz o
// Next misturar "c:" e "C:" nos caminhos dos módulos e quebrar a hidratação
// ("Could not find the module ... in the React Client Manifest").
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
// Resolve o Next a partir do caminho normalizado, não do caminho deste script.
const nextBin = createRequire(path.join(cwd, 'package.json')).resolve('next/dist/bin/next');

const child = spawn(process.execPath, [nextBin, 'dev', ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
