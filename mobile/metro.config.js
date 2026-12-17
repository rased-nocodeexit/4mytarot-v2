// Metro for the native app. mobile/ sits inside the website's repository, whose own
// node_modules (React 19 for Next.js, etc.) lies one level up. Metro must never resolve
// React / React Native from there:
// - it only watches mobile/ (files outside the watch folders cannot be resolved at all),
// - mobile/node_modules is the module path,
// - the parent node_modules is blocked explicitly.
// Hierarchical lookup stays on (expo-doctor's recommendation): packages keep their own nested
// node_modules (e.g. react-native-reanimated/node_modules/semver), and the walk up from
// mobile/ is cut off by the block list.
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const parentModules = path.resolve(projectRoot, '..', 'node_modules');
const escape = (p) => p.replace(/[/\\]/g, '[/\\\\]').replace(/[.*+?^${}()|[\]]/g, (c) => (c === '[' || c === ']' ? c : `\\${c}`));

const config = getDefaultConfig(projectRoot);

config.watchFolders = [projectRoot];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')];
const blockParent = new RegExp(`^${escape(parentModules)}[/\\\\].*`);
const existing = config.resolver.blockList;
config.resolver.blockList = existing ? [].concat(existing, blockParent) : [blockParent];

module.exports = config;
