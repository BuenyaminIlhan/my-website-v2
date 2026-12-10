/**
 * Test setup file (angular.json, test target, setupFiles): runs before every spec file
 * and makes sure `localStorage` and `sessionStorage` work. The logic and the reason
 * live in src/testing/storage-fallback.ts.
 */
import { ensureStorage } from './src/testing/storage-fallback.ts';

ensureStorage();
