import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distPath = path.join(projectRoot, 'dist');
const outputPath = path.join(projectRoot, 'luxafor-hub-web.zip');

async function assertDist() {
  try {
    const stat = await fs.stat(distPath);
    if (!stat.isDirectory()) {
      throw new Error('dist exists but is not a directory. Run "npm run build" first.');
    }
  } catch (error) {
    throw new Error('dist directory not found. Run "npm run build" before zipping.');
  }
}

async function addDirectory(zip, directory, base = '') {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    const relativePath = path.join(base, entry.name);
    if (entry.isDirectory()) {
      await addDirectory(zip, entryPath, relativePath);
    } else if (entry.isFile()) {
      const data = await fs.readFile(entryPath);
      zip.file(relativePath, data);
    }
  }
}

async function createZip() {
  await assertDist();
  const zip = new JSZip();
  await addDirectory(zip, distPath);
  const archive = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  await fs.writeFile(outputPath, archive);
  console.log(`ZIP created at ${outputPath}`);
}

createZip().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
