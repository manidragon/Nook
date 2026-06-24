const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(cmd) {
    console.log(`Running: ${cmd}`);
    try {
        const output = execSync(cmd, { encoding: 'utf-8', stdio: 'pipe' });
        console.log(output);
    } catch (e) {
        console.error(`Error executing ${cmd}: ${e.message}`);
        if (e.stdout) console.log(e.stdout);
        if (e.stderr) console.error(e.stderr);
    }
}

// 1. Reset the last commit
run('git reset HEAD~1');

// 2. Incrementally add, commit, and push each folder in NOOK_PICTURES
const nookDir = path.join(__dirname, 'images', 'NOOK_PICTURES');
const folders = fs.readdirSync(nookDir).filter(f => fs.statSync(path.join(nookDir, f)).isDirectory());

for (const folder of folders) {
    const folderPath = `images/NOOK_PICTURES/${folder}`;
    run(`git add "${folderPath}"`);
    // only commit if there are changes
    try {
        execSync(`git diff --cached --quiet`);
        console.log(`No changes for ${folder}`);
    } catch (e) {
        // diff returns 1 if there are changes
        run(`git commit -m "Add compressed ${folder} images"`);
        run('git push -u origin main');
    }
}

console.log('All incremental pushes completed!');
