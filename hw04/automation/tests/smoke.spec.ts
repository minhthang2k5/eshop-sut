import fs from 'node:fs';
import path from 'node:path';
import { test, expect, API_URL, ADMIN_URL } from '../fixtures/base';
import { loadCases, type BaseCase } from '../utils/data';

interface SmokeCase extends BaseCase {
  app: 'web' | 'admin' | 'api';
  path: string;
}

const cases = loadCases<SmokeCase>('smoke.json');
const env = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'env.json'), 'utf-8'));

test.describe('Smoke — môi trường chạy test', () => {
  for (const c of cases) {
    test(`${c.id}: ${c.title}`, { tag: [`@${c.type}`, '@smoke'] }, async ({ page, request }) => {
      if (c.app === 'api') {
        const res = await request.get(`${API_URL}${c.path}`);
        expect(res.status()).toBe(200);
        expect(await res.json()).toHaveLength(env.seed.productCount);
        return;
      }
      const url = c.app === 'web' ? c.path : `${ADMIN_URL}${c.path}`;
      const response = await page.goto(url);
      expect(response?.ok()).toBeTruthy();
      await expect(page.locator('body')).not.toBeEmpty();
      await expect(page).toHaveTitle(/.+/);
    });
  }
});
