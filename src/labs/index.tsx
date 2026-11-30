import React from 'react';
import type { LabId } from '../types';
import { FourStrokeEngineLab } from './FourStrokeEngineLab';
import { TurbochargerLab } from './TurbochargerLab';
import { EvPowertrainLab } from './EvPowertrainLab';
import { EngineArchitecturesLab } from './EngineArchitecturesLab';
import { ClutchFlywheelLab } from './ClutchFlywheelLab';
import { GearboxRatiosLab } from './GearboxRatiosLab';
import { DifferentialLab } from './DifferentialLab';
import { TransmissionTypesLab } from './TransmissionTypesLab';
import { AckermannSteeringLab } from './AckermannSteeringLab';
import { SuspensionDamperLab } from './SuspensionDamperLab';
import { BrakingAbsLab } from './BrakingAbsLab';
import { ChassisStructuresLab } from './ChassisStructuresLab';
import { DrivetrainLayoutLab } from './DrivetrainLayoutLab';
import { BodyCrashSafetyLab } from './BodyCrashSafetyLab';
import { CanBusEcuLab } from './CanBusEcuLab';

export const LAB_REGISTRY: Record<LabId, React.FC<{ compact?: boolean }>> = {
  'engine-four-stroke': FourStrokeEngineLab,
  turbocharger: TurbochargerLab,
  'ev-powertrain': EvPowertrainLab,
  'engine-architectures': EngineArchitecturesLab,
  'clutch-flywheel': ClutchFlywheelLab,
  'gearbox-ratios': GearboxRatiosLab,
  differential: DifferentialLab,
  'transmission-types': TransmissionTypesLab,
  'steering-ackermann': AckermannSteeringLab,
  'suspension-damper': SuspensionDamperLab,
  'braking-abs': BrakingAbsLab,
  'chassis-structures': ChassisStructuresLab,
  'drivetrain-layout': DrivetrainLayoutLab,
  'body-crash-safety': BodyCrashSafetyLab,
  'can-bus-ecu': CanBusEcuLab,
};

export const LabRenderer: React.FC<{ labId: LabId; compact?: boolean }> = ({
  labId,
  compact,
}) => {
  const Component = LAB_REGISTRY[labId];
  return <Component compact={compact} />;
};
