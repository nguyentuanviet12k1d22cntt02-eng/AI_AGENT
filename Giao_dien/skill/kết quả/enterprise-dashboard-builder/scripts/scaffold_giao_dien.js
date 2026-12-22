#!/usr/bin/env node
/**
 * scaffold_giao_dien.js
 * Khởi tạo khung thư mục GiaoDien/ chuẩn (hoặc copy từ bộ mẫu assets/GiaoDien).
 * Cách dùng:
 *   node scripts/scaffold_giao_dien.js ./GiaoDien
 *   node scripts/scaffold_giao_dien.js ./GiaoDien --with-assets
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const withAssets = args.includes('--with-assets');
const targetArg = args.find((a) => !a.startsWith('--'));
const targetDir = targetArg ? path.resolve(targetArg) : path.resolve(process.cwd(), 'GiaoDien');

const skillRoot = path.resolve(__dirname, '..');
const templateAssets = path.join(skillRoot, 'assets', 'GiaoDien');

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (withAssets && fs.existsSync(templateAssets)) {
  copyDir(templateAssets, targetDir);
  console.log(`✅ Đã sao chép toàn bộ template chuẩn vào: ${targetDir}`);
} else {
  ['', 'css', 'js', 'pages'].forEach((sub) => {
    const dir = path.join(targetDir, sub);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  console.log(`✅ Đã khởi tạo khung rỗng GiaoDien/{css,js,pages} tại: ${targetDir}`);
}
