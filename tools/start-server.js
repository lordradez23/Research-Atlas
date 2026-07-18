const { spawn } = require('child_process');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');
const port = process.env.PORT || '8000';

function tryCommand(commands) {
  return new Promise((resolve, reject) => {
    const run = (index) => {
      if (index >= commands.length) {
        reject(new Error('No supported Python interpreter found. Please install Python 3.'));
        return;
      }

      const cmd = commands[index];
      const child = spawn(cmd, ['-m', 'http.server', port], {
        cwd: publicDir,
        stdio: 'ignore',
      });

      child.on('error', () => run(index + 1));
      child.on('spawn', () => {
        child.stdout?.destroy();
        child.stderr?.destroy();
        resolve(cmd);
      });
    };

    run(0);
  });
}

(async () => {
  try {
    const command = await tryCommand(['python3', 'python', 'py']);
    console.log(`Starting static server with ${command} on http://localhost:${port}`);
    const child = spawn(command, ['-m', 'http.server', port], {
      cwd: publicDir,
      stdio: 'inherit',
      shell: false,
    });

    child.on('exit', (code) => {
      process.exit(code || 0);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
})();
