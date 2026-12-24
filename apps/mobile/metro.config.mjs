import { resolve } from 'node:path';
import metro from 'expo/metro-config.js';

const config = metro.getDefaultConfig(import.meta.dirname);
config.watchFolders.push(
  resolve(import.meta.dirname, '../../content/source/prerequisites'),
  resolve(import.meta.dirname, '../../content/voice'),
);

export default config;
