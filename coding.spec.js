
const assert = require('assert');
const { deduplicateEvents } = require('./coding');

function deepEqual(a, b) {
	try {
		assert.deepStrictEqual(a, b);
		return true;
	} catch (e) {
		return false;
	}
}

// Test 1: example from the original file
(function testExample() {
	const events = [
		{id: 1, timestamp: 1000},
		{id: 2, timestamp: 1500},
		{id: 1, timestamp: 2000},
		{id: 1, timestamp: 4000},
		{id: 2, timestamp: 5000},
	];
	const windowMs = 2000;
	const out = deduplicateEvents(events, windowMs);
	const expected = [
		{id:1, timestamp:2000},
		{id:1, timestamp:4000},
		{id:2, timestamp:5000},
	];
	assert.ok(deepEqual(out, expected), 'example should match expected deduplicated output');
	console.log('✔ testExample passed');
})();

// Test 2: empty input
(function testEmpty() {
	const out = deduplicateEvents([], 1000);
	assert.ok(Array.isArray(out) && out.length === 0, 'empty input should return empty array');
	console.log('✔ testEmpty passed');
})();

// Test 3: zero windowMs should allow every event
(function testZeroWindow() {
	const events = [
		{id: 'a', timestamp: 0},
		{id: 'a', timestamp: 0},
		{id: 'a', timestamp: 1},
	];
	const out = deduplicateEvents(events, 0);
	// when window is 0, events with same timestamp are allowed because diff >= 0
	const expected = events.slice();
	assert.ok(deepEqual(out, expected), 'window 0 should allow all events');
	console.log('✔ testZeroWindow passed');
})();

// Test 4: same timestamps with positive window should dedupe
(function testSameTimestamp() {
	const events = [
		{id: 1, timestamp: 1000},
		{id: 1, timestamp: 1000},
		{id: 1, timestamp: 1001},
	];
	const out = deduplicateEvents(events, 1);
	// first event kept (lastSeen=1000), second event has diff 0 (<1) dropped, third has diff 1 >=1 kept
	const expected = [
		{id:1, timestamp:1000},
		{id:1, timestamp:1001},
	];
	assert.ok(deepEqual(out, expected), 'should dedupe events with same timestamps when window > 0');
	console.log('✔ testSameTimestamp passed');
})();

// Test 5: non-integer ids (strings) and out-of-order timestamps should rely on input order
(function testStringIdsAndOrder() {
	const events = [
		{id: 'x', timestamp: 3000},
		{id: 'x', timestamp: 1000},
		{id: 'x', timestamp: 4000},
	];
	const out = deduplicateEvents(events, 2000);
	// Behavior uses lastSeen as seen in sequence, so first kept, second (1000) compared to lastSeen 3000 gives -2000 < 2000 so dropped, third (4000) compared to 3000 diff 1000 < 2000 dropped
	const expected = [
		{id: 'x', timestamp: 3000},
	];
	assert.ok(deepEqual(out, expected), 'should use sequence order for lastSeen logic');
	console.log('✔ testStringIdsAndOrder passed');
})();

console.log('\nAll tests passed');
