import type { SymptomFlow } from './symptoms';

export const SYMPTOM_FLOWS_FR: SymptomFlow[] = [
  {
    id: 'no-cooling',
    title: 'Le climatiseur fonctionne sans refroidir',
    shortDesc: 'L’air soufflé est tiède ou à température ambiante malgré la marche',
    question: 'L’unité extérieure (compresseur et ventilateur condenseur) tourne-t-elle actuellement ?',
    options: [
      {
        label: 'Oui, le ventilateur extérieur et le compresseur fonctionnent',
        next: {
          question: 'Quel est l’état des tubes en cuivre au niveau des vannes de service extérieures ?',
          options: [
            {
              label: 'Le petit tube est givré et le gros est tiède ou sec',
              outcome: {
                title: 'Manque de réfrigérant ou restriction partielle du capillaire',
                likelihood: 'Probabilité très élevée',
                summary:
                  'Le givrage de la ligne liquide (petit tube) associé à une aspiration tiède indique une basse pression d’évaporation due à une fuite de gaz ou un bouchon.',
                actions: [
                  'Rechercher des traces d’huile sur les raccords dudgeonnés et les valves Schrader.',
                  'Brancher le manifold et comparer la pression d’aspiration au tableau P-T.',
                  'Mettre le circuit sous pression d’azote pour localiser et réparer la fuite avant de recharger au poids.',
                ],
                relatedComponent: 'refrigerant_pipes',
                relatedCodeIds: ['dai-u0', 'lg-ch38', 'car-ec', 'mid-ec'],
              },
            },
            {
              label: 'Les deux tubes sont à température ambiante',
              outcome: {
                title: 'Le compresseur ne comprime pas (condensateur, mécanique ou vanne 4 voies)',
                likelihood: 'Probabilité élevée',
                summary:
                  'Le ventilateur extérieur peut tourner seul alors que le compresseur est arrêté (condensateur HS, sécurité thermique) ou que la vanne 4 voies est bloquée.',
                actions: [
                  'Mesurer le courant à la pince ampèremétrique ; moins de 1 A signifie un compresseur à l’arrêt.',
                  'Contrôler le condensateur du compresseur et les bornes (C, R, S).',
                  'Comparer les pressions aspiration/refoulement ; des pressions égales indiquent des clapets HS ou une vanne 4 voies bloquée.',
                ],
                relatedComponent: 'compressor',
                relatedCodeIds: ['dai-e5', 'pan-f11', 'gre-e5'],
              },
            },
            {
              label: 'Les tubes sont très froids avec givre épais sur l’unité intérieure',
              outcome: {
                title: 'Faible débit d’air sur l’évaporateur intérieur',
                likelihood: 'Probabilité élevée',
                summary:
                  'Lorsque l’air circule mal sur la batterie intérieure, l’échange thermique chute, l’évaporateur gèle et la pièce ne refroidit plus.',
                actions: [
                  'Retirer et nettoyer les filtres à air et vérifier l’encrassement des ailettes.',
                  'Vérifier la vitesse de rotation et la propreté de la turbine intérieure.',
                  'S’assurer qu’aucun obstacle ne bloque la reprise ou le soufflage.',
                ],
                relatedComponent: 'indoor_fan',
                relatedCodeIds: ['gre-e2', 'lg-ch10', 'car-e3'],
              },
            },
          ],
        },
      },
      {
        label: 'Le ventilateur extérieur tourne mais le compresseur ne démarre pas',
        outcome: {
          title: 'Condensateur de compresseur HS, protection thermique ou carte Inverter',
          likelihood: 'Probabilité élevée',
          summary:
            'Le compresseur tente de démarrer puis déclenche, ou ne reçoit pas de commande de la carte / module IPM.',
          actions: [
            'Appareil On/Off : décharger et mesurer le condensateur ; remplacer si la capacité a chuté de plus de 15 %.',
            'Appareil Inverter : mesurer l’équilibre des trois enroulements (U, V, W) et l’isolement à la terre.',
            'Vérifier la stabilité de la tension d’alimentation (205–245 V AC).',
          ],
          relatedComponent: 'outdoor_pcb',
          relatedCodeIds: ['lg-ch21', 'sam-e464', 'dai-l5', 'car-p0'],
        },
      },
      {
        label: 'L’unité extérieure est totalement arrêtée',
        outcome: {
          title: 'Problème d’alimentation, câble de communication ou sonde d’ambiance',
          likelihood: 'Probabilité élevée',
          summary:
            'La carte intérieure n’envoie pas l’ordre de marche (sonde d’ambiance dérivée) ou la liaison électrique/signal est interrompue.',
          actions: [
            'Vérifier que la télécommande est en mode Froid (Cool) avec consigne 4 °C sous l’ambiance.',
            'Mesurer la sonde d’ambiance (souvent 10 kΩ à 25 °C) ; une dérive fausse la régulation.',
            'Contrôler la présence du 220 V et du signal de communication (S) vers l’extérieur.',
          ],
          relatedComponent: 'comm_cable',
          relatedCodeIds: ['lg-ch05', 'sam-e101', 'dai-u4', 'car-e1'],
        },
      },
    ],
  },
  {
    id: 'water-leak',
    title: 'Fuite ou goutte-à-goutte à l’intérieur',
    shortDesc: 'De l’eau coule de la carrosserie ou sort avec le flux d’air',
    question: 'Où observez-vous exactement la fuite d’eau ?',
    options: [
      {
        label: 'En bas de l’unité intérieure, le long du mur',
        outcome: {
          title: 'Évacuation bouchée ou pente de pose incorrecte',
          likelihood: 'Probabilité très élevée',
          summary:
            'Le bac à condensats déborde à cause des dépôts dans le tuyau d’évacuation ou d’une pente insuffisante vers l’extérieur.',
          actions: [
            'Verser lentement un verre d’eau dans le bac pour vérifier le débit d’évacuation.',
            'Déboucher le tuyau à l’eau claire ou par un léger soufflage à l’azote.',
            'Vérifier au niveau à bulle la pente de l’unité et l’absence de contre-pente sur le tuyau.',
          ],
          relatedComponent: 'drain_system',
          relatedCodeIds: ['dai-a3', 'mid-ee', 'tos-04'],
        },
      },
      {
        label: 'Gouttelettes projetées par les ailettes avec le soufflage',
        outcome: {
          title: 'Condensation excessive ou encrassement de l’évaporateur / turbine',
          likelihood: 'Probabilité élevée',
          summary:
            'La poussière sur les ailettes empêche l’eau de glisser vers le bac ; elle s’accumule puis est soufflée dans la pièce.',
          actions: [
            'Nettoyer les filtres et laver la batterie et la turbine avec un produit adapté.',
            'Fermer les fenêtres proches pour réduire l’humidité ambiante excessive.',
            'Vérifier l’absence de givrage partiel dû à un manque de réfrigérant.',
          ],
          relatedComponent: 'evap_sensor',
          relatedCodeIds: ['gre-e2', 'lg-ch02'],
        },
      },
      {
        label: 'L’eau coule environ 30 min après l’arrêt du climatiseur',
        outcome: {
          title: 'Fonte du givre formé sur l’évaporateur pendant la marche',
          likelihood: 'Probabilité très élevée',
          summary:
            'Une partie de la batterie était gelée ; à l’arrêt, la glace fond d’un seul coup et fait déborder le bac.',
          actions: [
            'Contrôler la propreté des filtres et la vitesse du ventilateur intérieur.',
            'Vérifier la pression du gaz au manifold (un manque de gaz cause le givrage).',
            'Vérifier l’isolation des liaisons frigorifiques derrière l’unité intérieure.',
          ],
          relatedComponent: 'refrigerant_pipes',
          relatedCodeIds: ['gre-e2', 'dai-u0', 'sha-f0'],
        },
      },
    ],
  },
  {
    id: 'trips-breaker',
    title: 'Le climatiseur fait disjoncter',
    shortDesc: 'Le disjoncteur déclenche au démarrage ou après quelques minutes',
    question: 'À quel moment le disjoncteur déclenche-t-il ?',
    options: [
      {
        label: 'Immédiatement à l’enclenchement, avant toute commande',
        outcome: {
          title: 'Court-circuit franc sur le câble ou l’étage alimentation',
          likelihood: 'Probabilité très élevée',
          summary:
            'Contact direct ou varistance (MOV) / pont redresseur en court-circuit suite à une surtension.',
          actions: [
            'Séparer électriquement l’unité extérieure de l’intérieure pour isoler le défaut.',
            'Inspecter le fusible et la carte alimentation (traces de brûlure, odeur).',
            'Vérifier l’absence d’eau ou d’humidité dans le bornier électrique.',
          ],
          relatedComponent: 'outdoor_pcb',
          relatedCodeIds: ['dai-a1', 'car-e0', 'pan-f90'],
        },
      },
      {
        label: 'Au moment précis du démarrage du compresseur',
        outcome: {
          title: 'Défaut d’isolement à la terre ou court-circuit bobinage / IPM',
          likelihood: 'Probabilité élevée',
          summary:
            'Si le disjoncteur principal ou différentiel déclenche au lancement du compresseur, suspecter une fuite à la masse.',
          actions: [
            'Débrancher le compresseur et mesurer l’isolement à la terre au mégohmmètre.',
            'Contrôler le ventilateur extérieur et la bobine de la vanne 4 voies.',
            'Vérifier le calibre du disjoncteur par rapport à la plaque signalétique.',
          ],
          relatedComponent: 'compressor',
          relatedCodeIds: ['lg-ch21', 'dai-l5', 'sam-e464'],
        },
      },
      {
        label: 'Après 10 à 30 minutes de fonctionnement continu',
        outcome: {
          title: 'Hausse progressive de l’ampérage ou disjoncteur fatigué',
          likelihood: 'Probabilité élevée',
          summary:
            'Un condenseur sale ou un ventilateur lent fait monter la haute pression et le courant jusqu’au déclenchement thermique.',
          actions: [
            'Mesurer le courant absorbé à la pince et le comparer au courant nominal.',
            'Laver le condenseur extérieur et vérifier le débit du ventilateur.',
            'Resserrer les bornes du disjoncteur dans le tableau électrique.',
          ],
          relatedComponent: 'cond_sensor',
          relatedCodeIds: ['gre-e1', 'gre-e5', 'lg-ch32'],
        },
      },
    ],
  },
  {
    id: 'short-cycling',
    title: 'Démarre quelques minutes puis s’arrête',
    shortDesc: 'Cycles courts répétés avant d’atteindre la température demandée',
    question: 'Un voyant clignote-t-il ou un code erreur s’affiche-t-il à l’arrêt ?',
    options: [
      {
        label: 'Non, arrêt normal comme si la consigne était atteinte',
        outcome: {
          title: 'Dérive de la sonde d’ambiance ou recirculation d’air froid',
          likelihood: 'Probabilité très élevée',
          summary:
            'Si la sonde touche l’évaporateur froid ou si sa valeur Ohmique dérive, elle signale à tort une pièce froide.',
          actions: [
            'Vérifier que la sonde d’ambiance est bien fixée loin du contact direct des tubes froids.',
            'Mesurer sa résistance à 25 °C et vérifier que l’écart ne dépasse pas ±15 %.',
            'Orienter les volets d’air vers le haut pour éviter le retour direct d’air froid.',
          ],
          relatedComponent: 'room_sensor',
          relatedCodeIds: ['lg-ch01', 'sam-e121', 'car-e4', 'mid-e4'],
        },
      },
      {
        label: 'Oui, arrêt avec surchauffe et déclic (« clic ») à l’extérieur',
        outcome: {
          title: 'Déclenchement de la sécurité thermique (Klixon / Overload)',
          likelihood: 'Probabilité élevée',
          summary:
            'Le compresseur surchauffe ou subit une haute pression excessive, puis la sécurité le coupe avant réarmement après refroidissement.',
          actions: [
            'Nettoyer immédiatement le condenseur et contrôler le ventilateur extérieur.',
            'Mesurer la tension en charge (ne doit pas descendre sous 195 V).',
            'Vérifier l’ampérage et la pression de refoulement (risque de surcharge gaz ou bouchon).',
          ],
          relatedComponent: 'compressor',
          relatedCodeIds: ['gre-e1', 'gre-e5', 'dai-f3', 'lg-ch32'],
        },
      },
    ],
  },
  {
    id: 'no-power',
    title: 'L’unité ne s’allume absolument pas',
    shortDesc: 'Afficheur éteint et aucun bip de la télécommande',
    question: 'Une tension de 220–240 V AC arrive-t-elle au bornier de l’unité intérieure ?',
    options: [
      {
        label: 'Oui, la tension est présente sur le bornier',
        outcome: {
          title: 'Fusible intérieur coupé ou défaut de l’alimentation (SMPS / Transfo)',
          likelihood: 'Probabilité très élevée',
          summary:
            'Si le secteur arrive bien mais que l’afficheur reste éteint, contrôler le fusible ou l’étage basse tension de la carte.',
          actions: [
            'Couper le disjoncteur et tester la continuité du fusible verre sur la carte intérieure.',
            'Inspecter la varistance (MOV) ; une explosion indique une surtension secteur.',
            'Mesurer les tensions continues 12 V et 5 V DC en sortie de l’alimentation à découpage.',
          ],
          relatedComponent: 'indoor_pcb',
          relatedCodeIds: ['dai-a1', 'car-e0', 'mid-e0'],
        },
      },
      {
        label: 'Non, aucune tension à l’entrée de l’unité',
        outcome: {
          title: 'Défaut disjoncteur, câble d’alimentation ou interrupteur mural',
          likelihood: 'Probabilité très élevée',
          summary:
            'La panne est externe au climatiseur, sur l’alimentation électrique du local.',
          actions: [
            'Contrôler le disjoncteur dédié dans le tableau électrique et le serrage des conducteurs.',
            'Vérifier l’interrupteur bipolaire mural (traces d’échauffement ou faux contact).',
          ],
          relatedComponent: 'comm_cable',
          relatedCodeIds: ['lg-ch05', 'sam-e101'],
        },
      },
    ],
  },
];
