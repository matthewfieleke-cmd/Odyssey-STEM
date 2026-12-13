import React from 'react';
import type { WidgetConfig } from '../../types/curriculum';
import { CoordinateGraphWidget } from './CoordinateGraphWidget';
import { AlgorithmTraceWidget } from './AlgorithmTraceWidget';
import { LogicGateWidget } from './LogicGateWidget';
import { CircuitSandboxWidget } from './CircuitSandboxWidget';
import { PhysicsSimWidget } from './PhysicsSimWidget';
import { ChemistryLabWidget } from './ChemistryLabWidget';
import { BioSystemWidget } from './BioSystemWidget';
import { CosmicTimelineWidget } from './CosmicTimelineWidget';
import { PaperFoldWidget } from './explorer/PaperFoldWidget';
import { CaesarCipherWidget } from './explorer/CaesarCipherWidget';
import { VaultLockWidget } from './explorer/VaultLockWidget';
import { LedResistorWidget } from './explorer/LedResistorWidget';
import { MarsLanderWidget } from './explorer/MarsLanderWidget';
import { IceLatticeWidget } from './explorer/IceLatticeWidget';
import { CreatureEvoWidget } from './explorer/CreatureEvoWidget';
import { CosmicCalendarWidget } from './explorer/CosmicCalendarWidget';
import { MathNumberLineWidget } from './math/MathNumberLineWidget';
import { MathFractionStripWidget } from './math/MathFractionStripWidget';
import { MathPlaceValueWidget } from './math/MathPlaceValueWidget';
import { MathRatioTapeWidget } from './math/MathRatioTapeWidget';
import { MathBalanceScaleWidget } from './math/MathBalanceScaleWidget';
import { MathLinearLabWidget } from './math/MathLinearLabWidget';
import { MathGeometryLabWidget } from './math/MathGeometryLabWidget';
import { MathDataLabWidget } from './math/MathDataLabWidget';
import { MathSpinnerLabWidget } from './math/MathSpinnerLabWidget';
import { MathFunctionExplorerWidget } from './math/MathFunctionExplorerWidget';
import { MathTrigUnitCircleWidget } from './math/MathTrigUnitCircleWidget';
import { MathCalculusLabWidget } from './math/MathCalculusLabWidget';
import { MathMatrixVectorLabWidget } from './math/MathMatrixVectorLabWidget';
import { MathZenoNewtonLabWidget } from './math/MathZenoNewtonLabWidget';
import { MathLeibnizFtcLabWidget } from './math/MathLeibnizFtcLabWidget';
import { MathEratosthenesLabWidget } from './math/MathEratosthenesLabWidget';
import { CsRobotGridWidget } from './cs/CsRobotGridWidget';
import { CsCodeStepperWidget } from './cs/CsCodeStepperWidget';
import { CsBinaryLogicWidget } from './cs/CsBinaryLogicWidget';
import { CsDataStructureWidget } from './cs/CsDataStructureWidget';
import { CsGraphTreeWidget } from './cs/CsGraphTreeWidget';
import { CsBigHistorySearchWidget } from './cs/CsBigHistorySearchWidget';
import { CsAlgorithmLabWidget } from './cs/CsAlgorithmLabWidget';
import { CsRequestTraceWidget } from './cs/CsRequestTraceWidget';
import { CsFieldStationWidget } from './cs/CsFieldStationWidget';
import { CeSignalBenchWidget } from './ce/CeSignalBenchWidget';
import { CeBitsGateLabWidget } from './ce/CeBitsGateLabWidget';
import { CeComputeProbeWidget } from './ce/CeComputeProbeWidget';
import { CeAdderOverflowWidget } from './ce/CeAdderOverflowWidget';
import { CeMemoryClockWidget } from './ce/CeMemoryClockWidget';
import { CeCpuStepperWidget } from './ce/CeCpuStepperWidget';
import { CeFieldStationHwWidget } from './ce/CeFieldStationHwWidget';
import { CeArchitectureLabWidget } from './ce/CeArchitectureLabWidget';
import { PhysicsMotionGraphWidget } from './physics/PhysicsMotionGraphWidget';
import { PhysicsCartReversalWidget } from './physics/PhysicsCartReversalWidget';
import { PhysicsForceLabWidget } from './physics/PhysicsForceLabWidget';
import { PhysicsEnergyMomentumWidget } from './physics/PhysicsEnergyMomentumWidget';
import { PhysicsThermalFluidWidget } from './physics/PhysicsThermalFluidWidget';
import { PhysicsWaveOpticsWidget } from './physics/PhysicsWaveOpticsWidget';
import { PhysicsEmAtomsWidget } from './physics/PhysicsEmAtomsWidget';
import { PhysicsBuoyancyCapstoneWidget } from './physics/PhysicsBuoyancyCapstoneWidget';
import { PhysicsGalileoLabWidget } from './physics/PhysicsGalileoLabWidget';
import { PhysicsKeplerLabWidget } from './physics/PhysicsKeplerLabWidget';
import { PhysicsHistoricalLabWidget } from './physics/PhysicsHistoricalLabWidget';
import { ChemMatterSeparationWidget } from './chemistry/ChemMatterSeparationWidget';
import { ChemAtomPeriodicWidget } from './chemistry/ChemAtomPeriodicWidget';
import { ChemBondingMysteryWidget } from './chemistry/ChemBondingMysteryWidget';
import { ChemStoichBalanceWidget } from './chemistry/ChemStoichBalanceWidget';
import { ChemGasSolutionWidget } from './chemistry/ChemGasSolutionWidget';
import { ChemKineticsPhRedoxWidget } from './chemistry/ChemKineticsPhRedoxWidget';
import { ChemCrystalEquilibriumWidget } from './chemistry/ChemCrystalEquilibriumWidget';
import { ChemLakeCalibrationWidget } from './chemistry/ChemLakeCalibrationWidget';
import { EeMeterProbeWidget } from './ee/EeMeterProbeWidget';
import { EeDcCircuitWidget } from './ee/EeDcCircuitWidget';
import { EeDividerLoadWidget } from './ee/EeDividerLoadWidget';
import { EeRcRlTransientWidget } from './ee/EeRcRlTransientWidget';
import { EeAcFilterWidget } from './ee/EeAcFilterWidget';
import { EeDevicesEnergyWidget } from './ee/EeDevicesEnergyWidget';
import { EeMeasurementAdcWidget } from './ee/EeMeasurementAdcWidget';
import { EeLakeReadoutCapstoneWidget } from './ee/EeLakeReadoutCapstoneWidget';
import { BhStoneStepLabWidget } from './bighistory/BhStoneStepLabWidget';
import { BhZoomTimelineWidget } from './bighistory/BhZoomTimelineWidget';
import { BhEvidenceLabWidget } from './bighistory/BhEvidenceLabWidget';
import { BhNoticeSpecimenWidget } from './bighistory/BhNoticeSpecimenWidget';
import { BhObjectCapstoneWidget } from './bighistory/BhObjectCapstoneWidget';
import { BioWoodenSpoonLabWidget } from './biology/BioWoodenSpoonLabWidget';
import { BioSpecimenLabWidget } from './biology/BioSpecimenLabWidget';
import { BioTrialExperimentWidget } from './biology/BioTrialExperimentWidget';
import { BioEvolutionLabWidget } from './biology/BioEvolutionLabWidget';
import { BioFieldNotebookCapstoneWidget } from './biology/BioFieldNotebookCapstoneWidget';
import { BioHistoricalLabWidget } from './biology/BioHistoricalLabWidget';

interface WidgetRendererProps {
  config: WidgetConfig;
  accentColor: string;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({ config, accentColor }) => {
  switch (config.type) {
    case 'coordinate-graph':
      return <CoordinateGraphWidget config={config} accentColor={accentColor} />;
    case 'algorithm-trace':
      return <AlgorithmTraceWidget config={config} accentColor={accentColor} />;
    case 'logic-gate':
      return <LogicGateWidget config={config} accentColor={accentColor} />;
    case 'circuit-sandbox':
      return <CircuitSandboxWidget config={config} accentColor={accentColor} />;
    case 'physics-sim':
      return <PhysicsSimWidget config={config} accentColor={accentColor} />;
    case 'chemistry-lab':
      return <ChemistryLabWidget config={config} accentColor={accentColor} />;
    case 'bio-system':
      return <BioSystemWidget config={config} accentColor={accentColor} />;
    case 'cosmic-timeline':
      return <CosmicTimelineWidget config={config} accentColor={accentColor} />;
    case 'paper-fold':
      return <PaperFoldWidget config={config} accentColor={accentColor} />;
    case 'caesar-cipher':
      return <CaesarCipherWidget config={config} accentColor={accentColor} />;
    case 'vault-lock':
      return <VaultLockWidget config={config} accentColor={accentColor} />;
    case 'led-resistor':
      return <LedResistorWidget config={config} accentColor={accentColor} />;
    case 'mars-lander':
      return <MarsLanderWidget config={config} accentColor={accentColor} />;
    case 'ice-lattice':
      return <IceLatticeWidget config={config} accentColor={accentColor} />;
    case 'creature-evo':
      return <CreatureEvoWidget config={config} accentColor={accentColor} />;
    case 'cosmic-calendar':
      return <CosmicCalendarWidget config={config} accentColor={accentColor} />;
    case 'math-number-line':
      return <MathNumberLineWidget config={config} accentColor={accentColor} />;
    case 'math-fraction-strip':
      return <MathFractionStripWidget config={config} accentColor={accentColor} />;
    case 'math-place-value':
      return <MathPlaceValueWidget config={config} accentColor={accentColor} />;
    case 'math-ratio-tape':
      return <MathRatioTapeWidget config={config} accentColor={accentColor} />;
    case 'math-balance-scale':
      return <MathBalanceScaleWidget config={config} accentColor={accentColor} />;
    case 'math-linear-lab':
      return <MathLinearLabWidget config={config} accentColor={accentColor} />;
    case 'math-geometry-lab':
      return <MathGeometryLabWidget config={config} accentColor={accentColor} />;
    case 'math-data-lab':
      return <MathDataLabWidget config={config} accentColor={accentColor} />;
    case 'math-spinner-lab':
      return <MathSpinnerLabWidget config={config} accentColor={accentColor} />;
    case 'math-function-explorer':
      return <MathFunctionExplorerWidget config={config} accentColor={accentColor} />;
    case 'math-trig-unit-circle':
      return <MathTrigUnitCircleWidget config={config} accentColor={accentColor} />;
    case 'math-calculus-lab':
      return <MathCalculusLabWidget config={config} accentColor={accentColor} />;
    case 'math-matrix-vector-lab':
      return <MathMatrixVectorLabWidget config={config} accentColor={accentColor} />;
    case 'math-zeno-newton-lab':
      return <MathZenoNewtonLabWidget config={config} />;
    case 'math-leibniz-ftc-lab':
      return <MathLeibnizFtcLabWidget config={config} />;
    case 'math-eratosthenes-lab':
      return <MathEratosthenesLabWidget config={config} />;
    case 'cs-robot-grid':
      return <CsRobotGridWidget config={config} accentColor={accentColor} />;
    case 'cs-code-stepper':
      return <CsCodeStepperWidget config={config} accentColor={accentColor} />;
    case 'cs-binary-logic':
      return <CsBinaryLogicWidget config={config} accentColor={accentColor} />;
    case 'cs-data-structure':
      return <CsDataStructureWidget config={config} accentColor={accentColor} />;
    case 'cs-graph-tree':
      return <CsGraphTreeWidget config={config} accentColor={accentColor} />;
    case 'cs-bighistory-search':
      return <CsBigHistorySearchWidget config={config} accentColor={accentColor} />;
    case 'cs-algorithm-lab':
      return <CsAlgorithmLabWidget config={config} accentColor={accentColor} />;
    case 'cs-request-trace':
      return <CsRequestTraceWidget config={config} accentColor={accentColor} />;
    case 'cs-field-station':
      return <CsFieldStationWidget config={config} accentColor={accentColor} />;
    case 'ce-signal-bench':
      return <CeSignalBenchWidget config={config} />;
    case 'ce-bits-gate-lab':
      return <CeBitsGateLabWidget config={config} />;
    case 'ce-compute-probe':
      return <CeComputeProbeWidget config={config} />;
    case 'ce-adder-overflow':
      return <CeAdderOverflowWidget config={config} />;
    case 'ce-memory-clock':
      return <CeMemoryClockWidget config={config} />;
    case 'ce-cpu-stepper':
      return <CeCpuStepperWidget config={config} />;
    case 'ce-field-station-hw':
      return <CeFieldStationHwWidget config={config} />;
    case 'ce-architecture-lab':
      return <CeArchitectureLabWidget config={config} accentColor={accentColor} />;
    case 'physics-motion-graph':
      return <PhysicsMotionGraphWidget config={config} />;
    case 'physics-cart-reversal':
      return <PhysicsCartReversalWidget config={config} />;
    case 'physics-force-lab':
      return <PhysicsForceLabWidget config={config} />;
    case 'physics-energy-momentum':
      return <PhysicsEnergyMomentumWidget config={config} />;
    case 'physics-thermal-fluid':
      return <PhysicsThermalFluidWidget config={config} />;
    case 'physics-wave-optics':
      return <PhysicsWaveOpticsWidget config={config} />;
    case 'physics-em-atoms':
      return <PhysicsEmAtomsWidget config={config} />;
    case 'physics-buoyancy-capstone':
      return <PhysicsBuoyancyCapstoneWidget config={config} />;
    case 'physics-galileo-lab':
      return <PhysicsGalileoLabWidget config={config} />;
    case 'physics-kepler-lab':
      return <PhysicsKeplerLabWidget config={config} />;
    case 'physics-historical-lab':
      return <PhysicsHistoricalLabWidget config={config} />;
    case 'chem-matter-separation':
      return <ChemMatterSeparationWidget config={config} />;
    case 'chem-atom-periodic':
      return <ChemAtomPeriodicWidget config={config} />;
    case 'chem-bonding-mystery':
      return <ChemBondingMysteryWidget config={config} />;
    case 'chem-stoich-balance':
      return <ChemStoichBalanceWidget config={config} />;
    case 'chem-gas-solution':
      return <ChemGasSolutionWidget config={config} />;
    case 'chem-kinetics-ph-redox':
      return <ChemKineticsPhRedoxWidget config={config} />;
    case 'chem-crystal-equilibrium':
      return <ChemCrystalEquilibriumWidget config={config} />;
    case 'chem-lake-calibration':
      return <ChemLakeCalibrationWidget config={config} />;
    case 'ee-meter-probe':
      return <EeMeterProbeWidget config={config} />;
    case 'ee-dc-circuit':
      return <EeDcCircuitWidget config={config} />;
    case 'ee-divider-load':
      return <EeDividerLoadWidget config={config} />;
    case 'ee-rc-rl-transient':
      return <EeRcRlTransientWidget config={config} />;
    case 'ee-ac-filter':
      return <EeAcFilterWidget config={config} />;
    case 'ee-devices-energy':
      return <EeDevicesEnergyWidget config={config} />;
    case 'ee-measurement-adc':
      return <EeMeasurementAdcWidget config={config} />;
    case 'ee-lake-readout-capstone':
      return <EeLakeReadoutCapstoneWidget config={config} />;
    case 'bh-stone-step-lab':
      return <BhStoneStepLabWidget config={config} />;
    case 'bh-zoom-timeline':
      return <BhZoomTimelineWidget config={config} />;
    case 'bh-evidence-lab':
      return <BhEvidenceLabWidget config={config} />;
    case 'bh-notice-specimen':
      return <BhNoticeSpecimenWidget config={config} />;
    case 'bh-object-capstone':
      return <BhObjectCapstoneWidget config={config} />;
    case 'bio-wooden-spoon-lab':
      return <BioWoodenSpoonLabWidget config={config} />;
    case 'bio-specimen-lab':
      return <BioSpecimenLabWidget config={config} />;
    case 'bio-trial-experiment':
      return <BioTrialExperimentWidget config={config} />;
    case 'bio-evolution-lab':
      return <BioEvolutionLabWidget config={config} />;
    case 'bio-field-notebook-capstone':
      return <BioFieldNotebookCapstoneWidget config={config} />;
    case 'bio-historical-lab':
      return <BioHistoricalLabWidget config={config} />;
  }
};
