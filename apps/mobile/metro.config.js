const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');
const workspaceModules = path.resolve(workspaceRoot, 'node_modules');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  workspaceModules,
];
config.resolver.disableHierarchicalLookup = false;

/** pnpm nests deps; pin critical hoisted packages for web bundles */
config.resolver.extraNodeModules = {
  '@babel/runtime': path.join(workspaceModules, '@babel/runtime'),
  fbjs: path.join(workspaceModules, 'fbjs'),
  debug: path.join(workspaceModules, 'debug'),
  '@react-native/normalize-colors': path.join(workspaceModules, '@react-native/normalize-colors'),
  '@expo/metro-runtime': path.join(workspaceModules, '@expo/metro-runtime'),
  '@expo/log-box-utils': path.join(workspaceModules, '@expo/log-box-utils'),
};

module.exports = config;