import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseQuality} from '../src/scene/quality.js';
import {sceneConfig} from '../src/scene/assembly.config.js';

test('FPS sampling only downgrades quality and uses configured thresholds',()=>{
  const t=sceneConfig.quality.thresholds;
  assert.equal(chooseQuality('high',60,t),'high');
  assert.equal(chooseQuality('high',40,t),'medium');
  assert.equal(chooseQuality('high',20,t),'low');
  assert.equal(chooseQuality('medium',60,t),'medium');
  assert.equal(chooseQuality('medium',20,t),'low');
  assert.equal(chooseQuality('low',60,t),'low');
  assert.ok(sceneConfig.quality.tiers.low.dpr<sceneConfig.quality.tiers.medium.dpr);
  assert.equal(sceneConfig.quality.tiers.low.shadows,false);
  assert.equal(sceneConfig.scroll.mobileVh,500);
});
