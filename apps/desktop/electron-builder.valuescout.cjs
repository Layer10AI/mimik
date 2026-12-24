const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { load } = require('js-yaml');

const NAME = 'ValueScout Show-me';
const FILE_NAME = 'ValueScout-Show-me';
const COMPANY = 'Layer10';
const base = load(readFileSync(join(__dirname, 'electron-builder.yml'), 'utf8'));

module.exports = {
  ...base,
  appId: 'ai.layer10.valuescout.showme',
  productName: NAME,
  executableName: NAME,
  copyright: `Copyright © 2026 ${COMPANY}`,
  extraMetadata: {
    name: 'valuescout-show-me',
    productName: NAME,
    description: NAME,
    homepage: 'https://valuescout.layer10.ai/',
    author: { name: COMPANY, email: 'harsh.s@layer10.ai' },
  },
  directories: { output: 'dist/valuescout', buildResources: 'resources/valuescout' },
  extraResources: [{ from: 'resources/valuescout', to: 'valuescout' }],
  fileAssociations: base.fileAssociations.map((type) => ({
    ...type,
    name: `${NAME} guide`,
    description: `${NAME} guide`,
  })),
  publish: null,
  mac: {
    ...base.mac,
    artifactName: `${FILE_NAME}-\${version}-\${arch}.\${ext}`,
    extendInfo: {
      NSMicrophoneUsageDescription: `${NAME} listens while you narrate a recording, when you turn narration on.`,
    },
  },
  nsis: { ...base.nsis, artifactName: `${FILE_NAME}-\${version}.\${ext}` },
  linux: {
    ...base.linux,
    executableName: 'valuescout-show-me',
    artifactName: `${FILE_NAME}-\${version}-\${arch}.\${ext}`,
  },
};
