import test from 'node:test';
import assert from 'node:assert/strict';
import {binding,interludes} from '../src/winter-binding.mjs';

const season=mask=>({winter:{chapters:Array.from({length:10},(_,i)=>({day:i+1,room:i%6,choice:mask>>i&1}))}});

test('A missing reader leaves five distinct interludes and a final invitation',()=>{
 assert.equal(new Set(interludes).size,5);
 assert.ok(interludes.every(piece=>piece.length>500));
 assert.match(interludes[4],/ten novels/);
});

test('All ten decisions survive in the bound index, including paths with equal totals',()=>{
 const indexes=new Set();
 for(let mask=0;mask<1024;mask++){
  const s=season(mask);
  const book=binding(s);
  assert.deepEqual(s,season(mask));
  assert.deepEqual(binding(structuredClone(s)),book);
  assert.equal(book.options.length,3);
  for(const field of ['label','result','letter']){
   const fields=book.options.map(option=>option[field]);
   assert.equal(new Set(fields).size,3);
   assert.ok(fields.every(text=>text.length>(field==='label'?8:250)&&!text.includes('undefined')));
  }
  indexes.add(book.intro);
 }
 assert.equal(indexes.size,1024);
});

test('The binder needs ten decisions including the last one',()=>{
 const s=season(0);
 delete s.winter.chapters[9].choice;
 assert.throws(()=>binding(s),/Ten finished/);
 s.winter.chapters.pop();
 assert.throws(()=>binding(s),/Ten finished/);
});
