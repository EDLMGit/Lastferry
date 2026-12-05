import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';

// Run against an already served production build. These checks use the visible
// controls and validated captain records. They do not enable the QA cove picker.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.cache/ms-playwright');
export default defineConfig({
  testDir:'./e2e',
  testMatch:/gameplay-clarity-.*\.spec\.ts$/,
  outputDir:resolve('.cache/clarity-playwright-results'),
  timeout:300000, expect:{timeout:12000}, workers:1,
  reporter:'list',
  use:{actionTimeout:18000,launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
});
