#!/usr/bin/env node
/**
 * verify_giao_dien.js
 * Kiểm định toàn vẹn thư mục GiaoDien/:
 * 1. Chỉ cho phép đuôi .html, .css, .js.
 * 2. Không có nút "In Biểu Đồ" hoặc window.print().
 * 3. Không có thẻ <style>/<script> inline lớn (> 150 ký tự).
 * 4. Kiểm tra các liên kết nội bộ (<link href>, <script src>) trỏ tới file tồn tại.
 */

const fs = require('fs');
const path = require('path');

const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(process.cwd(), 'GiaoDien');

if (!fs.existsSync(targetDir)) {
  console.error(`❌ Thư mục không tồn tại: ${targetDir}`);
  process.exit(1);
}

const ALLOWED = new Set(['.html', '.css', '.js']);
const invalidFiles = [];
const counts = { html: 0, css: 0, js: 0 };
const printViolations = [];
const inlineViolations = [];
const brokenRefs = [];

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(fullPath);
      continue;
    }
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    const rel = path.relative(targetDir, fullPath);

    if (!ALLOWED.has(ext)) {
      invalidFiles.push(rel);
      continue;
    }

    counts[ext.slice(1)]++;
    if (ext !== '.html') continue;

    const content = fs.readFileSync(fullPath, 'utf8');
    if (content.toLowerCase().includes('in biểu đồ') || content.includes('window.print()')) {
      printViolations.push(rel);
    }

    const styles = content.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) || [];
    for (const s of styles) {
      if (s.length > 150) inlineViolations.push(`${rel} (<style>)`);
    }

    const scripts = content.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi) || [];
    for (const sc of scripts) {
      if (sc.length > 150) inlineViolations.push(`${rel} (<script>)`);
    }

    const refRegex = /(?:href|src)=["']([^"']+)["']/gi;
    let m;
    while ((m = refRegex.exec(content)) !== null) {
      const ref = m[1].split('?')[0].split('#')[0];
      if (!ref || ref.startsWith('http') || ref.startsWith('//') || ref.startsWith('mailto:') || ref.startsWith('data:')) {
        continue;
      }
      const resolved = path.resolve(path.dirname(fullPath), ref);
      if (!fs.existsSync(resolved)) {
        brokenRefs.push(`${rel} -> ${m[1]}`);
      }
    }
  }
}

scan(targetDir);

console.log(`=== VERIFY GIAODIEN: ${targetDir} ===`);
console.log(`Files: ${counts.html} HTML | ${counts.css} CSS | ${counts.js} JS (Total: ${counts.html + counts.css + counts.js})`);

let hasError = false;
if (invalidFiles.length) {
  hasError = true;
  console.error(`❌ File không hợp lệ (${invalidFiles.length}):`, invalidFiles.join(', '));
}
if (printViolations.length) {
  hasError = true;
  console.error(`❌ Còn nút In / window.print() (${printViolations.length}):`, printViolations.join(', '));
}
if (inlineViolations.length) {
  hasError = true;
  console.error(`❌ Inline CSS/JS lớn (${inlineViolations.length}):`, inlineViolations.join(', '));
}
if (brokenRefs.length) {
  hasError = true;
  console.error(`❌ Liên kết local bị thiếu (${brokenRefs.length}):`, brokenRefs.join(', '));
}

if (!hasError) {
  console.log('✅ ĐẠT CHUẨN 100%!');
  process.exit(0);
}
process.exit(1);
