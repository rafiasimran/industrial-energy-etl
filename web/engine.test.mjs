import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCSV,transform,toCSV,sample,columns} from './engine.mjs';
test('sample disposition reconciles',()=>{const {quality:q,rows}=transform(parseCSV(sample));assert.equal(q.rows_in,8);assert.equal(q.rows_out,4);assert.equal(q.duplicates_removed,1);assert.equal(q.unknown_unit_rejected,1);assert.equal(q.impossible_values_rejected,1);assert.equal(q.rows_dropped_missing_critical,1);assert.equal(q.rows_converted_from_wh,1);assert.equal(rows.reduce((s,r)=>s+r.energy_kwh,0),120)});
test('quoted fields parse',()=>{assert.equal(parseCSV(columns.join(',')+'\nR1,M1,"A,B",2026-06-01 00:00:00,1,kWh,400,50,idle')[0].plant,'A,B')});
test('missing headers rejected',()=>assert.throws(()=>parseCSV('a,b\n1,2')));
test('invalid dates rejected',()=>{const r=parseCSV(sample)[0];r.timestamp='2026-02-30 00:00:00';assert.equal(transform([r]).quality.rows_out,0)});
test('spreadsheet formulas escaped',()=>assert.ok(toCSV([{reading_id:'=1+1'}]).includes("'=1+1")));
