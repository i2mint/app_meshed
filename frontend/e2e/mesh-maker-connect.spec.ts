/**
 * Connecting function nodes, with the backend's answers played by the test.
 */

import { test, expect, type Locator, type Page } from '@playwright/test';

const parameter = (name: string, kind = 'POSITIONAL_OR_KEYWORD') => ({ name, kind, annotation: 'float', default: null, has_default: false });
const func = (name: string, ...parameters: object[]) => ({ name, doc: null, parameters, return_annotation: 'float', module: null });
const METADATA = {
  add: func('add', parameter('a'), parameter('b')),
  scale: func('scale', parameter('value'), parameter('factor'), parameter('options', 'VAR_KEYWORD')),
};

const node = (page: Page, name: string) => page.locator('.react-flow__node', { hasText: name });

/** The page with an `add` and a `scale` node; `save` gives the body of the last save. */
async function open(page: Page) {
  const saved: { edges: object[]; nodes: { id: string }[] }[] = [];
  await page.route('**/functions', (r) => r.fulfill({ json: { functions: Object.keys(METADATA), metadata: METADATA } }));
  await page.route('**/schema/function/*', (r) => r.fulfill({ json: { type: 'object', properties: {} } }));
  await page.route('**/store/meshes/*', (r) => {
    if (r.request().method() === 'PUT') saved.push(r.request().postDataJSON());
    return r.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
  });
  page.on('dialog', (d) => d.accept());
  await page.goto('/');
  await page.locator('nav button', { hasText: 'Mesh Maker' }).click();
  for (const [name, at] of [['add', 0.1], ['scale', 0.9]] as const) {
    await page.evaluate((value) => void (Math.random = () => value), at); // nodes are put at random: keep them apart
    await page.locator('.function-palette button', { hasText: name }).click();
    await expect(node(page, name)).toBeVisible();
  }
  await expect(page.locator('.react-flow__node')).toHaveCount(2);
  await page.locator('.react-flow__controls-fitview').click();
  for (const name of ['add', 'scale']) await expect(node(page, name)).toBeInViewport({ ratio: 0.99 });
  return {
    save: async () => {
      await page.getByRole('button', { name: 'Save' }).click();
      await expect.poll(() => saved.length).toBeGreaterThan(0);
      return saved.pop()!;
    },
  };
}

async function drag(page: Page, from: Locator, to: Locator) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}

test('a node has one input per named parameter, and one output', async ({ page }) => {
  await open(page);
  await expect(node(page, 'add').locator('.react-flow__handle.target')).toHaveCount(2);
  await expect(node(page, 'scale').locator('.react-flow__handle.target')).toHaveCount(2);
  await expect(node(page, 'scale')).toContainText('factor');
  await expect(node(page, 'add').locator('.react-flow__handle.source')).toHaveCount(1);
});

test('an edge is saved with the parameter it ends on; a second one there takes its place', async ({ page }) => {
  const { save } = await open(page);
  const result = node(page, 'add').locator('.react-flow__handle.source');
  const input = (name: string, of = 'scale') => node(page, of).locator(`.react-flow__handle.target[data-handleid="${name}"]`);
  await drag(page, result, input('factor'));
  await drag(page, result, input('a', 'add')); // a node cannot feed itself
  await drag(page, node(page, 'scale').locator('.react-flow__handle.source'), input('b', 'add')); // nor through another
  await drag(page, result, input('factor'));
  await expect(page.locator('.react-flow__edge')).toHaveCount(1);
  const { nodes, edges } = await save();
  expect(edges).toEqual([{ source: nodes[0].id, target: nodes[1].id, sourceOutput: nodes[0].id, targetInput: 'factor' }]);
});
