import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HUMBOLDT_PREDICTIONS,
  PASTEUR_PREDICTIONS,
  POTT_PREDICTIONS,
  SNOW_PREDICTIONS,
  evaluateHumboldtChimborazo,
  evaluateJohnSnowCholera,
  evaluatePasteurSwanNeck,
  evaluatePottSootCohort,
} from './historicalStemWave2Simulations';
import { BIOLOGY_COURSE_MODULES } from '../data/biologyCourse';
import { getLessonById } from '../data/lessons';

test('Louis Pasteur swan-neck flask engine isolates oxygen diffusion from dust-borne spores', () => {
  assert.equal(PASTEUR_PREDICTIONS.filter((c) => c.isSupported).length, 1);

  const uprightDay30 = evaluatePasteurSwanNeck('intact-swan-neck', 30);
  assert.equal(uprightDay30.admitsFreshAir, true);
  assert.equal(uprightDay30.admitsAirborneSpores, false);
  assert.equal(uprightDay30.initialSeedCellsPerMl, 0);
  assert.equal(uprightDay30.microbeDensityPerMl, 0);
  assert.equal(uprightDay30.brothStatus, 'crystal-sterile');
  assert.equal(uprightDay30.controlVerdict, 'decisive-biogenesis-control');

  const sealed = evaluatePasteurSwanNeck('sealed-no-air', 15);
  assert.equal(sealed.admitsFreshAir, false);
  assert.equal(sealed.microbeDensityPerMl, 0);
  assert.equal(sealed.controlVerdict, 'confounded-no-air');

  const tiltedDay3 = evaluatePasteurSwanNeck('tilted-swan-neck', 3);
  assert.equal(tiltedDay3.admitsFreshAir, true);
  assert.equal(tiltedDay3.admitsAirborneSpores, true);
  assert.ok(tiltedDay3.microbeDensityPerMl > 9.9e7);
  assert.equal(tiltedDay3.brothStatus, 'turbid-bloom');

  const brokenNeckDay3 = evaluatePasteurSwanNeck('straight-open-neck', 3);
  assert.ok(brokenNeckDay3.microbeDensityPerMl > 9.9e7);
  assert.equal(brokenNeckDay3.brothStatus, 'turbid-bloom');
});

test('Percivall Pott 1775 coal-soot cohort engine computes Relative Risk and Danish hygiene reduction', () => {
  assert.equal(POTT_PREDICTIONS.filter((c) => c.isSupported).length, 1);

  const zeroExposure = evaluatePottSootCohort(0, 'london-1775-unwashed');
  assert.equal(zeroExposure.relativeRisk, 1.0);
  assert.equal(zeroExposure.preventableFractionPct, 0);

  const london10Yr = evaluatePottSootCohort(10, 'london-1775-unwashed');
  assert.equal(london10Yr.controlIncidencePer1000, 0.5);
  assert.equal(london10Yr.exposedIncidencePer1000, 30.0);
  assert.equal(london10Yr.relativeRisk, 60.0);
  assert.ok(london10Yr.preventableFractionPct > 98);

  const danish10Yr = evaluatePottSootCohort(10, 'danish-daily-wash');
  assert.ok(danish10Yr.relativeRisk < 9.0);
  assert.ok(danish10Yr.somaticAdductScore < london10Yr.somaticAdductScore * 0.15);
});

test('Humboldt Mount Chimborazo engine computes 6.5 °C/km lapse rate, barometric pressure, and +308 m upslope warming shift', () => {
  assert.equal(HUMBOLDT_PREDICTIONS.filter((c) => c.isSupported).length, 1);

  const seaLevel = evaluateHumboldtChimborazo(0, '1802-expedition');
  assert.equal(seaLevel.airTempC, 27.0);
  assert.equal(seaLevel.pressureHpa, 1013);
  assert.equal(seaLevel.snowlineAltitudeM, 4790);
  assert.ok(seaLevel.biomeZoneName.includes('Tierra Caliente'));

  const highPoint1802 = evaluateHumboldtChimborazo(5917, '1802-expedition');
  assert.equal(highPoint1802.airTempC, -11.5);
  assert.ok(highPoint1802.pressureHpa >= 495 && highPoint1802.pressureHpa <= 505);
  assert.ok(highPoint1802.biomeZoneName.includes('Nival'));

  // At 4,900 m: Nival glacier in 1802, shifts to High Alpine rock lichens under +2 °C warming (+308 m snowline -> 5,098 m)
  const snow1802 = evaluateHumboldtChimborazo(4900, '1802-expedition');
  const snowWarm = evaluateHumboldtChimborazo(4900, 'modern-plus-2c');
  assert.equal(snowWarm.snowlineAltitudeM - snow1802.snowlineAltitudeM, 308);
  assert.ok(snow1802.biomeZoneName.includes('Nival'));
  assert.ok(snowWarm.biomeZoneName.includes('High Alpine'));
});

test('John Snow 1854 Broad Street & Grand Waterworks engine matches authentic Table IX attack rates and 8.4× RR', () => {
  assert.equal(SNOW_PREDICTIONS.filter((c) => c.isSupported).length, 1);

  const handleOn = evaluateJohnSnowCholera('soho-pump-map', false);
  assert.equal(handleOn.breweryDeaths, 0);
  assert.equal(handleOn.breweryWorkers, 70);
  assert.equal(handleOn.southwarkRatePer10k, 315.4);
  assert.equal(handleOn.lambethRatePer10k, 37.5);
  assert.equal(handleOn.waterworksRelativeRisk, 8.4);
  assert.equal(handleOn.projectedNewDailyCases, 84);

  const handleOff = evaluateJohnSnowCholera('grand-waterworks', true);
  assert.equal(handleOff.projectedNewDailyCases, 2);
});

test('Wave 2 lessons slot strictly sequentially after prerequisites and before Capstones, and BH3.3 honors Marie Tharp', () => {
  const u1Ids = BIOLOGY_COURSE_MODULES.find((m) => m.id === 'bio-u1')!.lessons.map((l) => l.id);
  assert.equal(u1Ids.indexOf('bio-c-1-1b'), u1Ids.indexOf('bio-c-1-1') + 1);

  const u4Ids = BIOLOGY_COURSE_MODULES.find((m) => m.id === 'bio-u4')!.lessons.map((l) => l.id);
  assert.equal(u4Ids.indexOf('bio-c-4-2b'), u4Ids.indexOf('bio-c-4-1') + 1);

  const u8Ids = BIOLOGY_COURSE_MODULES.find((m) => m.id === 'bio-u8')!.lessons.map((l) => l.id);
  assert.equal(u8Ids.indexOf('bio-c-8-3b'), u8Ids.indexOf('bio-c-8-3') + 1);
  assert.equal(u8Ids.indexOf('bio-c-8-6b'), u8Ids.indexOf('bio-c-8-6') + 1);
  // Course Capstone B8.6 (bio-c-8-5) MUST remain the final lesson of Unit 8
  assert.equal(u8Ids[u8Ids.length - 1], 'bio-c-8-5');

  const bh33 = getLessonById('bh-c-3-3');
  assert.ok(bh33, 'bh-c-3-3 must exist');
  const rawBh33 = JSON.stringify(bh33);
  assert.ok(rawBh33.includes('Marie Tharp'), 'bh-c-3-3 must highlight Marie Tharp sonar rift');
  assert.ok(rawBh33.includes('tharp-heezen-rift-valley'), 'bh-c-3-3 must include tharp-heezen-rift-valley evidence record');
});
