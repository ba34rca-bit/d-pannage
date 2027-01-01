import type { SymptomFlow } from './symptoms';

export const SYMPTOM_FLOWS_EN: SymptomFlow[] = [
  {
    id: 'no-cooling',
    title: 'AC runs but does not cool',
    shortDesc: 'Supply air is warm or room temperature while running',
    question: 'Is the outdoor unit (compressor and condenser fan) running right now?',
    options: [
      {
        label: 'Yes, both outdoor fan and compressor are running',
        next: {
          question: 'What is the condition of the copper service valves outside?',
          options: [
            {
              label: 'Small liquid pipe is frosted and large pipe is warm/dry',
              outcome: {
                title: 'Low refrigerant charge or partial capillary restriction',
                likelihood: 'Very high probability',
                summary:
                  'Frost on the liquid line with a warm suction pipe indicates low evaporating pressure caused by a leak or restriction.',
                actions: [
                  'Look for oil traces around flare joints and Schrader valves.',
                  'Connect manifold gauge and compare suction pressure (bar) with the P-T chart.',
                  'Pressure-test with dry nitrogen to locate and fix the leak before charging by weight.',
                ],
                relatedComponent: 'refrigerant_pipes',
                relatedCodeIds: ['dai-u0', 'lg-ch24', 'car-ec', 'mid-ec'],
              },
            },
            {
              label: 'Both pipes are at ambient temperature',
              outcome: {
                title: 'Compressor not pumping (capacitor, mechanical, or 4-way valve)',
                likelihood: 'High probability',
                summary:
                  'The outdoor fan may run while the compressor is off (bad capacitor, overload) or the 4-way valve is stuck.',
                actions: [
                  'Measure current draw with a clamp meter; below 1 A usually means compressor is not running.',
                  'Test compressor capacitor and terminal continuity (C, R, S).',
                  'Compare suction and discharge pressures; equalized pressure suggests stuck valve or bad valves.',
                ],
                relatedComponent: 'compressor',
                relatedCodeIds: ['dai-e5', 'pan-f11', 'gre-e5'],
              },
            },
            {
              label: 'Pipes are cold with heavy frost on the indoor coil',
              outcome: {
                title: 'Low airflow across the indoor evaporator',
                likelihood: 'High probability',
                summary:
                  'Restricted airflow drops heat transfer, causing the indoor coil to freeze and stop cooling the room.',
                actions: [
                  'Remove and wash air filters and inspect evaporator fins for dirt.',
                  'Check indoor blower wheel cleanliness and motor speed.',
                  'Ensure return and supply airflow paths are unobstructed.',
                ],
                relatedComponent: 'indoor_fan',
                relatedCodeIds: ['gre-e2', 'lg-ch10', 'car-e3'],
              },
            },
          ],
        },
      },
      {
        label: 'Outdoor fan runs but compressor does not start',
        outcome: {
          title: 'Failed capacitor, thermal overload, or Inverter PCB fault',
          likelihood: 'High probability',
          summary:
            'The compressor attempts to start and trips, or is not receiving drive output from the Inverter IPM module.',
          actions: [
            'On/Off units: discharge and test the capacitor; replace if capacitance dropped over 15%.',
            'Inverter units: check winding resistance balance (U, V, W) and insulation to ground.',
            'Verify mains voltage stability under load (205–245 V AC).',
          ],
          relatedComponent: 'outdoor_pcb',
          relatedCodeIds: ['lg-ch21', 'sam-e464', 'dai-l5', 'car-p0'],
        },
      },
      {
        label: 'Outdoor unit is completely off',
        outcome: {
          title: 'Power supply, communication cable, or room sensor fault',
          likelihood: 'High probability',
          summary:
            'The indoor board is not issuing a start command or the interconnecting signal/power link is broken.',
          actions: [
            'Verify Cool mode is selected with setpoint at least 4 °C below room temperature.',
            'Test the room temp sensor (commonly 10 kΩ at 25 °C); drift prevents cooling call.',
            'Check 220–240 V supply and pulsing DC signal on the communication wire (S).',
          ],
          relatedComponent: 'comm_cable',
          relatedCodeIds: ['lg-ch05', 'sam-e101', 'dai-u4', 'car-e1'],
        },
      },
    ],
  },
  {
    id: 'water-leak',
    title: 'Water leaking from indoor unit',
    shortDesc: 'Dripping or overflowing condensate inside the room',
    question: 'When does the water leak happen?',
    options: [
      {
        label: 'Continuously during normal cooling operation',
        outcome: {
          title: 'Clogged drain line or incorrect unit slope',
          likelihood: 'Very high probability',
          summary: 'Condensate cannot exit through the drain pipe and overflows from the pan.',
          actions: [
            'Flush the drain hose with water or gentle air pressure to clear blockages.',
            'Verify the indoor unit sits level or slopes slightly toward the drain exit.',
            'Test the float switch and condensate pump if installed.',
          ],
          relatedComponent: 'drain_system',
          relatedCodeIds: ['dai-a3', 'mid-ee', 'tos-04'],
        },
      },
      {
        label: 'Spraying fine water droplets from the air vent',
        outcome: {
          title: 'Heavy condensation on dirty evaporator or blower wheel',
          likelihood: 'High probability',
          summary: 'Dirt buildup forces condensation off the coil and onto the air outlet.',
          actions: [
            'Clean the evaporator coil fins and indoor blower wheel thoroughly.',
            'Verify room doors/windows are closed to reduce excess humidity.',
            'Inspect indoor coil sensor placement.',
          ],
          relatedComponent: 'evap_sensor',
          relatedCodeIds: ['gre-e2', 'lg-ch02'],
        },
      },
      {
        label: 'Heavy dripping right after turning the AC off',
        outcome: {
          title: 'Melting ice from a frozen evaporator coil',
          likelihood: 'High probability',
          summary: 'Ice formed during operation melts quickly once the compressor stops.',
          actions: [
            'Clean air filters and verify full blower fan speed.',
            'Check suction pressure (bar) for low refrigerant charge.',
            'Test evaporator anti-freeze sensor resistance.',
          ],
          relatedComponent: 'refrigerant_pipes',
          relatedCodeIds: ['gre-e2', 'dai-u0', 'sha-f0'],
        },
      },
    ],
  },
  {
    id: 'trips-breaker',
    title: 'AC trips the circuit breaker',
    shortDesc: 'Power trips immediately or shortly after startup',
    question: 'When does the breaker trip?',
    options: [
      {
        label: 'Immediately when powering on',
        outcome: {
          title: 'Direct short circuit on cable or power supply stage',
          likelihood: 'Very high probability',
          summary: 'A short circuit exists in the mains cable, terminal block, or PCB power input.',
          actions: [
            'Disconnect power and test continuity/short between L, N, and Earth.',
            'Inspect MOV varistor, rectifier bridge, and main fuse on the PCB.',
            'Check interconnecting cable for pinched or burnt insulation.',
          ],
          relatedComponent: 'outdoor_pcb',
          relatedCodeIds: ['dai-a1', 'car-e0', 'pan-f90'],
        },
      },
      {
        label: 'The moment the compressor attempts to start',
        outcome: {
          title: 'Ground fault, shorted winding, or failed IPM module',
          likelihood: 'High probability',
          summary: 'A grounded compressor winding or shorted Inverter IPM causes instant trip.',
          actions: [
            'Test compressor terminals to ground using a multimeter/megohmmeter.',
            'Measure winding resistance balance across U-V-W or C-R-S.',
            'Check IPM diodes on Inverter outdoor boards for short circuits.',
          ],
          relatedComponent: 'compressor',
          relatedCodeIds: ['lg-ch21', 'dai-l5', 'sam-e464'],
        },
      },
      {
        label: 'After 10–30 minutes of running',
        outcome: {
          title: 'Rising amp draw or weak breaker',
          likelihood: 'Moderate probability',
          summary: 'Dirty condenser coil or slow fan raises head pressure and compressor current.',
          actions: [
            'Clean the outdoor condenser coil and confirm fan speed.',
            'Measure running current (A) vs nameplate RLA.',
            'Check breaker rating and terminal tightness.',
          ],
          relatedComponent: 'cond_sensor',
          relatedCodeIds: ['gre-e1', 'gre-e5', 'lg-ch32'],
        },
      },
    ],
  },
  {
    id: 'short-cycling',
    title: 'Starts for a few minutes then shuts off',
    shortDesc: 'Frequent compressor stops without reaching comfort',
    question: 'Does the indoor unit stay powered on when the compressor stops?',
    options: [
      {
        label: 'Yes, indoor fan keeps running normally',
        outcome: {
          title: 'Drifted room sensor or cold air recirculation',
          likelihood: 'High probability',
          summary: 'The sensor reads room temperature as satisfied prematurely.',
          actions: [
            'Check sensor mounting inside the return air path.',
            'Test NTC sensor resistance against the Tools reference chart.',
            'Ensure supply louvers do not blow directly back toward the intake.',
          ],
          relatedComponent: 'room_sensor',
          relatedCodeIds: ['lg-ch01', 'sam-e121', 'car-e4', 'mid-e4'],
        },
      },
      {
        label: 'Outdoor unit shuts off hot with a click sound',
        outcome: {
          title: 'Thermal overload protector tripping (Klixon)',
          likelihood: 'Very high probability',
          summary: 'Excessive heat or overcurrent trips the compressor overload protection.',
          actions: [
            'Wash the condenser coil and confirm outdoor fan runs strongly.',
            'Check refrigerant pressure (bar) for overcharge or non-condensables.',
            'Verify supply voltage stays within 205–245 V AC under load.',
          ],
          relatedComponent: 'compressor',
          relatedCodeIds: ['gre-e1', 'gre-e5', 'dai-f3', 'lg-ch32'],
        },
      },
    ],
  },
  {
    id: 'no-power',
    title: 'Unit does not turn on at all',
    shortDesc: 'No display, no beep, and no LED indicator',
    question: 'Is there 220–240 V AC power reaching the indoor terminal block?',
    options: [
      {
        label: 'Yes, mains voltage is present',
        outcome: {
          title: 'Blown indoor fuse or SMPS power supply fault',
          likelihood: 'Very high probability',
          summary: 'Internal PCB power supply is not delivering DC voltage to the controller.',
          actions: [
            'Disconnect power and test the glass/ceramic fuse on the indoor PCB.',
            'Inspect transformer/SMPS capacitors and varistor for damage.',
            'Measure +5 V and +12 V DC rails on the control board.',
          ],
          relatedComponent: 'indoor_pcb',
          relatedCodeIds: ['dai-a1', 'car-e0', 'mid-e0'],
        },
      },
      {
        label: 'No voltage at the unit terminals',
        outcome: {
          title: 'Tripped breaker, wall isolator, or damaged feed cable',
          likelihood: 'Very high probability',
          summary: 'Power is interrupted upstream before entering the AC unit.',
          actions: [
            'Check the dedicated breaker in the distribution panel.',
            'Test voltage before and after the wall disconnect switch.',
            'Inspect supply cable terminations for loose or burnt wires.',
          ],
          relatedComponent: 'comm_cable',
          relatedCodeIds: ['lg-ch05', 'sam-e101'],
        },
      },
    ],
  },
];
