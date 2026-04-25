const fs = require('fs');
const path = require('path');

// 1. Fix params
const dynamicPages = [
  'app/property/[id]/page.tsx',
  'app/property/[id]/tour/page.tsx',
  'app/builder/[id]/page.tsx',
  'app/builder/deal/[id]/page.tsx',
  'app/buyer/deal/[id]/page.tsx',
  'app/builder/property/[id]/edit-active/page.tsx',
  'app/builder/property/[id]/edit-booked/page.tsx',
];

for (const file of dynamicPages) {
  let content = fs.readFileSync(file, 'utf8');
  
  if (!content.includes("import { use } from 'react'")) {
    content = "import { use } from 'react';\n" + content;
  }

  content = content.replace(
    /export default function (\w+)\(\{\s*params\s*\}\s*:\s*\{\s*params\s*:\s*\{\s*id:\s*string\s*\}\s*\}\)\s*\{/g,
    "type Props = { params: Promise<{ id: string }> };\n\nexport default function $1({ params }: Props) {\n  const { id } = use(params);"
  );
  
  content = content.replace(/params\.id/g, 'id');
  
  fs.writeFileSync(file, content);
}

// 2. Fix images
function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      if (file !== 'node_modules' && file !== '.next') {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
}

const allFiles = walkSync('app').concat(walkSync('components'));

for (const file of allFiles) {
  let content = fs.readFileSync(file, 'utf8');
  // Simple regex to match <Image ... fill ... />
  // We need to inject sizes="..." before or after fill
  let modified = false;
  
  content = content.replace(/<Image([^>]*?)fill([^>]*?)>/g, (match, p1, p2) => {
    if (match.includes('sizes=')) return match;
    
    let sizes = '"(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"'; // Default for grids/cards
    
    const fileLower = file.toLowerCase();
    const isSmall = match.includes('w-8 h-8') || match.includes('w-12 h-12') || match.includes('rounded-full') || match.includes('w-16') || match.includes('w-20') || fileLower.includes('profile') || fileLower.includes('notifications') || fileLower.includes('edit-') || fileLower.includes('deals');
    const isHero = match.includes('hero') || fileLower.includes('page.tsx') && fileLower === 'app\\page.tsx';
    
    if (isSmall) sizes = '"(max-width: 768px) 100vw, 25vw"';
    if (isHero) sizes = '"100vw"';
    
    modified = true;
    return `<Image${p1}fill sizes=${sizes}${p2}>`;
  });
  
  if (modified) {
    fs.writeFileSync(file, content);
  }
}

// 3. suppressHydrationWarning
let layoutPath = 'app/layout.tsx';
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, 'utf8');
  layout = layout.replace('<html lang="en">', '<html lang="en" suppressHydrationWarning>');
  fs.writeFileSync(layoutPath, layout);
}

const nextConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
  turbopack: {
    root: __dirname,
  },
}

module.exports = nextConfig
`;
fs.writeFileSync('next.config.js', nextConfig);
if (fs.existsSync('next.config.ts')) {
  fs.unlinkSync('next.config.ts');
}

// 4. Fix mock data URL
let mockData = fs.readFileSync('lib/mock-data.ts', 'utf8');
mockData = mockData.replace(/https:\/\/images\.unsplash\.com\/photo-1502672260266-1c1de2d9d000\?w=800&q=80/g, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80');
fs.writeFileSync('lib/mock-data.ts', mockData);
