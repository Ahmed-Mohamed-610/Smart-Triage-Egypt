import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scenarios, initialState, demoReducer } from '../src/demo.js';

test('all catalogue examples are fictional and have unique IDs', () => {
  assert.equal(scenarios.length, 3);
  assert.equal(new Set(scenarios.map(s=>s.id)).size, scenarios.length);
  for (const s of scenarios) assert.match(s.id, /^DEMO-\d\d$/);
});
test('preview without a known selection never transitions', () => {
  assert.equal(demoReducer(initialState, {type:'preview'}),initialState);
  assert.equal(demoReducer(initialState, {type:'select',id:'arbitrary value'}),initialState);
});
test('only closed catalogue scenarios may be previewed and reset', () => {
  for (const s of scenarios) {
    const selected = demoReducer(initialState,{type:'select',id:s.id});
    assert.deepEqual(selected,{selectedId:s.id,view:'choose'});
    const displayed=demoReducer(selected,{type:'preview'});
    assert.deepEqual(displayed,{selectedId:s.id,view:'preview'});
    assert.equal(demoReducer(displayed,{type:'reset'}),initialState);
  }
});
test('switching example closes old preview', () => {
  const state={selectedId:'DEMO-01',view:'preview'};
  assert.deepEqual(demoReducer(state,{type:'select',id:'DEMO-02'}),{selectedId:'DEMO-02',view:'choose'});
});
test('active source has no input fields, network API calls, or external URLs', () => {
  const active = ['src/App.jsx','src/demo.js','index.html'].map(p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')).join('\n');
  assert.doesNotMatch(active, /<\s*(input|textarea|form)\b|\bfetch\s*\(|XMLHttpRequest|WebSocket|VITE_|https?:\/\//i);
  assert.match(active,/connect-src 'none'/);
});
