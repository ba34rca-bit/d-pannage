import type { AppLanguage } from '../contexts/LanguageContext';
import type { ErrorCode, MeasurementCheck } from '../types';

interface ErrorCodeFrOverride {
  title: string;
  summary: string;
  causes?: string[];
  checkSteps?: string[];
  safetyNote?: string;
  commonPart?: string;
  ledBlink?: string;
  measurements?: MeasurementCheck[];
}

export const ERROR_CODES_FR: Record<string, ErrorCodeFrOverride> = {
  'lg-ch01': { title: 'Défaut sonde d’ambiance intérieure (Indoor Air Sensor)', summary: 'Coupure, court-circuit ou dérive hors plage de la thermistance mesurant l’air repris.' },
  'lg-ch02': { title: 'Défaut sonde batterie évaporateur (Pipe In Sensor)', summary: 'La carte ne lit pas correctement la température de l’échangeur intérieur ; risque de givrage.' },
  'lg-ch05': { title: 'Erreur de communication intérieure / extérieure', summary: 'Absence ou corruption du signal série entre la carte intérieure et la carte extérieure.' },
  'lg-ch10': { title: 'Arrêt ou défaut vitesse ventilateur intérieur (BLDC)', summary: 'Vitesse insuffisante, blocage mécanique ou perte du signal de retour (FG/Hall).' },
  'lg-ch21': { title: 'Surintensité compresseur / défaut module IPM (DC Peak)', summary: 'Pic de courant continu ou court-circuit détecté sur le module de puissance Inverter.' },
  'lg-ch32': { title: 'Température refoulement compresseur élevée', summary: 'La sonde de refoulement dépasse le seuil critique (manque de gaz, condenseur sale ou surchauffe).' },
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
  'mit-u2': { title: 'Température refoulement compresseur élevée', summary: 'Surchauffe critique mesurée en sortie compresseur.' },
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

const DEFAULT_SAFETY_FR = 'Couper l’alimentation électrique avant toute intervention interne et attendre la décharge des condensateurs (au moins 5 minutes).';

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
    'Brancher le manifold et relever la pression d’aspiration comparée au tableau P-T du gaz.',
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

export function getLocalizedErrorCode(code: ErrorCode, lang: AppLanguage): ErrorCode {
  if (lang === 'ar' || code.isCustom) return code;
  const ov = ERROR_CODES_FR[code.id];
  if (!ov) return code;

  return {
    ...code,
    title: ov.title,
    summary: ov.summary,
    causes: ov.causes ?? CATEGORY_CAUSES_FR[code.category] ?? code.causes,
    checkSteps: ov.checkSteps ?? CATEGORY_STEPS_FR[code.category] ?? code.checkSteps,
    safetyNote: ov.safetyNote ?? DEFAULT_SAFETY_FR,
    commonPart: ov.commonPart ?? CATEGORY_COMMON_PART_FR[code.category] ?? code.commonPart,
    ledBlink: ov.ledBlink ?? (code.ledBlink ? code.ledBlink.replace(/ومضات|ومضة/g, 'clignotements') : undefined),
  };
}
