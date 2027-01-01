import type { AppLanguage } from '../contexts/LanguageContext';
import type { ErrorCode, MeasurementCheck } from '../types';
import {
  CONDOR_ALPHA_EN,
  CONDOR_ALPHA_FR,
  MIDEA_INVERTER_EN,
  MIDEA_INVERTER_FR,
} from './condorAlphaCodes';
import {
  GREE_INVERTER_EN,
  GREE_INVERTER_FR,
  NARDI_INVERTER_EN,
  NARDI_INVERTER_FR,
} from './greeInverterCodes';
import { MIDEA_ARMOIRE_EN, MIDEA_ARMOIRE_FR } from './mideaArmoireCodes';
import {
  GEANT_ARTICO_EN,
  GEANT_ARTICO_FR,
  IRIS_AZAO_EN,
  IRIS_AZAO_FR,
  TRIBOSS_INVERTER1_EN,
  TRIBOSS_INVERTER1_FR,
} from './geantArticoCodes';
import {
  GEANT_FROSTINE_EN,
  GEANT_FROSTINE_FR,
  TCL_INVERTER_EN,
  TCL_INVERTER_FR,
} from './geantFrostineCodes';
import {
  CONDOR_ALPHA_CLASSIC_EN,
  CONDOR_ALPHA_CLASSIC_FR,
  MIDEA_INV_CLASSIC_EN,
  MIDEA_INV_CLASSIC_FR,
} from './mideaCondorReferenceData';
import { DAIKIN_EN, DAIKIN_FR } from './daikinSmts3Data';
import { MAXWELL_INVERTER_EN, MAXWELL_INVERTER_FR } from './maxwellInverterCodes';
import { TRIBOSS_INVERTER2_EN, TRIBOSS_INVERTER2_FR } from './tribossInverter2Codes';
import {
  IRIS_ARMOIRE_ONOFF_EN,
  IRIS_ARMOIRE_ONOFF_FR,
} from './irisArmoireOnOffCodes';
import { KIOWA_INVERTER_EN, KIOWA_INVERTER_FR } from './kiowaCodes';

interface ErrorCodeOverride {
  title: string;
  summary: string;
  causes?: string[];
  checkSteps?: string[];
  safetyNote?: string;
  commonPart?: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export const ERROR_CODES_FR: Record<string, ErrorCodeOverride> = {
  'lg-ch01': { title: 'Défaut sonde d’ambiance intérieure (Indoor Air Sensor)', summary: 'Coupure, court-circuit ou dérive hors plage de la thermistance mesurant l’air repris.' },
  'lg-ch02': { title: 'Défaut sonde batterie évaporateur (Pipe In Sensor)', summary: 'La carte ne lit pas correctement la température de l’échangeur intérieur ; risque de givrage.' },
  'lg-ch05': { title: 'Erreur de communication intérieure / extérieure', summary: 'Absence ou corruption du signal série entre la carte intérieure et la carte extérieure.' },
  'lg-ch10': { title: 'Arrêt ou défaut vitesse ventilateur intérieur (BLDC)', summary: 'Vitesse insuffisante, blocage mécanique ou perte du signal de retour (FG/Hall).' },
  'lg-ch21': { title: 'Surintensité compresseur / défaut module IPM (DC Peak)', summary: 'Pic de courant continu ou court-circuit détecté sur le module de puissance Inverter.' },
  'lg-ch32': { title: 'Température refoulement compresseur élevée', summary: 'La sonde de refoulement dépasse le seuil limite (manque de gaz, condenseur sale ou surchauffe).' },
  'lg-ch38': { title: 'Manque de réfrigérant ou suspicion de fuite', summary: 'Écart insuffisant entre la température de batterie et l’ambiance pendant le refroidissement.' },
  'lg-ch67': { title: 'Blocage ou arrêt ventilateur extérieur', summary: 'Rotation anormale ou défaut de retour tachymétrique du moteur ventilateur condenseur.' },

  'sam-e101': { title: 'Échec de communication int./ext. (No Response)', summary: 'L’unité intérieure ne reçoit aucune réponse de la carte extérieure après la temporisation.' },
  'sam-e121': { title: 'Défaut sonde température ambiance (Indoor Temp)', summary: 'Circuit ouvert ou court-circuit détecté sur la sonde d’air intérieur.' },
  'sam-e122': { title: 'Défaut sonde évaporateur entrée (Eva-In Sensor)', summary: 'Lecture anormale ou sonde débranchée sur la batterie intérieure.' },
  'sam-e154': { title: 'Défaut rotation ventilateur intérieur', summary: 'Vitesse moteur hors plage ou capteur de vitesse (Hall) défaillant.' },
  'sam-e422': { title: 'Obstruction circuit frigorifique ou vanne fermée', summary: 'Le système détecte un flux frigorifique bloqué (vanne de service fermée, bouchon ou coude).' },
  'sam-e464': { title: 'Surintensité compresseur (IPM Over Current)', summary: 'Protection déclenchée par surcourant instantané sur l’étage de sortie IPM.' },
  'sam-e554': { title: 'Détection de fuite de réfrigérant (Gas Leak)', summary: 'Baisse prolongée de charge frigorifique détectée par les sondes de batterie.' },

  'dai-a1': { title: 'Défaut carte électronique intérieure (PCB / EEPROM)', summary: 'Anomalie mémoire ou défaut interne détecté sur la carte de commande intérieure.' },
  'dai-a3': { title: 'Défaut niveau condensats / pompe de relevage', summary: 'Contact flotteur ouvert ou bac plein empêchant la marche sécurisée.' },
  'dai-a6': { title: 'Surcharge ou blocage moteur ventilateur intérieur', summary: 'Courant excessif ou blocage mécanique sur le moteur soufflant.' },
  'dai-e5': { title: 'Protection surcharge compresseur Inverter (OL / Lock)', summary: 'Surchauffe thermique ou blocage rotor du compresseur Inverter.' },
  'dai-f3': { title: 'Température refoulement compresseur élevée', summary: 'La ligne de refoulement dépasse la température maximale admissible.' },
  'dai-u0': { title: 'Manque de réfrigérant ou basse pression', summary: 'Chute de pression d’aspiration ou niveau de gaz insuffisant dans le circuit.' },
  'dai-u4': { title: 'Coupure de signal entre unités int. et ext.', summary: 'Défaut de transmission série sur la paire de communication entre cartes.' },
  'dai-l5': { title: 'Surintensité instantanée sortie Inverter', summary: 'Court-circuit ou surcharge brusque sur le module de puissance Inverter.' },

  'car-e0': { title: 'Erreur paramètres mémoire (EEPROM) carte intérieure', summary: 'Données internes corrompues ou incompatibles dans la mémoire EEPROM.' },
  'car-e1': { title: 'Échec de communication int./ext.', summary: 'Absence de signal valide entre l’unité intérieure et l’unité extérieure.' },
  'car-e3': { title: 'Arrêt ou vitesse anormale ventilateur intérieur', summary: 'Le retour tachymétrique du moteur intérieur est absent ou trop bas.' },
  'car-e4': { title: 'Défaut sonde température ambiance (T1)', summary: 'Coupure, court-circuit ou connecteur desserré sur la sonde T1.' },
  'car-e5': { title: 'Défaut sonde batterie évaporateur (T2)', summary: 'Lecture invalide de la sonde T2 fixée sur le serpentin intérieur.' },
  'car-ec': { title: 'Manque de gaz ou fuite de réfrigérant', summary: 'Détection de faible rendement frigorifique indiquant une fuite ou sous-charge.' },
  'car-p0': { title: 'Protection module de puissance (IPM)', summary: 'Surchauffe, surtension ou surcourant sur le module IPM Inverter.' },

  'mid-e0': { title: 'Erreur paramètres EEPROM', summary: 'Défaut de lecture/écriture des paramètres de la carte électronique intérieure.' },
  'mid-e1': { title: 'Erreur de communication int./ext.', summary: 'Perte de liaison série entre la carte intérieure et la carte extérieure.' },
  'mid-e3': { title: 'Vitesse ventilateur intérieur hors plage', summary: 'Rotation anormale ou absence d’impulsions de retour du moteur intérieur.' },
  'mid-e4': { title: 'Court-circuit ou coupure sonde ambiance (T1)', summary: 'La thermistance T1 retourne une valeur hors limites.' },
  'mid-e5': { title: 'Défaut sonde batterie évaporateur (T2)', summary: 'Signal absent ou anormal en provenance de la sonde T2.' },
  'mid-ec': { title: 'Détection manque de réfrigérant / fuite', summary: 'Baisse d’efficacité de l’échange thermique détectée en mode refroidissement.' },
  'mid-p4': { title: 'Erreur commande compresseur Inverter', summary: 'Défaut d’entraînement électrique du compresseur à vitesse variable.' },
  'mid-ee': { title: 'Alarme niveau d’eau bac à condensats', summary: 'Débordement détecté par le contact flotteur d’évacuation.' },

  'gre-e1': { title: 'Protection haute pression (HP)', summary: 'Pression de refoulement excessive (condenseur encrassé, ventilateur lent ou surcharge).' },
  'gre-e2': { title: 'Protection antigel évaporateur', summary: 'Température batterie trop basse risquant le givrage (filtre sale ou manque de gaz).' },
  'gre-e3': { title: 'Protection basse pression / manque de gaz', summary: 'Chute de pression côté aspiration sous le seuil de sécurité.' },
  'gre-e5': { title: 'Protection surintensité / basse tension', summary: 'Courant compresseur trop élevé ou tension d’alimentation instable.' },
  'gre-e6': { title: 'Erreur de communication int./ext.', summary: 'Rupture ou parasite sur le fil de signal entre les deux unités.' },
  'gre-f1': { title: 'Défaut sonde d’ambiance intérieure', summary: 'Thermistance d’air repris ouverte, en court-circuit ou déconnectée.' },
  'gre-h6': { title: 'Absence signal vitesse ventilateur intérieur', summary: 'Aucun signal FG reçu du moteur de ventilation intérieur.' },

  'mit-e6': { title: 'Erreur communication int./ext. (Serial Signal)', summary: 'Perte d’échange de données série sur le câble d’interconnexion.' },
  'mit-p8': { title: 'Température tuyauterie anormale', summary: 'Écart thermique anormal sur les sondes de ligne frigorifique.' },
  'mit-u2': { title: 'Température refoulement compresseur élevée', summary: 'Surchauffe élevée mesurée en sortie compresseur.' },
  'mit-u4': { title: 'Coupure ou court-circuit sonde int./ext.', summary: 'Anomalie sur l’une des thermistances de mesure du système.' },
  'mit-f5': { title: 'Défaut capteur ou pressostat haute pression', summary: 'Signal hors plage sur le dispositif de sécurité haute pression.' },

  'tos-e04': { title: 'Coupure communication série int./ext.', summary: 'Interruption du signal série entre les deux cartes électroniques.' },
  'tos-f04': { title: 'Défaut sonde température refoulement (TD)', summary: 'Coupure, court-circuit ou dérive de la sonde TD sur le compresseur.' },
  'tos-l07': { title: 'Erreur d’adressage groupe unités intérieures', summary: 'Conflit ou absence de configuration d’adresse sur la ligne de commande.' },
  'tos-01': { title: 'Défaut sonde air ambiance (TA)', summary: 'Lecture anormale de la thermistance d’air intérieur TA.' },
  'tos-04': { title: 'Défaut évacuation condensats / pompe', summary: 'Anomalie sur le flotteur ou la pompe de relevage de l’unité intérieure.' },

  'pan-h11': { title: 'Erreur communication int./ext.', summary: 'Impossible d’établir le dialogue entre les cartes intérieure et extérieure.' },
  'pan-h14': { title: 'Défaut sonde température air ambiance', summary: 'Thermistance d’ambiance intérieure coupée ou en court-circuit.' },
  'pan-f11': { title: 'Défaut inversion vanne 4 voies', summary: 'La vanne ne bascule pas correctement entre refroidissement et chauffage.' },
  'pan-f90': { title: 'Défaut circuit PFC (Correction facteur puissance)', summary: 'Protection déclenchée sur l’étage redresseur / PFC de la carte extérieure.' },
  'pan-f91': { title: 'Anomalie circuit frigorifique / manque de gaz', summary: 'Performances de refroidissement anormales indiquant un défaut de charge.' },

  'sha-e1': { title: 'Défaut sonde température ambiance', summary: 'Valeur de thermistance d’air intérieur hors tolérance.' },
  'sha-e2': { title: 'Défaut sonde batterie évaporateur', summary: 'Sonde serpentin intérieur ouverte ou en court-circuit.' },
  'sha-e6': { title: 'Coupure communication int./ext.', summary: 'Perte de liaison électrique ou signal entre les unités.' },
  'sha-h6': { title: 'Arrêt ventilateur intérieur ou perte signal', summary: 'Vitesse insuffisante ou capteur tachymétrique moteur hors service.' },
  'sha-f0': { title: 'Manque de gaz ou faible échange thermique', summary: 'Détection de baisse de réfrigérant ou défaut de circulation d’air.' },
  'sha-p4': { title: 'Protection module commande Inverter (IPM)', summary: 'Défaut électrique détecté sur l’étage de puissance compresseur.' },

  'fre-e0': { title: 'Erreur mémoire carte intérieure (EEPROM)', summary: 'Défaut interne des paramètres enregistrés sur la carte.' },
  'fre-e1': { title: 'Coupure communication int./ext.', summary: 'Aucune réponse reçue de l’unité extérieure.' },
  'fre-e3': { title: 'Défaut vitesse ventilateur intérieur', summary: 'Moteur soufflant bloqué ou sans signal de retour.' },
  'fre-e4': { title: 'Défaut sonde température ambiance', summary: 'Circuit ouvert ou court-circuit sur la sonde d’air intérieur.' },
  'fre-e5': { title: 'Défaut sonde batterie évaporateur', summary: 'Anomalie sur la sonde de température du serpentin.' },
  'fre-ec': { title: 'Manque de réfrigérant ou fuite', summary: 'Baisse de charge frigorifique détectée par la régulation.' },

  'uni-e1': { title: 'Défaut sonde température ambiance', summary: 'Coupure ou dérive de la thermistance mesurant l’air de la pièce.' },
  'uni-e2': { title: 'Défaut sonde batterie évaporateur', summary: 'Signal hors plage sur la sonde fixée au serpentin intérieur.' },
  'uni-e3': { title: 'Protection manque de gaz / givrage évaporateur', summary: 'Risque de gel sur la batterie intérieure ou sous-charge de gaz.' },
  'uni-e4': { title: 'Défaut ventilateur unité intérieure', summary: 'Rotation irrégulière ou arrêt complet de la turbine.' },
  'uni-e5': { title: 'Erreur de communication int./ext.', summary: 'Défaut de liaison entre la carte intérieure et l’unité extérieure.' },
  'uni-p0': { title: 'Protection module puissance compresseur (IPM)', summary: 'Surintensité ou défaut thermique sur le module Inverter.' },
};

export const ERROR_CODES_EN: Record<string, ErrorCodeOverride> = {
  'lg-ch01': { title: 'Indoor Air Temp Sensor Fault', summary: 'Open circuit, short circuit, or out-of-range return air thermistor reading.' },
  'lg-ch02': { title: 'Indoor Evaporator Coil Sensor Fault (Pipe In)', summary: 'Control board cannot read the indoor coil temperature correctly; icing risk.' },
  'lg-ch05': { title: 'Indoor / Outdoor Communication Error', summary: 'Missing or corrupted serial signal between indoor and outdoor control boards.' },
  'lg-ch10': { title: 'Indoor Fan Motor Fault / Low Speed (BLDC)', summary: 'Low RPM, mechanical jam, or missing Hall/FG feedback signal.' },
  'lg-ch21': { title: 'Compressor Overcurrent / IPM Fault (DC Peak)', summary: 'DC peak current or short detected on the Inverter power module.' },
  'lg-ch32': { title: 'High Compressor Discharge Temperature', summary: 'Discharge pipe sensor exceeded limit (low charge, dirty condenser, or overheating).' },
  'lg-ch38': { title: 'Low Refrigerant / Possible Leak', summary: 'Insufficient temperature difference between indoor coil and room air in cooling mode.' },
  'lg-ch67': { title: 'Outdoor Fan Motor Locked / Stopped', summary: 'Abnormal rotation or missing tachometer feedback from the condenser fan motor.' },

  'sam-e101': { title: 'Indoor / Outdoor Communication Failure', summary: 'Indoor unit receives no response from outdoor board after timeout.' },
  'sam-e121': { title: 'Indoor Room Temp Sensor Fault', summary: 'Open or short circuit detected on the indoor air thermistor.' },
  'sam-e122': { title: 'Indoor Evaporator-In Sensor Fault', summary: 'Abnormal reading or unplugged sensor on the indoor coil.' },
  'sam-e154': { title: 'Indoor Fan Rotation Fault', summary: 'Fan speed out of range or faulty Hall speed sensor.' },
  'sam-e422': { title: 'Refrigerant Blockage or Closed Valve', summary: 'Blocked refrigerant flow detected (closed service valve, kink, or restriction).' },
  'sam-e464': { title: 'IPM Over Current Protection', summary: 'Instantaneous overcurrent trip on the IPM power output stage.' },
  'sam-e554': { title: 'Refrigerant Gas Leak Detected', summary: 'Prolonged drop in refrigerant charge detected by coil sensors.' },

  'dai-a1': { title: 'Indoor PCB / EEPROM Fault', summary: 'Memory error or internal failure on the indoor control board.' },
  'dai-a3': { title: 'Drain Level / Condensate Pump Fault', summary: 'Open float switch or full drain pan preventing safe operation.' },
  'dai-a6': { title: 'Indoor Fan Motor Overload / Lock', summary: 'Excessive current or mechanical jam on the indoor blower motor.' },
  'dai-e5': { title: 'Inverter Compressor Overload (OL / Lock)', summary: 'Thermal overload or locked rotor on the Inverter compressor.' },
  'dai-f3': { title: 'High Discharge Pipe Temperature', summary: 'Discharge line exceeded maximum safe operating temperature.' },
  'dai-u0': { title: 'Low Refrigerant Charge / Low Pressure', summary: 'Drop in suction pressure or insufficient refrigerant in the circuit.' },
  'dai-u4': { title: 'Communication Loss Between Indoor & Outdoor', summary: 'Serial transmission fault on the interconnecting signal wires.' },
  'dai-l5': { title: 'Instantaneous Inverter Output Overcurrent', summary: 'Sudden overload or short on the Inverter power module.' },

  'car-e0': { title: 'Indoor PCB EEPROM Parameter Error', summary: 'Corrupted or mismatched internal data in EEPROM memory.' },
  'car-e1': { title: 'Indoor / Outdoor Communication Error', summary: 'No valid signal between indoor and outdoor units.' },
  'car-e3': { title: 'Indoor Fan Speed Fault', summary: 'Missing or abnormally low speed feedback from the indoor blower motor.' },
  'car-e4': { title: 'Indoor Room Temp Sensor Fault (T1)', summary: 'Open, shorted, or loose connector on the T1 thermistor.' },
  'car-e5': { title: 'Indoor Evaporator Coil Sensor Fault (T2)', summary: 'Invalid reading from the T2 coil sensor.' },
  'car-ec': { title: 'Low Refrigerant / Gas Leak', summary: 'Poor cooling efficiency indicates undercharge or refrigerant leak.' },
  'car-p0': { title: 'IPM Power Module Protection', summary: 'Overheating, overvoltage, or overcurrent on the Inverter IPM module.' },

  'mid-e0': { title: 'EEPROM Parameter Error', summary: 'Read/write failure on the indoor control board EEPROM.' },
  'mid-e1': { title: 'Indoor / Outdoor Communication Error', summary: 'Lost serial link between indoor and outdoor PCBs.' },
  'mid-e3': { title: 'Indoor Fan Speed Out of Range', summary: 'Abnormal rotation or missing pulses from the indoor fan motor.' },
  'mid-e4': { title: 'Room Temp Sensor Open / Short (T1)', summary: 'T1 thermistor reading is out of valid limits.' },
  'mid-e5': { title: 'Evaporator Coil Sensor Fault (T2)', summary: 'Missing or abnormal signal from T2 coil sensor.' },
  'mid-ec': { title: 'Refrigerant Leak / Low Charge', summary: 'Drop in heat exchange efficiency detected during cooling.' },
  'mid-p4': { title: 'Inverter Compressor Drive Error', summary: 'Electrical drive fault on the variable-speed compressor.' },
  'mid-ee': { title: 'Drain Pan Water Level Alarm', summary: 'Overflow detected by the condensate float switch.' },

  'gre-e1': { title: 'High Pressure Protection (HP)', summary: 'Excessive discharge pressure (dirty condenser, slow fan, or overcharge).' },
  'gre-e2': { title: 'Evaporator Anti-Freeze Protection', summary: 'Indoor coil too cold with icing risk (dirty filter or low gas).' },
  'gre-e3': { title: 'Low Pressure / Low Refrigerant', summary: 'Suction pressure dropped below the safety threshold.' },
  'gre-e5': { title: 'Overcurrent / Low Voltage Protection', summary: 'Compressor current too high or unstable mains voltage.' },
  'gre-e6': { title: 'Indoor / Outdoor Communication Error', summary: 'Break or interference on the signal wire between units.' },
  'gre-f1': { title: 'Indoor Room Temp Sensor Fault', summary: 'Return air thermistor open, shorted, or disconnected.' },
  'gre-h6': { title: 'No Indoor Fan Speed Feedback', summary: 'No FG pulse signal received from the indoor fan motor.' },

  'mit-e6': { title: 'Indoor / Outdoor Serial Communication Error', summary: 'Lost serial data exchange on the interconnecting cable.' },
  'mit-p8': { title: 'Abnormal Pipe Temperature', summary: 'Unusual temperature difference on the refrigerant line sensors.' },
  'mit-u2': { title: 'High Compressor Discharge Temperature', summary: 'Overheating measured at compressor discharge.' },
  'mit-u4': { title: 'Indoor / Outdoor Sensor Open or Short', summary: 'Fault on one of the system thermistors.' },
  'mit-f5': { title: 'High Pressure Sensor / Switch Fault', summary: 'Out-of-range signal on the high-pressure safety device.' },

  'tos-e04': { title: 'Serial Communication Loss (Int/Ext)', summary: 'Interrupted serial signal between the indoor and outdoor PCBs.' },
  'tos-f04': { title: 'Discharge Temp Sensor Fault (TD)', summary: 'Open, shorted, or drifted TD sensor on the compressor.' },
  'tos-l07': { title: 'Indoor Unit Group Addressing Error', summary: 'Address conflict or missing setup on the control line.' },
  'tos-01': { title: 'Room Air Temp Sensor Fault (TA)', summary: 'Abnormal reading from the indoor TA thermistor.' },
  'tos-04': { title: 'Drain / Condensate Pump Fault', summary: 'Float switch or drain pump malfunction in the indoor unit.' },

  'pan-h11': { title: 'Indoor / Outdoor Communication Error', summary: 'Unable to establish communication between indoor and outdoor boards.' },
  'pan-h14': { title: 'Indoor Air Temp Sensor Fault', summary: 'Room air thermistor open or shorted.' },
  'pan-f11': { title: '4-Way Reversing Valve Fault', summary: 'Valve fails to switch properly between cooling and heating.' },
  'pan-f90': { title: 'PFC Circuit Fault (Power Factor Correction)', summary: 'Protection triggered on the outdoor rectifier / PFC stage.' },
  'pan-f91': { title: 'Refrigerant Cycle Fault / Low Gas', summary: 'Abnormal cooling performance indicating low charge.' },

  'sha-e1': { title: 'Room Temp Sensor Fault', summary: 'Indoor air thermistor resistance out of range.' },
  'sha-e2': { title: 'Evaporator Coil Sensor Fault', summary: 'Indoor coil sensor open or shorted.' },
  'sha-e6': { title: 'Indoor / Outdoor Communication Loss', summary: 'Lost electrical or signal connection between units.' },
  'sha-h6': { title: 'Indoor Fan Stopped / Lost Feedback', summary: 'Insufficient speed or faulty fan tachometer sensor.' },
  'sha-f0': { title: 'Low Refrigerant / Poor Heat Exchange', summary: 'Low gas charge or restricted airflow detected.' },
  'sha-p4': { title: 'Inverter Drive Module Protection (IPM)', summary: 'Electrical fault detected on the compressor power stage.' },

  'fre-e0': { title: 'Indoor PCB EEPROM Error', summary: 'Internal memory parameter fault on the control board.' },
  'fre-e1': { title: 'Indoor / Outdoor Communication Error', summary: 'No response received from the outdoor unit.' },
  'fre-e3': { title: 'Indoor Fan Speed Fault', summary: 'Blower motor stalled or missing speed feedback.' },
  'fre-e4': { title: 'Room Temp Sensor Fault', summary: 'Open or short circuit on the indoor air sensor.' },
  'fre-e5': { title: 'Evaporator Coil Sensor Fault', summary: 'Indoor coil thermistor reading out of range.' },
  'fre-ec': { title: 'Low Refrigerant / Leak', summary: 'Drop in refrigerant charge detected by the controller.' },

  'uni-e1': { title: 'Room Temp Sensor Fault', summary: 'Open or drifted return air thermistor.' },
  'uni-e2': { title: 'Evaporator Coil Sensor Fault', summary: 'Signal out of range on the indoor coil sensor.' },
  'uni-e3': { title: 'Low Gas / Evaporator Freeze Protection', summary: 'Risk of indoor coil freezing or low refrigerant charge.' },
  'uni-e4': { title: 'Indoor Fan Fault', summary: 'Irregular rotation or complete stop of the blower wheel.' },
  'uni-e5': { title: 'Indoor / Outdoor Communication Error', summary: 'Link failure between indoor board and outdoor unit.' },
  'uni-p0': { title: 'Compressor Power Module Protection (IPM)', summary: 'Overcurrent or thermal fault on the Inverter module.' },
};

const DEFAULT_SAFETY_FR = 'Couper l’alimentation électrique avant toute intervention interne et attendre la décharge des condensateurs (au moins 5 minutes).';
const DEFAULT_SAFETY_EN = 'Disconnect power before servicing internal components and wait at least 5 minutes for capacitors to discharge.';

const CATEGORY_COMMON_PART_FR: Record<string, string> = {
  sensors: 'Sonde NTC / faisceau connecteur',
  communication: 'Câble blindé de communication / carte PCB',
  refrigerant: 'Contrôle étanchéité / vanne / charge gaz au poids',
  compressor: 'Compresseur / condensateur / module IPM',
  fan: 'Moteur ventilateur / capteur Hall / condensateur',
  electrical: 'Protection surtension / alimentation secteur',
  pcb: 'Carte électronique (PCB) / mémoire EEPROM',
  drain: 'Tuyau condensats / flotteur / pompe de relevage',
};

const CATEGORY_COMMON_PART_EN: Record<string, string> = {
  sensors: 'NTC sensor / connector harness',
  communication: 'Shielded signal cable / PCB',
  refrigerant: 'Leak check / valve / exact weight charge',
  compressor: 'Compressor / capacitor / IPM module',
  fan: 'Fan motor / Hall sensor / capacitor',
  electrical: 'Surge protector / mains power supply',
  pcb: 'Control board (PCB) / EEPROM',
  drain: 'Drain hose / float switch / drain pump',
};

const CATEGORY_STEPS_FR: Record<string, string[]> = {
  sensors: [
    'Couper le courant et inspecter visuellement le connecteur de la sonde (oxydation ou faux contact).',
    'Débrancher la sonde et mesurer sa résistance au multimètre à 25 °C (10 kΩ / 5 kΩ / 15 kΩ selon modèle).',
    'Comparer avec le tableau NTC dans l’onglet Outils et remplacer la sonde si l’écart dépasse ±15 %.',
  ],
  communication: [
    'Vérifier la tension d’alimentation 220–240 V AC sur les borniers intérieur et extérieur.',
    'Contrôler le serrage, la continuité et l’absence d’inversion sur le fil de signal (S / Signal).',
    'Mesurer les impulsions DC oscillantes entre N et S ; en l’absence de signal, tester les cartes PCB.',
  ],
  refrigerant: [
    'Inspecter les filtres, la propreté des échangeurs et la vitesse des ventilateurs.',
    'Brancher le manifold et relever la pression d’aspiration (en bar) comparée au tableau P-T du gaz.',
    'Rechercher toute fuite (traces d’huile, test à l’azote), réparer, tirer au vide puis recharger au poids exact.',
  ],
  compressor: [
    'Mesurer la tension d’alimentation en charge et vérifier la propreté du condenseur extérieur.',
    'Contrôler l’équilibre des enroulements compresseur (U-V-W ou C-R-S) et l’isolement à la terre.',
    'Vérifier le courant absorbé à la pince et l’état du module IPM / condensateur.',
  ],
  fan: [
    'Couper l’alimentation et tourner manuellement la turbine/hélice pour vérifier l’absence de blocage.',
    'Contrôler le connecteur moteur, le condensateur (si moteur AC) et la tension d’alimentation.',
    'Vérifier la continuité et le signal tachymétrique (Hall/FG) vers la carte électronique.',
  ],
  electrical: [
    'Mesurer la tension secteur entre Phase et Neutre (205–245 V AC) et vérifier la terre.',
    'Inspecter le disjoncteur, les borniers et l’absence de mauvais serrage ou surchauffe.',
    'Vérifier les composants de protection (fusible, varistance MOV) sur la carte électronique.',
  ],
  pcb: [
    'Effectuer une coupure secteur complète de 5 minutes puis remettre sous tension.',
    'Inspecter la carte PCB (condensateurs gonflés, soudures fissurées, fusible, relais).',
    'Vérifier les tensions continues régulées (+5 V / +12 V DC) avant d’envisager le remplacement de la carte.',
  ],
  drain: [
    'Couper l’alimentation et vérifier le niveau d’eau dans le bac à condensats.',
    'Nettoyer le tuyau d’évacuation et contrôler la pente régulière vers l’extérieur.',
    'Tester la continuité du contact flotteur et le fonctionnement de la pompe de relevage.',
  ],
};

const CATEGORY_STEPS_EN: Record<string, string[]> = {
  sensors: [
    'Disconnect power and inspect the sensor plug for corrosion or loose pins.',
    'Unplug the thermistor and measure resistance at 25 °C (10 kΩ / 5 kΩ / 15 kΩ per model).',
    'Compare against the NTC table in Tools and replace the sensor if drift exceeds ±15%.',
  ],
  communication: [
    'Verify 220–240 V AC mains supply at both indoor and outdoor terminal blocks.',
    'Check tightness, continuity, and polarity of the signal wire (S / Signal).',
    'Measure pulsing DC voltage between N and S; if absent, inspect indoor/outdoor PCBs.',
  ],
  refrigerant: [
    'Check air filters, coil cleanliness, and fan speeds first.',
    'Connect the manifold gauge and compare suction pressure (bar) with the P-T chart.',
    'Check for leaks (oil stains, nitrogen pressure test), repair, evacuate, and charge by weight.',
  ],
  compressor: [
    'Measure supply voltage under load and verify the outdoor condenser coil is clean.',
    'Check compressor winding balance (U-V-W or C-R-S) and insulation resistance to ground.',
    'Measure running amps with a clamp meter and inspect the IPM module / capacitor.',
  ],
  fan: [
    'Turn off power and spin the fan wheel manually to check for mechanical binding.',
    'Inspect the motor connector, capacitor (AC motor), and supply voltage.',
    'Check continuity and Hall/FG speed feedback signal to the PCB.',
  ],
  electrical: [
    'Measure line-to-neutral voltage (205–245 V AC) and verify proper grounding.',
    'Inspect the breaker, terminal blocks, and any signs of overheating.',
    'Check protection components (fuse, MOV varistor) on the control board.',
  ],
  pcb: [
    'Turn off main power for 5 minutes, then restore power to reset the controller.',
    'Inspect the PCB for swollen capacitors, cracked solder joints, blown fuses, or burnt relays.',
    'Verify regulated DC rails (+5 V / +12 V DC) before replacing the board.',
  ],
  drain: [
    'Disconnect power and check the water level inside the drain pan.',
    'Flush the drain hose and confirm continuous downward slope.',
    'Test float switch continuity and condensate pump operation.',
  ],
};

const CATEGORY_CAUSES_FR: Record<string, string[]> = {
  sensors: [
    'Connecteur de sonde oxydé, mal enfiché ou fil sectionné.',
    'Dérive ou rupture interne de la thermistance NTC.',
    'Défaut de la piste ou du circuit de lecture sur la carte électronique.',
  ],
  communication: [
    'Fil de signal (S) coupé, oxydé, inversé ou desserré sur le bornier.',
    'Parasites électromagnétiques ou rallonge de câble non conforme.',
    'Défaut sur l’optocoupleur ou l’alimentation basse tension de la carte PCB.',
  ],
  refrigerant: [
    'Fuite sur raccord dudgeonné, valve Schrader ou échangeur.',
    'Échangeur encrassé, débit d’air insuffisant ou bouchon dans le capillaire.',
    'Sonde batterie décalée ou vanne de service partiellement fermée.',
  ],
  compressor: [
    'Condenseur encrassé ou ventilateur extérieur arrêté provoquant une surchauffe.',
    'Condensateur affaibli (On/Off) ou module IPM défaillant (Inverter).',
    'Compresseur bloqué mécaniquement ou défaut d’isolement bobinage.',
  ],
  fan: [
    'Blocage mécanique, roulement usé ou pale encrassée.',
    'Condensateur de démarrage hors tolérance (moteur AC).',
    'Défaut moteur BLDC, capteur Hall ou commande TRIAC/relais sur la carte.',
  ],
  electrical: [
    'Surtension ou sous-tension sur le réseau d’alimentation.',
    'Mauvais contact dans le tableau électrique ou câbles sous-dimensionnés.',
    'Composant de protection (MOV / fusible / pont) endommagé.',
  ],
  pcb: [
    'Corruption mémoire EEPROM suite à une microcoupure électrique.',
    'Oxydation, humidité ou surchauffe sur les pistes de la carte.',
    'Défaut de l’alimentation à découpage (SMPS) ou d’un relais.',
  ],
  drain: [
    'Conduit de condensats obstrué par la boue ou les algues.',
    'Contre-pente de l’unité intérieure ou tuyau écrasé.',
    'Contact flotteur bloqué ou pompe de relevage hors service.',
  ],
};

const CATEGORY_CAUSES_EN: Record<string, string[]> = {
  sensors: [
    'Corroded, loose, or broken sensor wire/connector.',
    'Drifted or failed NTC thermistor.',
    'Faulty sensor input circuit on the control board.',
  ],
  communication: [
    'Open, corroded, reversed, or loose signal wire (S).',
    'Electrical noise or non-shielded splice on interconnecting cable.',
    'Faulty optocoupler or low-voltage supply on the PCB.',
  ],
  refrigerant: [
    'Leak at flare fitting, Schrader valve, or coil.',
    'Dirty coil, low airflow, or capillary restriction.',
    'Shifted coil sensor or partially closed service valve.',
  ],
  compressor: [
    'Dirty condenser or stopped outdoor fan causing overheating.',
    'Weak run capacitor (On/Off) or failed IPM module (Inverter).',
    'Locked rotor or winding insulation breakdown.',
  ],
  fan: [
    'Mechanical obstruction, worn bearing, or clogged wheel.',
    'Weak fan capacitor (AC motor).',
    'BLDC motor, Hall sensor, or PCB TRIAC/relay failure.',
  ],
  electrical: [
    'Overvoltage or undervoltage on the mains supply.',
    'Loose breaker connection or undersized power cable.',
    'Damaged MOV, fuse, or rectifier bridge.',
  ],
  pcb: [
    'EEPROM data corruption after a power surge or outage.',
    'Moisture, corrosion, or heat damage on board traces.',
    'Failed SMPS power supply or relay.',
  ],
  drain: [
    'Drain line clogged by debris or biofilm.',
    'Improper slope or kinked drain hose.',
    'Stuck float switch or failed drain pump.',
  ],
};

export function getLocalizedErrorCode(code: ErrorCode, lang: AppLanguage): ErrorCode {
  if (lang === 'ar' || code.isCustom || code.isOverride) return code;
  if (lang === 'en') {
    const ov =
      DAIKIN_EN[code.id] ??
      MAXWELL_INVERTER_EN[code.id] ??
      ERROR_CODES_EN[code.id] ??
      CONDOR_ALPHA_CLASSIC_EN[code.id] ??
      MIDEA_INV_CLASSIC_EN[code.id] ??
      CONDOR_ALPHA_EN[code.id] ??
      MIDEA_INVERTER_EN[code.id] ??
      GREE_INVERTER_EN[code.id] ??
      NARDI_INVERTER_EN[code.id] ??
      MIDEA_ARMOIRE_EN[code.id] ??
      GEANT_ARTICO_EN[code.id] ??
      IRIS_AZAO_EN[code.id] ??
      IRIS_ARMOIRE_ONOFF_EN[code.id] ??
      TRIBOSS_INVERTER1_EN[code.id] ??
      TRIBOSS_INVERTER2_EN[code.id] ??
      KIOWA_INVERTER_EN[code.id] ??
      GEANT_FROSTINE_EN[code.id] ??
      TCL_INVERTER_EN[code.id];
    if (!ov) return code;
    return {
      ...code,
      title: ov.title,
      summary: ov.summary,
      causes: ov.causes ?? CATEGORY_CAUSES_EN[code.category] ?? code.causes,
      checkSteps: ov.checkSteps ?? CATEGORY_STEPS_EN[code.category] ?? code.checkSteps,
      safetyNote: ov.safetyNote ?? DEFAULT_SAFETY_EN,
      commonPart: ov.commonPart ?? CATEGORY_COMMON_PART_EN[code.category] ?? code.commonPart,
      measurements: ov.measurements ?? code.measurements,
      ledBlink: ov.ledBlink ?? (code.ledBlink ? code.ledBlink.replace(/ومضات|ومضة/g, 'blinks') : undefined),
    };
  }
  const ov =
    DAIKIN_FR[code.id] ??
    MAXWELL_INVERTER_FR[code.id] ??
    ERROR_CODES_FR[code.id] ??
    CONDOR_ALPHA_CLASSIC_FR[code.id] ??
    MIDEA_INV_CLASSIC_FR[code.id] ??
    CONDOR_ALPHA_FR[code.id] ??
    MIDEA_INVERTER_FR[code.id] ??
    GREE_INVERTER_FR[code.id] ??
    NARDI_INVERTER_FR[code.id] ??
    MIDEA_ARMOIRE_FR[code.id] ??
    GEANT_ARTICO_FR[code.id] ??
    IRIS_AZAO_FR[code.id] ??
    IRIS_ARMOIRE_ONOFF_FR[code.id] ??
    TRIBOSS_INVERTER1_FR[code.id] ??
    TRIBOSS_INVERTER2_FR[code.id] ??
    KIOWA_INVERTER_FR[code.id] ??
    GEANT_FROSTINE_FR[code.id] ??
    TCL_INVERTER_FR[code.id];
  if (!ov) return code;

  return {
    ...code,
    title: ov.title,
    summary: ov.summary,
    causes: ov.causes ?? CATEGORY_CAUSES_FR[code.category] ?? code.causes,
    checkSteps: ov.checkSteps ?? CATEGORY_STEPS_FR[code.category] ?? code.checkSteps,
    safetyNote: ov.safetyNote ?? DEFAULT_SAFETY_FR,
    commonPart: ov.commonPart ?? CATEGORY_COMMON_PART_FR[code.category] ?? code.commonPart,
    measurements: ov.measurements ?? code.measurements,
    ledBlink: ov.ledBlink ?? (code.ledBlink ? code.ledBlink.replace(/ومضات|ومضة/g, 'clignotements') : undefined),
  };
}
