import React, { useState } from 'react';
import type { ChemBondingMysteryConfig } from '../../../types/curriculum';
import {
  MOLECULE_SHAPES,
  UNKNOWN_SUBSTANCES,
  type MoleculePolaritySpec,
  type UnknownSubstanceProfile,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemBondingMysteryConfig;
}

export const ChemBondingMysteryWidget: React.FC<Props> = ({ config }) => {
  const [molId, setMolId] = useState<MoleculePolaritySpec['id']>(
    config.initialPreset === 'co2' || config.initialPreset === 'ch4' || config.initialPreset === 'nh3'
      ? config.initialPreset
      : 'h2o'
  );
  const [sampleId, setSampleId] = useState<UnknownSubstanceProfile['id']>(
    config.mysterySampleId ?? 'sample-x'
  );
  const [testedSolidCond, setTestedSolidCond] = useState(false);
  const [testedSolubility, setTestedSolubility] = useState(false);
  const [testedAqCond, setTestedAqCond] = useState(false);
  const [testedMelt, setTestedMelt] = useState(false);
  const [guessBond, setGuessBond] = useState<string | null>(null);

  // Mode 1: Unknown Substance Property Detective Lab
  if (config.mode === 'unknown-substance-lab' || config.mode === 'bond-types') {
    const sample = UNKNOWN_SUBSTANCES[sampleId];
    const switchSample = (id: UnknownSubstanceProfile['id']) => {
      setSampleId(id);
      setTestedSolidCond(false);
      setTestedSolubility(false);
      setTestedAqCond(false);
      setTestedMelt(false);
      setGuessBond(null);
    };

    const isGuessRight = guessBond === sample.bondType;

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-bonding-mystery"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Unknown Substance Identification Lab · Evidence → Bonding
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(UNKNOWN_SUBSTANCES) as UnknownSubstanceProfile['id'][]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => switchSample(id)}
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                  sampleId === id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
                }`}
              >
                {UNKNOWN_SUBSTANCES[id].codeName.replace('Unknown ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Choose Lab Tests */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
          <button
            type="button"
            onClick={() => setTestedSolidCond(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Solid Conductivity
          </button>
          <button
            type="button"
            onClick={() => setTestedSolubility(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Stir in Water
          </button>
          <button
            type="button"
            onClick={() => {
              setTestedSolubility(true);
              setTestedAqCond(true);
            }}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Aqueous Conductivity
          </button>
          <button
            type="button"
            onClick={() => setTestedMelt(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2 py-1.5 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Melting Point
          </button>
        </div>

        {/* Evidence Table + Classification */}
        <div className="mt-2.5 grid gap-2 md:grid-cols-2 md:gap-3">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Collected Lab Evidence ({sample.codeName})
            </div>
            <div className="mt-1 space-y-0.5 text-[11px] text-zinc-700 sm:text-xs dark:text-zinc-300">
              <div>
                Appearance: <strong className="text-zinc-900 dark:text-zinc-100">{sample.appearance}</strong>
              </div>
              <div className="font-mono">
                Solid Cond: {testedSolidCond ? (sample.solidConducts ? 'HIGH (Bulb bright!)' : 'ZERO (Bulb off)') : '—'}
              </div>
              <div className="font-mono">
                Solubility: {testedSolubility ? sample.solubilityInWater : '—'}
              </div>
              <div className="font-mono">
                Aq Cond:{' '}
                {testedAqCond
                  ? sample.aqueousConducts === null
                    ? 'N/A (Insoluble)'
                    : sample.aqueousConducts
                    ? 'HIGH (Mobile ions!)'
                    : 'ZERO (Neutral molecules)'
                  : '—'}
              </div>
              <div className="font-mono">
                Melt Pt: {testedMelt ? `${sample.meltingPointC} °C` : '—'}
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Diagnose Bonding Class
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {[
                'Ionic Lattice',
                'Polar Covalent Molecular',
                'Metallic Lattice',
                'Nonpolar Covalent Molecular',
              ].map((bType) => (
                <button
                  key={bType}
                  type="button"
                  onClick={() => setGuessBond(bType)}
                  className={`rounded-md border px-2 py-1 text-left text-[11px] font-semibold leading-tight ${
                    guessBond === bType
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {bType}
                </button>
              ))}
            </div>

            {guessBond && (
              <div
                className={`mt-2 rounded-lg p-2 text-[11px] sm:text-xs ${
                  isGuessRight
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                }`}
              >
                <div className="font-bold">
                  {isGuessRight
                    ? `Confirmed: ${sample.trueIdentity} (${sample.formula})`
                    : 'Not quite—compare solid vs. aqueous conductivity and melting point!'}
                </div>
                {isGuessRight && <p className="mt-0.5 leading-snug">{sample.particleExplanation}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: VSEPR Shape, Polarity & Boiling Point
  const mol = MOLECULE_SHAPES[molId];
  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-bonding-mystery"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Molecular Geometry, Polarity &amp; Boiling Point
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MOLECULE_SHAPES) as MoleculePolaritySpec['id'][]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMolId(id)}
              className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                molId === id
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              {MOLECULE_SHAPES[id].formula}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
            Boiling Point &amp; IMF
          </div>
          <div className="mt-0.5 font-mono text-lg font-bold text-zinc-900 sm:text-xl dark:text-zinc-50">
            {mol.boilingPointC} °C
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-300">
            <strong>{mol.dominantImf}</strong>
          </div>
        </div>

        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
            Polarity Verdict
          </div>
          <div className="mt-1 font-mono text-[11px] text-zinc-700 sm:text-xs dark:text-zinc-300">
            Bonds: <strong>{mol.polarBonds ? 'Polar' : 'Nonpolar'}</strong>
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-zinc-700 sm:text-xs dark:text-zinc-300">
            Molecule:{' '}
            <strong className={mol.overallPolar ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
              {mol.overallPolar ? 'Net Polar' : 'Nonpolar'}
            </strong>
          </div>
        </div>

        <div className="col-span-2 min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 md:col-span-1 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              3D VSEPR Geometry
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {mol.shape} ({mol.bondAngleDeg}°)
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs dark:text-zinc-300">
            {mol.explanation}
          </p>
        </div>
      </div>
    </div>
  );
};
