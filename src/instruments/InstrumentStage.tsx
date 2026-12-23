import React from 'react';
import { useConsilience } from '../store/ConsilienceContext';
import { OscillationInstrument } from './OscillationInstrument';
import { PowerLawInstrument } from './PowerLawInstrument';
import { MagnitudeInstrument } from './MagnitudeInstrument';
import { ProportionalityInstrument } from './ProportionalityInstrument';
import { TransformationInstrument } from './TransformationInstrument';
import { GrowthInstrument } from './GrowthInstrument';
import { SymmetryInstrument } from './SymmetryInstrument';
import { InteractionInstrument } from './InteractionInstrument';
import { ContinuousChangeInstrument } from './ContinuousChangeInstrument';
import { StructureInstrument } from './StructureInstrument';
import { UncertaintyInstrument } from './UncertaintyInstrument';
import { SpaceInstrument } from './SpaceInstrument';
import { DiscretenessInstrument } from './DiscretenessInstrument';

export const InstrumentStage: React.FC = () => {
  const { activeTerritory } = useConsilience();

  const renderInstrument = () => {
    switch (activeTerritory) {
      case 'oscillation':
        return <OscillationInstrument />;
      case 'power-law':
        return <PowerLawInstrument />;
      case 'magnitude':
        return <MagnitudeInstrument />;
      case 'proportionality':
        return <ProportionalityInstrument />;
      case 'transformation':
        return <TransformationInstrument />;
      case 'growth':
        return <GrowthInstrument />;
      case 'symmetry':
        return <SymmetryInstrument />;
      case 'interaction':
        return <InteractionInstrument />;
      case 'continuous-change':
        return <ContinuousChangeInstrument />;
      case 'structure':
        return <StructureInstrument />;
      case 'uncertainty':
        return <UncertaintyInstrument />;
      case 'space':
        return <SpaceInstrument />;
      case 'discreteness':
        return <DiscretenessInstrument />;
    }
  };

  return <main className="workspace">{renderInstrument()}</main>;
};
