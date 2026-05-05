const fs = require('fs');
const path = require('path');

const directories = ['src', 'backend', '.'];
const extensions = ['.js', '.jsx', '.cjs', '.html', '.md', '.json'];
const ignoreDirs = ['node_modules', '.git', 'dist', 'scratch'];

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let newContent = content
    .replace(/NexusOS/g, 'HireFlow')
    .replace(/Nexus Technology/g, 'HireFlow')
    .replace(/Nexus/g, 'HireFlow')
    .replace(/nexusos/gi, 'hireflow');

  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    if (ignoreDirs.includes(file)) continue;
    
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else {
      const ext = path.extname(fullPath);
      if (extensions.includes(ext) || file === '.env') {
        replaceInFile(fullPath);
      }
    }
  }
}

for (const dir of directories) {
  if (dir === '.' || fs.existsSync(dir)) {
     if (dir === '.') {
         const rootFiles = fs.readdirSync('.');
         for (const file of rootFiles) {
            if (ignoreDirs.includes(file)) continue;
            const fullPath = path.join('.', file);
            if (fs.statSync(fullPath).isFile()) {
                const ext = path.extname(fullPath);
                if (extensions.includes(ext) || file === '.env') {
                    replaceInFile(fullPath);
                }
            }
         }
     } else {
         processDirectory(dir);
     }
  }
}
