import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidDir = path.join(root, 'android');
const appMainDir = path.join(androidDir, 'app', 'src', 'main');
const manifestPath = path.join(appMainDir, 'AndroidManifest.xml');
const resDir = path.join(appMainDir, 'res');
const gradlePath = path.join(androidDir, 'app', 'build.gradle');
const iconSourceDir = path.join(root, 'resources', 'android');

if (!fs.existsSync(androidDir)) {
  console.error('Folder android/ belum ada. Jalankan "npx cap add android" terlebih dahulu.');
  process.exit(1);
}

// 1. Ensure required Android permissions exist in AndroidManifest.xml
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  const requiredPermissions = [
    'android.permission.INTERNET',
    'android.permission.ACCESS_NETWORK_STATE',
    'android.permission.ACCESS_COARSE_LOCATION',
    'android.permission.ACCESS_FINE_LOCATION',
    'android.permission.POST_NOTIFICATIONS',
  ];

  const missing = requiredPermissions.filter(
    (perm) => !manifest.includes(`android:name="${perm}"`)
  );

  if (missing.length > 0) {
    const tags = missing
      .map((perm) => `    <uses-permission android:name="${perm}" />`)
      .join('\n');
    manifest = manifest.replace('</manifest>', `${tags}\n</manifest>`);
    fs.writeFileSync(manifestPath, manifest, 'utf8');
    console.log(`Added Android permissions: ${missing.join(', ')}`);
  }

  // Enable clean emerald launcher theme color and allow backup
  if (!manifest.includes('android:usesCleartextTraffic')) {
    manifest = manifest.replace(
      '<application',
      '<application\n        android:usesCleartextTraffic="false"'
    );
    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }
}

// 2. Copy pre-generated crisp launcher icons across all Android densities
if (fs.existsSync(iconSourceDir)) {
  const densities = fs.readdirSync(iconSourceDir);
  for (const density of densities) {
    const srcDensityDir = path.join(iconSourceDir, density);
    if (!fs.statSync(srcDensityDir).isDirectory()) continue;
    const destDensityDir = path.join(resDir, density);
    fs.mkdirSync(destDensityDir, { recursive: true });
    for (const file of fs.readdirSync(srcDensityDir)) {
      if (file.endsWith('.png')) {
        fs.copyFileSync(
          path.join(srcDensityDir, file),
          path.join(destDensityDir, file)
        );
      }
    }
  }
  console.log('Copied launcher icons to android/app/src/main/res/mipmap-*');
}

// 3. Align adaptive icon background color to CFD emerald (#0E5A36)
const bgColorXmlPath = path.join(resDir, 'values', 'ic_launcher_background.xml');
fs.mkdirSync(path.dirname(bgColorXmlPath), { recursive: true });
fs.writeFileSync(
  bgColorXmlPath,
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0E5A36</color>
</resources>
`,
  'utf8'
);

// 4. Ensure app_name is properly set in strings.xml
const stringsXmlPath = path.join(resDir, 'values', 'strings.xml');
if (fs.existsSync(stringsXmlPath)) {
  let stringsXml = fs.readFileSync(stringsXmlPath, 'utf8');
  stringsXml = stringsXml.replace(
    /<string name="app_name">[^<]*<\/string>/,
    '<string name="app_name">CFD Arjawinangun</string>'
  );
  stringsXml = stringsXml.replace(
    /<string name="title_activity_main">[^<]*<\/string>/,
    '<string name="title_activity_main">CFD Arjawinangun</string>'
  );
  fs.writeFileSync(stringsXmlPath, stringsXml, 'utf8');
}

// 5. Optional automatic versioning from CI environment variables
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  const versionCode = process.env.ANDROID_VERSION_CODE;
  const versionName = process.env.ANDROID_VERSION_NAME;

  if (versionCode && /^\d+$/.test(versionCode)) {
    gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  }
  if (versionName && versionName.trim()) {
    gradle = gradle.replace(
      /versionName\s+"[^"]*"/,
      `versionName "${versionName.trim()}"`
    );
  }
  fs.writeFileSync(gradlePath, gradle, 'utf8');
}

console.log('Android project configured successfully for CFD Arjawinangun.');
