import assert from 'node:assert/strict';
import {
  getDimensionOptions,
  getDefaultProductSize,
  getWidths,
  resolveFixedSize,
  resolveLength,
  resolveOption,
  resolveSize,
  selectionForSku,
} from '../lib/product-dimensions.ts';

const size = (name, largo_mm, ancho_mm, price = 100, link_pago = `pay-${name}`) =>
  ({ name, largo_mm, ancho_mm, price, link_pago });
const irregular = [
  size('B', 2000, 1000, 200),
  size('A', 1000, 500, 100),
  size('C', 2000, 1500, 300),
];
assert.deepEqual(getDimensionOptions(irregular), { valid: true, lengths: [1000, 2000] });
assert.deepEqual(getWidths(irregular, 2000), [1000, 1500]);

for (const invalid of [
  size('missing', undefined, 1000),
  size('null', 1000, null),
  size('zero', 0, 1000),
  size('fraction', 1000.5, 1000),
  { ...size('blank', 1000, 500), name: '  ' },
]) assert.equal(getDimensionOptions([invalid]).valid, false, `reject ${invalid.name}`);
assert.equal(getDimensionOptions([size('one', 1000, 500), size('two', 1000, 500)]).valid, false, 'duplicate pair');
assert.equal(getDimensionOptions([size('same', 1000, 500), size('same', 2000, 1000)]).valid, false, 'duplicate name');

const fixedLength = [size('short', 1000, 500), size('wide', 1000, 700)];
assert.deepEqual(getDimensionOptions(fixedLength).lengths, [1000]);
assert.deepEqual(getWidths(fixedLength, 1000), [500, 700]);
const fixedWidth = [size('small', 1000, 500), size('long', 2000, 500)];
assert.deepEqual(getWidths(fixedWidth, 2000), [500]);
assert.equal(resolveFixedSize([size('only', 1000, 500)]).name, 'only');
assert.equal(resolveFixedSize(fixedLength), null);
assert.equal(resolveFixedSize(fixedWidth), null);

const onlyWidthAtLength = [size('first', 1000, 500), size('second', 2000, 500)];
assert.deepEqual(resolveLength(onlyWidthAtLength, 2000, null), { width: 500, selectedSize: onlyWidthAtLength[1] });
const widthsAtLength = [size('old', 1000, 500), size('keep', 2000, 500), size('other', 2000, 700)];
assert.deepEqual(resolveLength(widthsAtLength, 2000, 500), { width: 500, selectedSize: widthsAtLength[1] });
assert.deepEqual(resolveLength(widthsAtLength, 2000, 999), { width: null, selectedSize: null });
const exact = resolveSize(irregular, 2000, 1500);
assert.equal(exact, irregular[2]);
assert.deepEqual({ name: exact.name, price: exact.price, link_pago: exact.link_pago }, {
  name: 'C', price: 300, link_pago: 'pay-C',
});
assert.equal(resolveSize(irregular, 2000, 999), null);

const sameName = [size('Medida', null, null, 111), size('Medida', null, null, 222)];
assert.equal(resolveOption(sameName, 1), sameName[1], 'fallback resolves duplicate label by source index');
assert.equal(selectionForSku({ sku: 'A', size: exact }, 'B'), null);
assert.equal(selectionForSku({ sku: 'A', size: exact }, 'A'), exact);

const defaultOptions = [
  size('1100x700', 1100, 700),
  size('700x700', 700, 700),
  size('1400x400', 1400, 400),
  size('700x600', 700, 600),
];
assert.equal(getDefaultProductSize(defaultOptions), defaultOptions[3], 'minimum width compatible with minimum length, original object');
assert.equal(getDefaultProductSize([]), null, 'no variants');
const missingDimensions = [size('first', null, null), size('second', 700, 600)];
assert.equal(getDefaultProductSize(missingDimensions), missingDimensions[0], 'legacy fallback is first real variant');
const ambiguousDimensions = [size('dup1', 700, 600), size('dup2', 700, 600)];
assert.equal(getDefaultProductSize(ambiguousDimensions), ambiguousDimensions[0], 'ambiguous dimensions use first actual variant');

const defaultSkuA = getDefaultProductSize(defaultOptions);
const defaultSkuB = getDefaultProductSize([size('other-default', 900, 600)]);
assert.equal(selectionForSku({ sku: 'A', size: defaultSkuA }, 'B', defaultSkuB), defaultSkuB, 'SKU change selects new product default');
assert.equal(selectionForSku({ sku: 'A', size: exact }, 'A', defaultSkuA), exact, 'explicit selection survives rerender');
assert.equal(selectionForSku({ sku: 'A', size: null }, 'A', defaultSkuA), null, 'manual invalidation is not reset to default');
assert.equal(selectionForSku({ sku: 'A', size: exact }, 'B', defaultSkuB), defaultSkuB, 'stale previous SKU selection is never shown');
console.log('Product dimension checks passed.');
