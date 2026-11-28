const families = [
  {
    prefix: "CS6.2-48TM",
    revision: "V1.0C25_F23_D1_NA",
    maxSystemV: 1500,
    maxSeriesFuseA: 30,
    connector: "MC4",
    missingFields: ["separate-order-code"],
    url: "https://www.canadiansolar.com/wp-content/uploads/sites/3/2026/01/CS-Datasheet-TOPHiKu6_All-Black_CS6.2-48TM-H_v1.0C25_F23_D1_NA-1.pdf",
    // Page 2, STC table in model order.
    variants: [
      [440, 30.2, 14.58, 35.4, 15.88, 22.0],
      [445, 30.4, 14.64, 35.6, 15.95, 22.3],
      [450, 30.6, 14.71, 35.8, 16.02, 22.5],
      [455, 30.8, 14.78, 36.0, 16.09, 22.8],
      [460, 31.0, 14.84, 36.2, 16.16, 23.0],
      [465, 31.2, 14.91, 36.4, 16.23, 23.3],
      [470, 31.4, 14.98, 36.6, 16.3, 23.5],
    ],
  },
  {
    prefix: "CS6.1-54TM",
    revision: "V1.4C25_F23_D2_TX",
    maxSystemV: 1000,
    maxSeriesFuseA: 25,
    connector: "T6, MC4, MC4-EVO2, or MC4-EVO2A",
    missingFields: [
      "separate-order-code",
      "specific-connector-on-delivered-module",
    ],
    url: "https://www.canadiansolar.com/wp-content/uploads/sites/3/2026/01/CS-Datasheet-TOPHiKu6_All-Black_CS6.1-54TM-H_v1.4C25_F23_D2_TX.pdf",
    variants: [
      [435, 32.4, 13.45, 38.3, 14.33, 21.3],
      [440, 32.6, 13.52, 38.5, 14.41, 21.6],
      [445, 32.8, 13.59, 38.7, 14.48, 21.8],
      [450, 33, 13.66, 38.9, 14.55, 22],
      [455, 33.2, 13.72, 39.1, 14.61, 22.3],
      [460, 33.4, 13.78, 39.3, 14.69, 22.5],
      [465, 33.6, 13.85, 39.5, 14.77, 22.8],
    ],
  },
] as const;

export const pvModules = families.flatMap((family) =>
  family.variants.map(
    ([powerW, vmpV, impA, vocV, iscA, efficiencyPercent]) => ({
      id: `canadian-solar:${family.prefix.toLowerCase()}-${powerW}h`,
      manufacturer: "Canadian Solar",
      model: `${family.prefix}-${powerW}H`,
      orderCode: null,
      category: "solar-and-wind-equipment" as const,
      function: "photovoltaic-module" as const,
      connection: "dc" as const,
      terminals: [
        {
          id: "positive",
          group: "dc-positive",
          interface: "dc-positive",
          connector: family.connector,
        },
        {
          id: "negative",
          group: "dc-negative",
          interface: "dc-negative",
          connector: family.connector,
        },
        {
          id: "frame",
          group: "frame-bond",
          interface: "protective-bond",
          connector: "grounding-holes",
        },
      ],
      ratings: {
        powerW,
        vmpV,
        impA,
        vocV,
        iscA,
        efficiencyPercent,
        maxSystemV: family.maxSystemV,
        maxSeriesFuseA: family.maxSeriesFuseA,
      },
      conditions: { irradianceWm2: 1000, cellTemperatureC: 25, airMass: 1.5 },
      modelMapping: {
        dcNameplateKW: powerW / 1000,
        powerTemperatureCoefficientPerC: -0.0029,
      },
      source: { url: family.url, revision: family.revision, page: 2 },
      missingFields: family.missingFields,
      readiness: "pv-worksheet-inputs-only",
    }),
  ),
);

// Schneider Acti9 2017, printed pp. 8–10, iC60N catalogue tables.
// The 0.5 A suffix is 70; all other suffixes match the printed ampere code.
function acti9Breakers(family: "iC60N" | "iC60H") {
  const highCapacity = family === "iC60H";
  return [1, 2, 3, 4].flatMap((poles) =>
    (["B", "C", "D"] as const).flatMap((curve, curveIndex) =>
      [0.5, 1, 2, 3, 4, 6, 10, 13, 16, 20, 25, 32, 40, 50, 63].map(
        (currentA) => {
          const suffix =
            currentA === 0.5 ? "70" : String(currentA).padStart(2, "0");
          const model = `A9F${(highCapacity ? 83 : 73) + curveIndex}${poles}${suffix}`;
          return {
            id: `schneider-electric:${model.toLowerCase()}`,
            manufacturer: "Schneider Electric",
            model,
            orderCode: model,
            category: "protection-devices" as const,
            function: "miniature-circuit-breaker" as const,
            connection: "ac" as const,
            terminals: Array.from({ length: poles }, (_, index) =>
              ["top", "bottom"].map((side, terminal) => ({
                id: `pole-${index + 1}-${side}`,
                group: highCapacity
                  ? String(index * 2 + terminal + 1)
                  : `pole-${index + 1}-${side}`,
                interface: "ac-line",
                connector: "screw terminal",
              })),
            ).flat(),
            ratings: {
              ratedCurrentA: currentA,
              poles,
              curve,
              icnKA: highCapacity ? 10 : 6,
              ...(highCapacity ? { family } : {}),
            },
            conditions: {
              frequencyHz: [50, 60],
              icnVoltageV: poles === 1 ? 230 : 400,
              icnStandard: "IEC/EN 60898-1",
              ...(highCapacity ? { icnSourcePage: 11 } : {}),
            },
            modelMapping: null,
            source: {
              url: "https://download.se.com/files?p_Doc_Ref=Acti9_Catalogue_2017&p_File_Ext=.pdf",
              revision: "Version 2.0, May 2017",
              page: highCapacity ? 12 : poles <= 2 ? 8 : 9,
            },
            missingFields: [
              "regional-availability",
              "verified-protection-model-mapping",
            ],
            readiness: "inventory-and-diagram-only",
          };
        },
      ),
    ),
  );
}

export const ic60nBreakers = acti9Breakers("iC60N");
// The iC60H order and terminal table is on p. 12; Icn is on p. 11.
export const ic60hBreakers = acti9Breakers("iC60H");

// Acti9 2017 p. 14: code 72 is present only in the K/Z columns.
export const ic60lBreakers = [1, 2, 3, 4].flatMap((poles) =>
  (
    [
      ["B", 93],
      ["C", 94],
      ["K", 95],
      ["Z", 92],
    ] as const
  ).flatMap(([curve, code]) =>
    [
      0.5,
      1,
      ...(curve === "K" || curve === "Z" ? [1.6] : []),
      2,
      3,
      4,
      6,
      10,
      16,
      20,
      25,
      32,
      40,
      50,
      63,
    ].map((ratedCurrentA) => {
      const suffix =
        ratedCurrentA === 0.5
          ? "70"
          : ratedCurrentA === 1.6
            ? "72"
            : String(ratedCurrentA).padStart(2, "0");
      const model = `A9F${code}${poles}${suffix}`;
      const icnApplies = ratedCurrentA <= 40;
      return {
        id: `schneider-electric:${model.toLowerCase()}`,
        manufacturer: "Schneider Electric",
        model,
        orderCode: model,
        category: "protection-devices" as const,
        function: "miniature-circuit-breaker" as const,
        connection: "ac" as const,
        terminals: Array.from({ length: poles }, (_, pole) =>
          ["top", "bottom"].map((side, terminal) => ({
            id: `pole-${pole + 1}-${side}`,
            group: String(pole * 2 + terminal + 1),
            interface: "ac-line",
            connector: "screw terminal",
          })),
        ).flat(),
        ratings: {
          ratedCurrentA,
          poles,
          curve,
          family: "iC60L",
          icnKA: icnApplies ? 15 : null,
        },
        conditions: {
          frequencyHz: [50, 60],
          icnVoltageV: icnApplies ? (poles === 1 ? 230 : 400) : null,
          icnStandard: icnApplies ? "IEC/EN 60898-1" : null,
          ...(poles === 1 && curve === "K" && ratedCurrentA >= 50
            ? {
                catalogueApprovalNote: "Catalogue footnote 3: without approval",
              }
            : {}),
        },
        modelMapping: null,
        source: {
          url: "https://download.se.com/files?p_Doc_Ref=Acti9_Catalogue_2017&p_File_Ext=.pdf",
          revision: "Version 2.0, May 2017",
          page: 14,
        },
        missingFields: [
          "regional-availability",
          "verified-protection-model-mapping",
        ],
        readiness: "inventory-and-diagram-only",
      };
    }),
  ),
);

// Acti9 2017, printed p. 52. Null cells are unavailable in this table.
const iidAcTable = [
  [2, 16, "A9R10216", null, null, null, null, null, null],
  [2, 25, "A9R10225", "A9R71225", null, "A9R74225", "A9R16225", null, null],
  [2, 40, null, "A9R71240", "A9R12240", "A9R74240", "A9R16240", null, null],
  [
    2,
    63,
    null,
    "A9R71263",
    "A9R12263",
    "A9R74263",
    "A9R16263",
    "A9R15263",
    null,
  ],
  [2, 80, null, "A9R11280", "A9R12280", "A9R14280", null, "A9R15280", null],
  [2, 100, null, "A9R11291", "A9R12291", "A9R14291", null, "A9R15291", null],
  [4, 25, null, "A9R71425", null, "A9R74425", "A9R16425", null, null],
  [
    4,
    40,
    null,
    "A9R71440",
    "A9R12440",
    "A9R74440",
    "A9R16440",
    "A9R15440",
    "A9R17440",
  ],
  [
    4,
    63,
    null,
    "A9R71463",
    "A9R12463",
    "A9R74463",
    "A9R16463",
    "A9R15463",
    "A9R17463",
  ],
  [
    4,
    80,
    null,
    "A9R11480",
    "A9R12480",
    "A9R14480",
    "A9R16480",
    "A9R15480",
    "A9R17480",
  ],
  [4, 100, null, "A9R11491", "A9R12491", "A9R14491", null, "A9R15491", null],
] as const;

// Printed p. 53: separate 230/400 V and 110/230 V tables.
const iidTypeATable = [
  [2, 16, "A9R20216"],
  [2, 25, "A9R20225", "A9R51225", null, "A9R54225"],
  [2, 40, null, "A9R51240", null, "A9R54240", null, "A9R25240"],
  [2, 63, null, "A9R51263", null, "A9R54263", null, "A9R25263"],
  [2, 100, null, "A9R21291", null, "A9R24291", null, "A9R25291"],
  [4, 25, null, "A9R51425", null, "A9R54425"],
  [4, 40, null, "A9R51440", "A9R22440", "A9R54440", "A9R26440", "A9R25440"],
  [4, 63, null, "A9R51463", "A9R22463", "A9R54463", "A9R26463", "A9R25463"],
  [4, 80, null, "A9R21480", null, "A9R24480", null, "A9R25480"],
  [4, 100, null, "A9R21491", null, "A9R24491", "A9R26491", "A9R25491"],
] as const;

const iidLowerVoltageTypeATable = [
  [2, 63, null, "A9R08263"],
  [4, 63, null, "A9R08463"],
] as const;

export const iidRccbs = [
  {
    table: iidAcTable,
    type: "AC",
    page: 52,
    voltage2P: [230, 240],
    voltage4P: [400, 415],
  },
  {
    table: iidTypeATable,
    type: "A",
    page: 53,
    voltage2P: [230, 240],
    voltage4P: [400, 415],
  },
  {
    table: iidLowerVoltageTypeATable,
    type: "A",
    page: 53,
    voltage2P: [110, 110],
    voltage4P: [230, 230],
  },
].flatMap(({ table, type, page, voltage2P, voltage4P }) =>
  table.flatMap(([poles, ratedCurrentA, ...codes]) =>
    codes.flatMap((model, column) => {
      if (!model) return [];
      const [ratedVoltageMinV, ratedVoltageMaxV] =
        poles === 2 ? voltage2P : voltage4P;
      return [
        {
          id: `schneider-electric:${model.toLowerCase()}`,
          manufacturer: "Schneider Electric",
          model,
          orderCode: model,
          category: "protection-devices" as const,
          function: "residual-current-circuit-breaker" as const,
          connection: "ac" as const,
          terminals: [
            ...Array.from({ length: poles - 1 }, (_, pole) =>
              ["top", "bottom"].map((side, index) => ({
                id: `pole-${pole + 1}-${side}`,
                group: String(pole * 2 + index + 1),
                interface: "ac-line",
                connector: "screw terminal",
              })),
            ).flat(),
            ...["top", "bottom"].map((side) => ({
              id: `neutral-${side}`,
              group: `N (${side})`,
              interface: "ac-neutral",
              connector: "screw terminal",
            })),
          ],
          ratings: {
            ratedCurrentA,
            poles,
            tripSensitivityMA: [10, 30, 100, 300, 500, 300, 500][column],
            selective: column >= 5,
          },
          conditions: {
            frequencyHz: [50, 60],
            ratedVoltageMinV,
            ratedVoltageMaxV,
            standard: "IEC/EN 61008-1",
            residualCurrentType: type,
          },
          modelMapping: null,
          source: {
            url: "https://download.se.com/files?p_Doc_Ref=Acti9_Catalogue_2017&p_File_Ext=.pdf",
            revision: "Version 2.0, May 2017",
            page,
          },
          missingFields: [
            "regional-availability",
            "verified-protection-model-mapping",
          ],
          readiness: "inventory-and-diagram-only",
        },
      ];
    }),
  ),
);

const iswTable = [
  ["A9S60120", 1, 20, 250],
  ["A9S60132", 1, 32, 250],
  ["A9S60220", 2, 20, 415],
  ["A9S60232", 2, 32, 415],
  ["A9S60320", 3, 20, 415],
  ["A9S60332", 3, 32, 415],
  ["A9S60420", 4, 20, 415],
  ["A9S60432", 4, 32, 415],
  ["A9S65140", 1, 40, 240],
  ["A9S65340", 3, 40, 415],
  ["A9S65363", 3, 63, 415],
  ["A9S65440", 4, 40, 415],
] as const;

export const iswSwitches = iswTable.map(
  ([model, poles, ratedCurrentA, voltageV]) => {
    const disconnector = ratedCurrentA >= 40;
    return {
      id: `schneider-electric:${model.toLowerCase()}`,
      manufacturer: "Schneider Electric",
      model,
      orderCode: model,
      category: "switching-and-transfer-equipment" as const,
      function: disconnector
        ? ("switch-disconnector" as const)
        : ("control-switch" as const),
      connection: "ac" as const,
      terminals: Array.from({ length: poles }, (_, pole) =>
        ["top", "bottom"].map((side, index) => ({
          id: `pole-${pole + 1}-${side}`,
          group: String(pole * 2 + index + 1),
          interface: "ac-line",
          connector: "screw terminal",
        })),
      ).flat(),
      ratings: { ratedCurrentA, poles, voltageV },
      conditions: { frequencyHz: [50, 60] },
      modelMapping: null,
      source: disconnector
        ? {
            url: "https://download.se.com/files?p_Doc_Ref=CA909006NL&p_File_Ext=.PDF",
            revision: "CA909006E, Version 1.0, 02/08/2017",
            page: 59,
          }
        : {
            url: "https://download.se.com/files?p_Doc_Ref=SE8863_Acti9_RTI&p_File_Ext=.PDF",
            revision: "SE8863 Acti9 Ready to Install",
            page: 7,
          },
      missingFields: [
        "regional-availability",
        "verified-switching-model-mapping",
      ],
      readiness: "inventory-and-diagram-only",
    };
  },
);

export const iemMeters = [
  "A9MEM2000",
  "A9MEM2000C",
  "A9MEM2010",
  "A9MEM2010C",
].map((model) => {
  const pulseOutput = model.startsWith("A9MEM2010");
  return {
    id: `schneider-electric:${model.toLowerCase()}`,
    manufacturer: "Schneider Electric",
    model,
    orderCode: model,
    category: "metering-and-power-quality" as const,
    function: "direct-energy-meter" as const,
    connection: "ac" as const,
    terminals: [
      {
        id: "pole-1-top",
        group: "L",
        interface: "ac-line",
        connector: "screw terminal",
      },
      {
        id: "pole-1-bottom",
        group: "L′",
        interface: "ac-line",
        connector: "screw terminal",
      },
      {
        id: "neutral-top",
        group: "N",
        interface: "ac-neutral",
        connector: "screw terminal",
      },
      {
        id: "neutral-bottom",
        group: "N′",
        interface: "ac-neutral",
        connector: "screw terminal",
      },
      ...(pulseOutput
        ? ["+", "−"].map((sign) => ({
            id: sign === "+" ? "pulse-positive" : "pulse-negative",
            group: `S0${sign}`,
            interface: "pulse-output",
            connector: "screw terminal",
          }))
        : []),
    ],
    ratings: {
      maxCurrentA: 40,
      voltageV: 230,
      voltageTolerancePercent: 20,
      accuracyClass: 1,
      pulsesPerKWh: pulseOutput ? 100 : null,
      pulseOutput: pulseOutput
        ? {
            voltageMinVdc: 5,
            voltageMaxVdc: 35,
            currentMinMa: 1,
            currentMaxMa: 20,
            pulseDurationMs: 120,
          }
        : null,
    },
    conditions: {
      frequencyHz: { min: 45, max: 65 },
      marketRestriction: model.endsWith("C") ? "China only" : null,
    },
    modelMapping: null,
    source: {
      url: "https://download.se.com/files?p_Doc_Ref=S1B45381&p_File_Name=S1B45381-03.pdf&p_enDocType=Instruction+sheet",
      revision: "S1B45381-03/1, September 2022",
      page: 2,
      supplemental: [
        {
          url: "https://download.se.com/files?p_Doc_Ref=S1B45381&p_File_Name=S1B45381-03.pdf&p_enDocType=Instruction+sheet",
          revision: "S1B45381-03/1, September 2022",
          page: 1,
        },
      ],
    },
    missingFields: ["verified-metering-model-mapping"],
    readiness: "inventory-and-diagram-only",
  };
});

export const iem205xMeters = ["A9MEM2050", "A9MEM2055"].map((model) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "metering-and-power-quality" as const,
  function: "direct-energy-meter" as const,
  connection: "ac" as const,
  terminals: (
    [
      ["1", "L in", "ac-line"],
      ["3", "L out", "ac-line"],
      ["4", "N in", "ac-neutral"],
      ["6", "N out", "ac-neutral"],
      ["20", "S0+", "pulse-output"],
      ["21", "S0−", "pulse-output"],
      ["23", "D1/+", "rs485"],
      ["24", "D0/−", "rs485"],
    ] as const
  ).map(([id, group, kind]) => ({
    id,
    group,
    interface: kind,
    connector: "screw terminal",
  })),
  ratings: {
    maxCurrentA: 45,
    voltageV: 230,
    accuracyClass: 1,
    pulsesPerKWh: null,
    pulseOutput: null,
  },
  conditions: {
    frequencyHz: [50, 60],
    communication: "RS-485 Modbus",
    tariffs: 2,
    marketRestriction: null,
  },
  modelMapping: null,
  source: {
    url: "https://download.se.com/files?p_Doc_Ref=PLSED309005EN_Web",
    revision: "PLSED309005EN_03 (2025-11-06)",
    page: 49,
    supplemental: [
      {
        url: "https://productinfo.se.com/iem2050_iem2055/iem2050_iem2055-user-manual/iEM2050_iEM2055%20User%20Manual/English/PHA6516400-06.pdf",
        revision: "PHA6516400-06",
        page: 10,
      },
    ],
  },
  missingFields: ["verified-metering-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

export const iem24xxMeters = (
  [
    ["A9MEM2435", "M-Bus", "m-bus"],
    ["A9MEM2455", "RS-485 Modbus", "rs485"],
    ["METSEEM2214", null, null],
  ] as const
).map(([model, communication, communicationInterface]) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "metering-and-power-quality" as const,
  function: "direct-energy-meter" as const,
  connection: "ac" as const,
  terminals: (
    [
      ["1", "L in", "ac-line"],
      ["3", "L out", "ac-line"],
      ["4", "N in", "ac-neutral"],
      ["6", "N out", "ac-neutral"],
      ...(communicationInterface
        ? ([
            ["10", "A", communicationInterface],
            ["11", "B", communicationInterface],
          ] as const)
        : []),
      ["18", "S0 forward +", "pulse-output"],
      ["19", "S0 forward −", "pulse-output"],
      ["20", "S0 reverse +", "pulse-output"],
      ["21", "S0 reverse −", "pulse-output"],
    ] as const
  ).map(([id, group, kind]) => ({
    id,
    group,
    interface: kind,
    connector: "screw terminal",
  })),
  ratings: {
    maxCurrentA: 100,
    voltageV: 230,
    accuracyClass: 1,
    pulsesPerKWh: null,
    pulseOutput: null,
  },
  conditions: {
    communication,
    tariffs: communication ? 2 : 1,
    marketRestriction: null,
  },
  modelMapping: null,
  source: {
    url: communication
      ? "https://download.se.com/files?p_Doc_Ref=PLSED309005EN_Web"
      : "https://api.rexel.fr/dam/media/content/1/73722897/8957737?format=DOCUMENTS",
    revision: communication
      ? "PLSED309005EN_03 (2025-11-06)"
      : "Schneider Electric JYT8368500-03",
    page: communication ? 49 : 1,
    supplemental: [
      {
        url: communication
          ? "https://www.productinfo.schneider-electric.com/iem2435_iem2455/iem2435-iem2455-user-manual/iEM2435%20/%20iEM2455%20User%20Manual/English/7EN02-0468-00.pdf"
          : "https://api.rexel.fr/dam/media/content/1/73722897/8957737?format=DOCUMENTS",
        revision: communication
          ? "7EN02-0468-00"
          : "Schneider Electric JYT8368500-03",
        page: communication ? 10 : 2,
      },
    ],
  },
  missingFields: ["verified-metering-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

// CA909006E p. 74: normally open contactors with documented terminal diagrams.
export const ictContactors = (
  [
    ["A9C20731", 1, 25, 8.5, 230, false],
    ["A9C22712", 2, 16, 6, 230, false],
    ["A9C20732", 2, 25, 8.5, 230, false],
    ["A9C20842", 2, 40, 15, 220, false],
    ["A9C20834", 4, 25, 8.5, 220, false],
    ["A9C21732", 2, 25, 8.5, 230, true],
    ["A9C21833", 3, 25, 8.5, 220, true],
    ["A9C21834", 4, 25, 8.5, 220, true],
  ] as const
).map(([model, poles, ac7aA, ac7bA, coilMinV, manualSelector]) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "switching-and-transfer-equipment" as const,
  function: "modular-contactor" as const,
  connection: "ac" as const,
  terminals: [
    ...Array.from({ length: poles }, (_, pole) =>
      ["top", "bottom"].map((side, index) => ({
        id: `pole-${pole + 1}-${side}`,
        group: String(pole * 2 + index + 1),
        interface: "ac-line",
        connector: "screw terminal",
      })),
    ).flat(),
    ...["A1", "A2"].map((group) => ({
      id: group.toLowerCase(),
      group,
      interface: "ac-coil",
      connector: "screw terminal",
    })),
  ],
  ratings: { poles, ac7aA, ac7bA, coilMinV, coilMaxV: 240, manualSelector },
  conditions: {
    contactState: "normally open",
    coilFrequencyHz: manualSelector ? [50, 60] : [50],
  },
  modelMapping: null,
  source: {
    url: "https://download.se.com/files?p_Doc_Ref=CA909006NL&p_File_Ext=.PDF",
    revision: "CA909006E, Version 1.0, 02/08/2017",
    page: 74,
  },
  missingFields: ["regional-availability", "verified-switching-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

export const rm17Relays = (
  [
    ["RM17TG00", 480, 1, 13, []],
    ["RM17TG20", 440, 2, 13, []],
    ["RM17TT00", 480, 1, 23, ["phase loss with voltage regeneration"]],
    ["RM17TA00", 480, 1, 23, ["asymmetry"]],
    ["RM17TU00", 480, 1, 23, ["undervoltage"]],
    ["RM17TE00", 480, 1, 23, ["asymmetry", "under/overvoltage window"]],
  ] as const
).map(
  ([model, voltageMaxV, changeoverContacts, page, additionalFunctions]) => ({
    id: `schneider-electric:${model.toLowerCase()}`,
    manufacturer: "Schneider Electric",
    model,
    orderCode: model,
    category: "monitoring-and-sensors" as const,
    function: "phase-monitoring-relay" as const,
    connection: "ac" as const,
    terminals: [
      ...["L1", "L2", "L3"].map((group) => ({
        id: group.toLowerCase(),
        group,
        interface: "ac-sense",
        connector: "screw terminal",
      })),
      ...Array.from({ length: changeoverContacts }, (_, contact) =>
        [
          [1, "common"],
          [2, "normally-closed"],
          [4, "normally-open"],
        ].map(([offset, kind]) => {
          const group = `${contact + 1}${offset}`;
          return {
            id: group,
            group,
            interface: `relay-${kind}`,
            connector: "screw terminal",
          };
        }),
      ).flat(),
    ],
    ratings: {
      voltageMinV: 208,
      voltageMaxV,
      changeoverContacts,
      catalogueContactCurrentA: 5,
    },
    conditions: {
      measurement: "three-phase AC",
      functions: ["phase sequence", "phase loss", ...additionalFunctions],
      terminalSourcePage: page === 23 ? 20 : 13,
    },
    modelMapping: null,
    source: {
      url: "https://download.se.com/files?p_Doc_Ref=DIA5ED2160501EN&p_File_name=DIA5ED2160501EN.pdf",
      revision: "DIA5ED2160501EN",
      page,
    },
    missingFields: [
      "verified-monitoring-model-mapping",
      "contact-current-by-load-category",
    ],
    readiness: "inventory-and-diagram-only",
  }),
);

// LIN2100, section B, p. B-2. Each single-pole block has one common node.
export const linergyDsBlocks = (
  [
    [
      "LGY112510",
      125,
      25,
      4.2,
      [
        [2, 9.5],
        [2, 7.5],
        [6, 5.8],
      ],
    ],
    [
      "LGY116013",
      160,
      36,
      8.4,
      [
        [2, 12],
        [3, 7.5],
        [8, 5.8],
      ],
    ],
    [
      "LGY125014",
      250,
      60,
      14.4,
      [
        [1, 15.3],
        [1, 10],
        [4, 6],
        [8, 7.5],
      ],
    ],
  ] as const
).map(([model, ratedCurrentA, ipkKA, icwKA, holes]) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "busbars-and-distribution-systems" as const,
  function: "single-pole-distribution-block" as const,
  connection: "ac" as const,
  terminals: holes.flatMap(([count, diameterMm], row) =>
    Array.from({ length: count }, (_, index) => ({
      id: `hole-${row + 1}-${index + 1}`,
      group: "pole-1",
      interface: "ac-line",
      connector: `Ø ${diameterMm} mm screw terminal`,
    })),
  ),
  ratings: { ratedCurrentA, poles: 1, ipkKA, icwKA },
  conditions: { icwDurationSeconds: 1, icwStandard: "IEC/EN 60947-7-1" },
  modelMapping: null,
  source: {
    url: "https://download.se.com/files?p_Doc_Ref=LVYED213001EN&p_File_name=LVYED213001EN_V7.0_Linergy_Catalog.pdf",
    revision: "LIN2100, Version 9.0, 25/09/2026",
    page: 2,
    pageLabel: "B-2",
  },
  missingFields: ["verified-distribution-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

export const linergyDsFourPoleBlocks = [
  {
    id: "schneider-electric:lgy410028",
    manufacturer: "Schneider Electric",
    model: "LGY410028",
    orderCode: "LGY410028",
    category: "busbars-and-distribution-systems" as const,
    function: "four-pole-distribution-block" as const,
    connection: "ac" as const,
    terminals: Array.from({ length: 4 }, (_, index) =>
      Array.from({ length: 7 }, (_, hole) => ({
        id: `pole-${index + 1}-hole-${hole + 1}`,
        group: `pole-${index + 1}`,
        interface: "distribution-pole",
        connector: `Ø ${hole < 2 ? 7.5 : 5.5} mm screw terminal`,
      })),
    ).flat(),
    ratings: { ratedCurrentA: 100, poles: 4, ipkKA: 24, icwKA: 3 },
    conditions: { icwDurationSeconds: 1, icwStandard: "IEC/EN 60947-7-1" },
    modelMapping: null,
    source: linergyDsBlocks[0].source,
    missingFields: [
      "verified-distribution-model-mapping",
      "distribution-pole-phase-assignment",
    ],
    readiness: "inventory-and-diagram-only",
  },
  ...(
    [
      [
        "LGY412548",
        26,
        125,
        4.2,
        [
          [9, 1],
          [7.5, 7],
          [6.5, 4],
        ],
      ],
      [
        "LGY412560",
        28,
        125,
        4.2,
        [
          [9.5, 1],
          [8.5, 3],
          [6.5, 11],
        ],
      ],
      [
        "LGY416048",
        36,
        160,
        8.4,
        [
          [12, 1],
          [9, 3],
          [7.5, 8],
        ],
      ],
    ] as const
  ).map(([model, ipkKA, ratedCurrentA, icwKA, holeSizes]) => {
    const diameters = holeSizes.flatMap(([diameter, count]) =>
      Array.from({ length: count }, () => diameter),
    );
    return {
      id: `schneider-electric:${model.toLowerCase()}`,
      manufacturer: "Schneider Electric",
      model,
      orderCode: model,
      category: "busbars-and-distribution-systems" as const,
      function: "four-pole-distribution-block" as const,
      connection: "ac" as const,
      terminals: Array.from({ length: 4 }, (_, index) =>
        diameters.map((diameter, hole) => ({
          id: `pole-${index + 1}-hole-${hole + 1}`,
          group: `pole-${index + 1}`,
          interface: "distribution-pole",
          connector: `Ø ${diameter} mm screw terminal`,
        })),
      ).flat(),
      ratings: { ratedCurrentA, poles: 4, ipkKA, icwKA },
      conditions: { icwDurationSeconds: 1, icwStandard: "IEC/EN 60947-7-1" },
      modelMapping: null,
      source: { ...linergyDsBlocks[0].source, page: 3, pageLabel: "B-3" },
      missingFields: [
        "verified-distribution-model-mapping",
        "distribution-pole-phase-assignment",
      ],
      readiness: "inventory-and-diagram-only",
    };
  }),
];

export const linergyNeutralBars = (
  [
    [
      "LGYN1007",
      100,
      [
        [7.5, 2],
        [5.5, 5],
      ],
    ],
    [
      "LGYN12512",
      125,
      [
        [9, 1],
        [7.5, 7],
        [6.5, 4],
      ],
    ],
    [
      "LGYN12515",
      125,
      [
        [9.5, 1],
        [8.5, 3],
        [6.5, 11],
      ],
    ],
  ] as const
).map(([model, ratedCurrentA, holeSizes]) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "busbars-and-distribution-systems" as const,
  function: "neutral-terminal-strip" as const,
  connection: "ac" as const,
  terminals: holeSizes
    .flatMap(([diameter, count]) =>
      Array.from({ length: count }, () => diameter),
    )
    .map((diameter, index) => ({
      id: `neutral-hole-${index + 1}`,
      group: "neutral",
      interface: "ac-neutral",
      connector: `Ø ${diameter} mm screw terminal`,
    })),
  ratings: { ratedCurrentA, poles: 1 },
  modelMapping: null,
  source: { ...linergyDsBlocks[0].source, page: 3, pageLabel: "B-3" },
  missingFields: ["verified-distribution-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

export const linergyEarthBars = (
  [
    ["LVS04200", 450, 40],
    ["LVS04201", 450, 0],
    ["LVS04202", 200, 20],
  ] as const
).map(([model, lengthMm, jumpers]) => ({
  id: `schneider-electric:${model.toLowerCase()}`,
  manufacturer: "Schneider Electric",
  model,
  orderCode: model,
  category: "earthing-and-bonding-equipment" as const,
  function: "protective-earth-bar" as const,
  connection: "bond" as const,
  terminals: [
    {
      id: "main",
      group: "pe",
      interface: "protective-bond",
      connector: "16–35 mm² terminal",
    },
    ...Array.from({ length: jumpers }, (_, index) => ({
      id: `jumper-${index + 1}`,
      group: "pe",
      interface: "protective-bond",
      connector: "2.5–16 mm² jumper",
    })),
  ],
  ratings: { lengthMm, jumpers, icwKA: 9 },
  conditions: { icwDurationSeconds: 0.5, icwBasis: "rms" },
  modelMapping: null,
  source: {
    url: "https://download.se.com/files?p_Doc_Ref=DESW025EN&p_File_name=DESW025EN_V19_PrismaSeT+G_Catalog.pdf",
    revision: "150E5300, Version 21.0, 29/09/2026",
    page: 22,
    pageLabel: "D-22",
  },
  missingFields: ["verified-bonding-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

export const phoenixPtPeTerminals = (
  [
    [
      "PT 1,5/S-PE",
      "3208139",
      1.5,
      6,
      "2026-11-09",
      "en-de/products/ground-terminal-pt-15-s-pe-3208139",
    ],
    [
      "PT 2,5-PE",
      "3209536",
      2.5,
      6,
      "2026-06-04",
      "en-us/products/ground-terminal-block-pt-25-pe-3209536",
    ],
    [
      "PT 4-PE",
      "3211766",
      4,
      8,
      "2026-11-10",
      "en-de/products/ground-terminal-pt-4-pe-3211766",
    ],
    [
      "PT 6-PE",
      "3211822",
      6,
      8,
      "2026-11-06",
      "en-gb/products/ground-terminal-block-pt-6-pe-3211822",
    ],
    [
      "PT 10-PE",
      "3212131",
      10,
      8,
      "2026-11-05",
      "en-pc/products/ground-modular-terminal-block-pt-10-pe-3212131",
    ],
    [
      "PT 2,5/S-QUATTRO-PE",
      "3211025",
      2.5,
      6,
      "2026-05-23",
      "en-us/products/ground-terminal-block-pt-25s-quattro-pe-3211025",
      4,
    ],
    [
      "PT 2,5-QUATTRO-PE",
      "3209594",
      2.5,
      8,
      "2026-10-13",
      "en-de/products/ground-terminal-pt-25-quattro-pe-3209594",
      4,
    ],
  ] as const
).map(
  ([
    model,
    orderCode,
    crossSectionMm2,
    ratedSurgeKV,
    date,
    path,
    clampCount = 2,
  ]) => ({
    id: `phoenix-contact:${orderCode}`,
    manufacturer: "Phoenix Contact",
    model,
    orderCode,
    category: "earthing-and-bonding-equipment" as const,
    function: "protective-earth-terminal-block" as const,
    connection: "bond" as const,
    terminals: [
      ...Array.from({ length: clampCount }, (_, index) => ({
        id: `clamp-${index + 1}`,
        group: "pe",
        interface: "protective-bond",
        connector: "push-in clamp",
      })),
      {
        id: "rail-foot",
        group: "pe",
        interface: "protective-bond",
        connector: "conductive DIN-rail foot",
      },
    ],
    ratings: { crossSectionMm2, ratedSurgeKV },
    conditions: { connectionStandard: "IEC 60947-7-2" },
    modelMapping: null,
    source: {
      url: `https://www.phoenixcontact.com/${path}?type=pdf`,
      revision: `Phoenix Contact article data sheet (${date})`,
      page: 2,
    },
    missingFields: ["verified-bonding-model-mapping"],
    readiness: "inventory-and-diagram-only",
  }),
);

// Phaseo selection table, single-secondary ABL6TS columns B–E.
const abl6Ratings = [
  [25, "02"],
  [40, "04"],
  [63, "06"],
  [100, "10"],
  [160, "16"],
  [250, "25"],
  [400, "40"],
  [630, "63"],
  [1000, "100"],
  [1600, "160"],
  [2500, "250"],
] as const;
const phaseoCatalogue = {
  url: "https://iportal.se.com/Contents/docs/TRANSFORMERS%20PHASEO%20ABT7%2C%20ABL6%20-%20230%20V%20TO%20400%20V%20-%2025%20VA%20TO%202500%20VA.PDF",
  revision: "Phaseo ABT7/ABL6 transformer catalogue",
};
const phaseoPrimary = ["400", "230", "-15", "0", "+15"].map(
  (marking, index) => ({
    id: `primary-${index + 1}`,
    group: `primary ${marking} V`,
    interface: "transformer-primary",
    connector: "screw terminal",
  }),
);

export const abl6Transformers = (
  [
    ["J", 12],
    ["B", 24],
    ["G", 115],
    ["U", 230],
  ] as const
).flatMap(([suffix, secondaryV]) =>
  abl6Ratings
    .slice(0, suffix === "J" ? 6 : abl6Ratings.length)
    .map(([apparentVA, code]) => {
      const model = `ABL6TS${code}${suffix}`;
      return {
        id: `schneider-electric:${model.toLowerCase()}`,
        manufacturer: "Schneider Electric",
        model,
        orderCode: model,
        category: "transformers" as const,
        function: "single-phase-control-transformer" as const,
        connection: "ac" as const,
        terminals: [
          ...phaseoPrimary,
          ...[String(secondaryV), "0"].map((marking, index) => ({
            id: `secondary-${index + 1}`,
            group: `secondary ${marking} V`,
            interface: "transformer-secondary",
            connector: "screw terminal",
          })),
        ],
        ratings: { apparentVA, primaryV: [230, 400], secondaryV },
        conditions: {
          frequencyHz: [50, 60],
          ambientRatingC: 50,
          primaryTapAdjustmentV: 15,
        },
        modelMapping: null,
        source: {
          ...phaseoCatalogue,
          page: 10,
        },
        missingFields: [
          "regional-availability",
          "verified-transformer-model-mapping",
          "model-specific-bonding-terminal-review",
        ],
        readiness: "inventory-and-diagram-only",
      };
    }),
);

export const abt7pduTransformers = (
  [
    ["B", 24],
    ["G", 115],
  ] as const
).flatMap(([suffix, secondaryV]) =>
  [
    ...abl6Ratings.slice(suffix === "B" ? 1 : 0, 6),
    [320, "32"] as const,
    ...abl6Ratings.slice(6),
  ].map(([apparentVA, code]) => {
    const model = `ABT7PDU${code.padStart(3, "0")}${suffix}`;
    return {
      id: `schneider-electric:${model.toLowerCase()}`,
      manufacturer: "Schneider Electric",
      model,
      orderCode: model,
      category: "transformers" as const,
      function: "single-phase-control-transformer" as const,
      connection: "ac" as const,
      terminals: [
        ...phaseoPrimary,
        ...[1, 2].flatMap((winding) =>
          ["start", "end"].map((end) => ({
            id: `secondary-${winding}-${end}`,
            group: `secondary ${winding} ${end}`,
            interface: "transformer-secondary",
            connector: "secondary winding connection",
          })),
        ),
      ],
      ratings: {
        apparentVA,
        primaryV: [230, 400],
        secondaryV,
        secondaryWindings: 2,
      },
      conditions: {
        frequencyHz: [50, 60],
        primaryTapAdjustmentV: 15,
        jumperPlacement: apparentVA <= 320 ? "internal" : "external",
      },
      modelMapping: null,
      source: { ...phaseoCatalogue, page: 11 },
      missingFields: [
        "regional-availability",
        "verified-transformer-model-mapping",
        "model-specific-bonding-terminal-review",
      ],
      readiness: "inventory-and-diagram-only",
    };
  }),
);

export const victronAgmSuperCycle = (
  [
    ["BAT412015081", 13, 14, 15, "M5"],
    ["BAT412025081", 22, 24, 25, "M5"],
    ["BAT412038081", 34, 36, 38, "M5"],
    ["BAT412060082", 52, 56, 60, "M6"],
    ["BAT412110081", 82, 90, 100, "M6"],
    ["BAT412112081", 105, 114, 125, "M8"],
    ["BAT412117081", 145, 153, 170, "M8"],
    ["BAT412123081", 200, 210, 230, "M8"],
  ] as const
).map(([model, c5Ah, c10Ah, c20Ah, insert]) => ({
  id: `victron-energy:${model.toLowerCase()}`,
  manufacturer: "Victron Energy",
  model,
  orderCode: model,
  category: "batteries-and-storage-systems" as const,
  function: "agm-storage-battery" as const,
  connection: "dc-storage" as const,
  terminals: ["positive", "negative"].map((polarity) => ({
    id: polarity,
    group: `dc-${polarity}`,
    interface: `battery-${polarity}`,
    connector: `${insert} insert`,
  })),
  ratings: { nominalV: 12, c5Ah, c10Ah, c20Ah },
  conditions: { dischargeCutoffV: 10.8, chemistry: "AGM lead-acid" },
  modelMapping: null,
  source: {
    url: "https://www.victronenergy.com/upload/documents/Datasheet-AGM-Super-Cycle-battery-EN.pdf",
    revision: "AGM Super Cycle specifications, BAT412060082 table variant",
    page: 1,
  },
  missingFields: ["verified-storage-model-mapping"],
  readiness: "inventory-and-diagram-only",
}));

const victronGelSource = {
  url: "https://www.victronenergy.com/upload/documents/Datasheet-GEL-and-AGM-Batteries-EN.pdf",
  revision: "GEL and AGM Batteries EN, 265 Ah BAT412126101 table",
};

export const victronGelDeepCycle = (
  [
    ["BAT412550104", 60, 229, 138, 227, 20, 250, 70],
    ["BAT412800104", 90, 350, 167, 183, 26, 360, 120],
    ["BAT412101104", 110, 330, 171, 220, 33, 450, 150],
    ["BAT412121104", 130, 410, 176, 227, 38, 500, 180],
    ["BAT412151104", 165, 485, 172, 240, 48, 550, 200],
    ["BAT412201104", 220, 522, 238, 240, 66, 600, 220],
    ["BAT412126101", 265, 520, 268, 223, 75, 650, 250],
  ] as const
).map(
  ([
    model,
    c20Ah,
    lengthMm,
    widthMm,
    heightMm,
    massKg,
    ccaA,
    reserveMinutes,
  ]) => ({
    id: `victron-energy:${model.toLowerCase()}`,
    manufacturer: "Victron Energy",
    model,
    orderCode: model,
    category: "batteries-and-storage-systems" as const,
    function: "gel-storage-battery" as const,
    connection: "dc-storage" as const,
    terminals: ["positive", "negative"].map((polarity) => ({
      id: polarity,
      group: `dc-${polarity}`,
      interface: `battery-${polarity}`,
      connector: "copper terminal",
    })),
    ratings: {
      nominalV: 12,
      c20Ah,
      lengthMm,
      widthMm,
      heightMm,
      massKg,
      ccaA,
      reserveMinutes,
    },
    conditions: {
      capacityTemperatureC: 25,
      ccaTemperatureF: 0,
      reserveTemperatureF: 80,
      chemistry: "flat-plate GEL lead-acid",
      dischargeCutoffV: 10.8,
    },
    modelMapping: {
      nominalV: 12,
      c20Ah,
      dischargeCutoffV: 10.8,
    },
    source: {
      ...victronGelSource,
      page: 4,
      supplemental: [{ ...victronGelSource, page: 1 }],
    },
    missingFields: ["verified-storage-model-mapping"],
    readiness: "storage-series-nameplate-only",
  }),
);

export const apcSmvUps = (
  [
    ["SMV750CAI", 750, 525, "IEC C14", 3],
    ["SMV1000CAI", 1000, 700, "IEC C14", 3],
    ["SMV1500CAI", 1500, 1050, "IEC C14", 3],
    ["SMV2000CAI", 2000, 1400, "IEC C14", 4],
    ["SMV3000CAI", 3000, 2100, "IEC C20", 4],
  ] as const
).map(([model, outputVA, outputW, inlet, page]) => ({
  id: `apc:${model.toLowerCase()}`,
  manufacturer: "APC by Schneider Electric",
  model,
  orderCode: model,
  category: "ups-and-backup-systems" as const,
  function: "line-interactive-ups" as const,
  connection: "ac" as const,
  terminals: [
    {
      id: "ac-input",
      group: "mains input",
      interface: "ups-ac-input",
      connector: inlet,
    },
    ...Array.from({ length: 6 }, (_, i) => ({
      id: `outlet-${i + 1}`,
      group: "battery-backed AC output",
      interface: "ups-ac-output",
      connector: "IEC C13",
    })),
  ],
  ratings: { outputVA, outputW, inputNominalV: 230, outputNominalV: 230 },
  conditions: {
    inputFrequencyHz: [50, 60],
    typicalTransferTimeMs: [2, 6],
    batteryModeWaveform: "sine wave",
  },
  modelMapping: null,
  source: {
    url: "https://download.se.com/files?p_Doc_Ref=SPD_JVAN-BCEQ6P_EN",
    revision: "SPD_JVAN-BCEQ6P_EN, August 2024",
    page,
  },
  missingFields: [
    "verified-ups-model-mapping",
    "battery-and-dry-contact-pinouts",
  ],
  readiness: "inventory-and-diagram-only",
}));

// The manufacturer's article-number key defines the DC voltage and outlet suffix.
const veDirect230Rows = (
  [
    [250, "1251", 250, 200, "10"],
    [375, "1371", 375, 300, "10"],
    [500, "1501", 450, 380, "10"],
    [800, "1801", 800, 650, "10"],
    [1200, "2121", 1150, 1000, "10"],
    [1600, "2161", 1450, 1300, "00"],
  ] as const
).map(([size, code, continuousW25C, continuousW40C, revisionCode]) => ({
  size,
  continuousW25C,
  continuousW40C,
  variants: [
    "IEC-320",
    "Schuko (CEE 7/4)",
    "AU/NZ (AS/NZS 3112)",
    "UK (BS 1363)",
  ].map((outlet, index) => ({
    outlet,
    code: `${code}${index + 1}${revisionCode}`,
  })),
}));

const veDirect120Rows = (
  [
    [250, 250, 200, "1250500", "1250510"],
    [375, 375, 300, "1370500", "1370510"],
    [500, 460, 380, "1500500", "1500510"],
    [800, 800, 650, "1800520", "1800530"],
    [1200, 1200, 1100, "2122520", "2122530"],
    [1600, 1500, 1350, "2161500", "2161510"],
  ] as const
).map(([size, continuousW25C, continuousW40C, nema, gfci]) => ({
  size,
  continuousW25C,
  continuousW40C,
  variants: [
    { outlet: "NEMA 5-15R", code: nema },
    { outlet: "GFCI", code: gfci },
  ],
}));

function veDirectRecords(
  rows: typeof veDirect230Rows | typeof veDirect120Rows,
  outputNominalV: 120 | 230,
) {
  return rows.flatMap(({ size, continuousW25C, continuousW40C, variants }) =>
    variants.flatMap(({ outlet, code }) =>
      ([12, 24, 48] as const).map((inputNominalV) => {
        const model = `PIN${inputNominalV}${code}`;
        return {
          id: `victron-energy:${model.toLowerCase()}`,
          manufacturer: "Victron Energy",
          model,
          orderCode: model,
          category: "inverters-and-conversion-equipment" as const,
          function: "standalone-dc-ac-inverter" as const,
          connection: "dc-ac" as const,
          terminals: [
            {
              id: "dc-positive",
              group: "DC +",
              interface: "inverter-dc-input",
              connector: "screw terminal",
            },
            {
              id: "dc-negative",
              group: "DC −",
              interface: "inverter-dc-input",
              connector: "screw terminal",
            },
            {
              id: "ac-outlet",
              group: "AC output",
              interface: "inverter-ac-output",
              connector: outlet,
            },
          ],
          ratings: {
            size,
            inputNominalV,
            outputNominalV,
            continuousW25C,
            continuousW40C,
          },
          conditions: {
            outputFrequencyHz: outputNominalV === 120 ? [60] : [50, 60],
            inputRangeV: { 12: [9.2, 17], 24: [18.4, 34], 48: [36.8, 62] }[
              inputNominalV
            ],
          },
          modelMapping: null,
          source:
            outputNominalV === 120
              ? {
                  url: "https://www.victronenergy.com/upload/documents/Datasheet-Inverter-VE.Direct-250W-1600W-120V-EN-.pdf",
                  revision:
                    "VE.Direct 120 V datasheet, PINxx1250500 article generation",
                  page: 2,
                }
              : {
                  url: "https://www.victronenergy.com/upload/documents/Datasheet-Inverter-VE.Direct-250W-1600W-230V-EN.pdf",
                  revision:
                    "VE.Direct 230 V datasheet, PINxx1251X10 article generation",
                  page: 2,
                },
          missingFields: [
            "regional-availability",
            "verified-inverter-model-mapping",
          ],
          readiness: "inventory-and-diagram-only",
        };
      }),
    ),
  );
}

export const victronVeDirect230 = veDirectRecords(veDirect230Rows, 230);
export const victronVeDirect120 = veDirectRecords(veDirect120Rows, 120);

export const evlinkHomeStations = ["S", "A"].flatMap((series) =>
  (
    [
      ["03", 3.7, 16, 1],
      ["07", 7.4, 32, 1],
      ["11", 11, 16, 3],
    ] as const
  ).flatMap(([code, powerKW, ratedCurrentA, phases]) =>
    ["N2", "NC"].map((outlet) => {
      const model = `EVH4${series}${code}${outlet}`;
      const supply = phases === 3 ? ["L1", "L2", "L3", "N"] : ["L1", "N"];
      return {
        id: `schneider-electric:${model.toLowerCase()}`,
        manufacturer: "Schneider Electric",
        model,
        orderCode: model,
        category: "ev-charging-equipment" as const,
        function: "ac-ev-charging-station" as const,
        connection: "ac" as const,
        terminals: [
          ...supply.map((group) => ({
            id: group.toLowerCase(),
            group,
            interface: "evse-ac-input",
            connector: "ring terminal",
          })),
          {
            id: "pe",
            group: "PE",
            interface: "evse-protective-earth",
            connector: "ring terminal",
          },
          {
            id: "vehicle",
            group: "Vehicle",
            interface: "evse-type-2",
            connector: outlet === "N2" ? "Type 2 socket" : "Type 2 cable (5 m)",
          },
        ],
        ratings: { powerKW, ratedCurrentA, phases, rdcDdMilliamp: 6 },
        conditions: {
          series: series === "S" ? "EVlink Home" : "EVlink Home Smart",
        },
        modelMapping: null,
        source: {
          url: "https://download.se.com/files?p_Doc_Ref=GEX4292700_EN&p_File_Name=FBC_GEX4292700-01_EN_V9_HD.pdf&p_enDocType=Instruction+sheet",
          revision: "GEX4292700-03_EN (08/2023)",
          page: 5,
          pageLabel: "4–5, 8–9",
        },
        missingFields: ["verified-evse-model-mapping"],
        readiness: "inventory-and-diagram-only",
      };
    }),
  ),
);

// Schneider DIA2ED2160311EN compact drive selection table, 200–240 V.
const altivar320Rows = [
  ["U02M2C", 0.18, 1.5],
  ["U04M2C", 0.37, 3.3],
  ["U06M2C", 0.55, 3.7],
  ["U07M2C", 0.75, 4.8],
  ["U11M2C", 1.1, 6.9],
  ["U15M2C", 1.5, 8],
  ["U22M2C", 2.2, 11],
  ["U02M3C", 0.18, 1.5],
  ["U04M3C", 0.37, 3.3],
  ["U06M3C", 0.55, 3.7],
  ["U07M3C", 0.75, 4.8],
  ["U11M3C", 1.1, 6.9],
  ["U15M3C", 1.5, 8],
  ["U22M3C", 2.2, 11],
  ["U30M3C", 3, 13.7],
  ["U40M3C", 4, 17.5],
  ["U55M3C", 5.5, 27.5],
  ["U75M3C", 7.5, 33],
  ["D11M3C", 11, 54],
  ["D15M3C", 15, 66],
] as const;

export const altivar320CompactDrives = altivar320Rows.map(
  ([suffix, motorKW, continuousOutputA]) => {
    const model = `ATV320${suffix}`;
    const singlePhase = suffix.endsWith("M2C");
    const supply = singlePhase ? ["R/L1", "S/L2/N"] : ["R/L1", "S/L2", "T/L3"];
    const terminals = [
      ...supply.map((group) => ({ group, interface: "drive-ac-input" })),
      ...["U/T1", "V/T2", "W/T3"].map((group) => ({
        group,
        interface: "drive-motor-output",
      })),
      { group: "PE", interface: "drive-protective-earth" },
    ].map(({ group, interface: terminalInterface }) => ({
      id: group.toLowerCase().replaceAll("/", "-"),
      group,
      interface: terminalInterface,
      connector: "power terminal",
    }));
    return {
      id: `schneider-electric:${model.toLowerCase()}`,
      manufacturer: "Schneider Electric",
      model,
      orderCode: model,
      category: "drives-and-starting-equipment" as const,
      function: "variable-speed-drive" as const,
      connection: "ac-ac" as const,
      terminals,
      ratings: {
        motorKW,
        continuousOutputA,
        supplyMinV: 200,
        supplyMaxV: 240,
        supplyPhases: singlePhase ? 1 : 3,
      },
      conditions: {
        supplyFrequencyHz: [50, 60],
        nominalSwitchingFrequencyKHz: 4,
        integratedEmcFilter: singlePhase,
      },
      modelMapping: null,
      source: {
        url: "https://download.se.com/files?filename=Catalog&p_Doc_Ref=DIA2ED2160311EN",
        revision: "DIA2ED2160311EN",
        page: 16,
        supplemental: [
          {
            url: "https://download.se.com/files?p_Doc_Ref=NVE41289&p_File_Name=ATV320_Installation_manual_EN_NVE41289_09.pdf&p_enDocType=User+guide",
            revision: "NVE41289.09 (04/2025)",
            page: 144,
          },
        ],
      },
      missingFields: [
        "drive-auxiliary-terminals",
        "verified-drive-model-mapping",
      ],
      readiness: "inventory-and-diagram-only",
    };
  },
);

// LAPP's listed article codes, from the manufacturer variant table.
const olflexClassic110Rows = [
  ["1119003", "3G0,5", 3, true, 0.5, 0.201, 6],
  ["1119004", "4G0,5", 4, true, 0.5, 0.224, 6],
  ["1119005", "5G0,5", 5, true, 0.5, 0.244, 6],
  ["1119007", "7G0,5", 7, true, 0.5, 0.264, 6],
  ["1119010", "10G0,5", 10, true, 0.5, 0.339, 6],
  ["1119012", "12G0,5", 12, true, 0.5, 0.35, 6],
  ["1119014", "14G0,5", 14, true, 0.5, 0.374, 6],
  ["1119018", "18G0,5", 18, true, 0.5, 0.413, 6],
  ["1119021", "21G0,5", 21, true, 0.5, 0.461, 6],
  ["1119025", "25G0,5", 25, true, 0.5, 0.488, 6],
  ["1119030", "30G0,5", 30, true, 0.5, 0.524, 6],
  ["1119035", "35G0,5", 35, true, 0.5, 0.571, 6],
  ["1119040", "40G0,5", 40, true, 0.5, 0.606, 6],
  ["1119052", "52G0,5", 52, true, 0.5, 0.681, 6],
  ["1119061", "61G0,5", 61, true, 0.5, 0.728, 6],
  ["1119065", "65G0,5", 65, true, 0.5, 0.772, 6],
  ["1119080", "80G0,5", 80, true, 0.5, 0.831, 6],
  ["1119100", "100G0,5", 100, true, 0.5, 0.929, 6],
  ["1119103", "3G0,75", 3, true, 0.75, 0.224, 6],
  ["1119104", "4G0,75", 4, true, 0.75, 0.244, 6],
  ["1119105", "5G0,75", 5, true, 0.75, 0.264, 6],
  ["1119107", "7G0,75", 7, true, 0.75, 0.287, 6],
  ["1119109", "9G0,75", 9, true, 0.75, 0.37, 6],
  ["1119110", "10G0,75", 10, true, 0.75, 0.378, 6],
  ["1119112", "12G0,75", 12, true, 0.75, 0.39, 6],
  ["1119115", "15G0,75", 15, true, 0.75, 0.429, 6],
  ["1119116", "16G0,75", 16, true, 0.75, 0.437, 6],
  ["1119117", "15X0,75", 15, false, 0.75, 0.429, 6],
  ["1119118", "18G0,75", 18, true, 0.75, 0.461, 6],
  ["1119121", "21G0,75", 21, true, 0.75, 0.512, 6],
  ["1119125", "25G0,75", 25, true, 0.75, 0.543, 7],
  ["1119126", "26G0,75", 26, true, 0.75, 0.559, 7],
  ["1119134", "34G0,75", 34, true, 0.75, 0.626, 7],
  ["1119141", "41G0,75", 41, true, 0.75, 0.685, 7],
  ["1119150", "50G0,75", 50, true, 0.75, 0.756, 7],
  ["1119151", "51G0,75", 51, true, 0.75, 0.756, 7],
  ["1119161", "61G0,75", 61, true, 0.75, 0.807, 7],
  ["1119165", "65G0,75", 65, true, 0.75, 0.858, 7],
  ["1119180", "80G0,75", 80, true, 0.75, 0.929, 7],
  ["1119200", "100G0,75", 100, true, 0.75, 1.039, 7],
  ["1119203", "3G1", 3, true, 1, 0.236, 7],
  ["1119204", "4G1", 4, true, 1, 0.256, 7],
  ["1119205", "5G1", 5, true, 1, 0.28, 7],
  ["1119206", "6G1", 6, true, 1, 0.315, 7],
  ["1119207", "7G1", 7, true, 1, 0.315, 7],
  ["1119208", "8G1", 8, true, 1, 0.374, 7],
  ["1119209", "9G1", 9, true, 1, 0.394, 7],
  ["1119210", "10G1", 10, true, 1, 0.402, 7],
  ["1119212", "12G1", 12, true, 1, 0.413, 7],
  ["1119214", "14G1", 14, true, 1, 0.441, 7],
  ["1119216", "16G1", 16, true, 1, 0.465, 7],
  ["1119218", "18G1", 18, true, 1, 0.5, 7],
  ["1119220", "20G1", 20, true, 1, 0.528, 7],
  ["1119225", "25G1", 25, true, 1, 0.579, 7],
  ["1119226", "26G1", 26, true, 1, 0.594, 7],
  ["1119234", "34G1", 34, true, 1, 0.673, 7],
  ["1119236", "36G1", 36, true, 1, 0.685, 7],
  ["1119241", "41G1", 41, true, 1, 0.74, 7],
  ["1119250", "50G1", 50, true, 1, 0.811, 7],
  ["1119256", "56G1", 56, true, 1, 0.843, 7],
  ["1119261", "61G1", 61, true, 1, 0.87, 8],
  ["1119265", "65G1", 65, true, 1, 0.929, 8],
  ["1119280", "80G1", 80, true, 1, 0.996, 8],
  ["1119300", "100G1", 100, true, 1, 1.114, 8],
  ["1119303", "3G1,5", 3, true, 1.5, 0.264, 8],
  ["1119304", "4G1,5", 4, true, 1.5, 0.283, 8],
  ["1119305", "5G1,5", 5, true, 1.5, 0.319, 8],
  ["1119306", "6G1,5", 6, true, 1.5, 0.35, 8],
  ["1119307", "7G1,5", 7, true, 1.5, 0.35, 8],
  ["1119308", "8G1,5", 8, true, 1.5, 0.417, 8],
  ["1119309", "9G1,5", 9, true, 1.5, 0.449, 8],
  ["1119310", "10G1,5", 10, true, 1.5, 0.457, 8],
  ["1119311", "11G1,5", 11, true, 1.5, 0.457, 8],
  ["1119312", "12G1,5", 12, true, 1.5, 0.472, 8],
  ["1119313", "8X1,5", 8, false, 1.5, 0.417, 8],
  ["1119314", "14G1,5", 14, true, 1.5, 0.5, 8],
  ["1119316", "16G1,5", 16, true, 1.5, 0.528, 8],
  ["1119318", "18G1,5", 18, true, 1.5, 0.567, 8],
  ["1119321", "21G1,5", 21, true, 1.5, 0.618, 8],
  ["1119325", "25G1,5", 25, true, 1.5, 0.665, 8],
  ["1119326", "26G1,5", 26, true, 1.5, 0.681, 8],
  ["1119332", "32G1,5", 32, true, 1.5, 0.736, 8],
  ["1119334", "34G1,5", 34, true, 1.5, 0.764, 8],
  ["1119341", "41G1,5", 41, true, 1.5, 0.839, 8],
  ["1119350", "50G1,5", 50, true, 1.5, 0.925, 8],
  ["1119361", "61G1,5", 61, true, 1.5, 0.992, 8],
  ["1119365", "65G1,5", 65, true, 1.5, 1.051, 8],
  ["1119403", "3G2,5", 3, true, 2.5, 0.319, 8],
  ["1119404", "4G2,5", 4, true, 2.5, 0.35, 8],
  ["1119405", "5G2,5", 5, true, 2.5, 0.394, 8],
  ["1119407", "7G2,5", 7, true, 2.5, 0.437, 9],
  ["1119412", "12G2,5", 12, true, 2.5, 0.583, 9],
  ["1119414", "14G2,5", 14, true, 2.5, 0.622, 9],
  ["1119418", "18G2,5", 18, true, 2.5, 0.701, 9],
  ["1119425", "25G2,5", 25, true, 2.5, 0.819, 9],
  ["1119434", "34G2,5", 34, true, 2.5, 0.961, 9],
  ["1119450", "50G2,5", 50, true, 2.5, 1.157, 9],
  ["1119503", "3G4", 3, true, 4, 0.39, 9],
  ["1119504", "4G4", 4, true, 4, 0.425, 9],
  ["1119505", "5G4", 5, true, 4, 0.476, 9],
  ["1119507", "7G4", 7, true, 4, 0.528, 9],
  ["1119511", "11G4", 11, true, 4, 0.693, 9],
  ["1119512", "12G4", 12, true, 4, 0.713, 9],
  ["1119603", "3G6", 3, true, 6, 0.461, 9],
  ["1119604", "4G6", 4, true, 6, 0.512, 9],
  ["1119605", "5G6", 5, true, 6, 0.571, 9],
  ["1119607", "7G6", 7, true, 6, 0.63, 9],
  ["1119613", "3G10", 3, true, 10, 0.575, 9],
  ["1119614", "4G10", 4, true, 10, 0.638, 9],
  ["1119615", "5G10", 5, true, 10, 0.713, 9],
  ["1119617", "7G10", 7, true, 10, 0.787, 9],
  ["1119624", "4G16", 4, true, 16, 0.74, 9],
  ["1119625", "5G16", 5, true, 16, 0.835, 9],
  ["1119627", "7G16", 7, true, 16, 0.921, 9],
  ["1119634", "4G25", 4, true, 25, 0.925, 9],
  ["1119635", "5G25", 5, true, 25, 1.039, 9],
  ["1119636", "7G25", 7, true, 25, 1.146, 9],
  ["1119644", "4G35", 4, true, 35, 1.039, 9],
  ["1119645", "5G35", 5, true, 35, 1.165, 9],
  ["1119752", "2X0,5", 2, false, 0.5, 0.189, 9],
  ["1119753", "3X0,5", 3, false, 0.5, 0.201, 10],
  ["1119754", "4X0,5", 4, false, 0.5, 0.224, 10],
  ["1119755", "5X0,5", 5, false, 0.5, 0.244, 10],
  ["1119757", "7X0,5", 7, false, 0.5, 0.264, 10],
  ["1119802", "2X0,75", 2, false, 0.75, 0.213, 10],
  ["1119803", "3X0,75", 3, false, 0.75, 0.224, 10],
  ["1119804", "4X0,75", 4, false, 0.75, 0.244, 10],
  ["1119805", "5X0,75", 5, false, 0.75, 0.264, 10],
  ["1119807", "7X0,75", 7, false, 0.75, 0.287, 10],
  ["1119812", "12X0,75", 12, false, 0.75, 0.39, 10],
  ["1119852", "2X1", 2, false, 1, 0.224, 10],
  ["1119853", "3X1", 3, false, 1, 0.236, 10],
  ["1119854", "4X1", 4, false, 1, 0.256, 10],
  ["1119855", "5X1", 5, false, 1, 0.28, 10],
  ["1119857", "7X1", 7, false, 1, 0.315, 10],
  ["1119862", "12X1", 12, false, 1, 0.413, 10],
  ["1119870", "20X1", 20, false, 1, 0.528, 10],
  ["1119902", "2X1,5", 2, false, 1.5, 0.248, 10],
  ["1119903", "3X1,5", 3, false, 1.5, 0.264, 10],
  ["1119904", "4X1,5", 4, false, 1.5, 0.283, 10],
  ["1119905", "5X1,5", 5, false, 1.5, 0.319, 10],
  ["1119907", "7X1,5", 7, false, 1.5, 0.35, 10],
  ["1119952", "2X2,5", 2, false, 2.5, 0.295, 10],
] as const;

export const olflexClassic110Cables = olflexClassic110Rows.map(
  ([
    orderCode,
    designation,
    coreCount,
    hasPe,
    crossSectionMm2,
    outerDiameterIn,
    page,
  ]) => {
    // Each physical core has two ends in the same conductive node group.
    const conductors = [
      ...Array.from({ length: coreCount - Number(hasPe) }, (_, index) =>
        String(index + 1),
      ),
      ...(hasPe ? ["PE"] : []),
    ];
    return {
      id: `lapp:${orderCode}`,
      manufacturer: "LAPP",
      model: `ÖLFLEX CLASSIC 110 ${designation}`,
      orderCode,
      category: "cables-and-conductors" as const,
      function: "multicore-control-cable" as const,
      connection: "passive" as const,
      terminals: conductors.flatMap((group) =>
        ["a", "b"].map((end) => ({
          id: `${end}-${group.toLowerCase()}`,
          group,
          interface: group === "PE" ? "cable-pe-core" : "cable-numbered-core",
          connector: "conductor end",
        })),
      ),
      ratings: {
        coreCount,
        crossSectionMm2,
        outerDiameterIn,
        hasPe,
        nominalU0V: 300,
        nominalUV: 500,
        coreToCoreTestVAc: 4000,
      },
      conditions: { electricalReferenceTemperatureC: 20 },
      modelMapping: null,
      source: {
        url: "https://api-shop.lapp.com/occ/v2/us/products/export/specification-sheet-file/1119110?curr=USD&lang=en_US",
        revision: "LAPP article information (2026-11-23)",
        page,
        supplemental: [
          {
            url: "https://dam-media.lapp.com/8/890/89092/e1ef96b290e041bbaf3de1e47b051875.pdf",
            revision: "DB1119752EN v12 (2023-03-03)",
            page: 1,
          },
        ],
      },
      missingFields: [
        "cable-ampacity-and-impedance",
        "verified-cable-model-mapping",
      ],
      readiness: "inventory-and-diagram-only",
    };
  },
);

const olflexClassic110CySource =
  "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-numbered-cores/oelflex-classic-110-cy.html?format=pdf";

// Article table columns include the physical PDF page for each row.
const olflexClassic110CyRows = [
  ["1135628", 5, "G", 35, 33.2, 1901, 2710, 3],
  ["1135752", 2, "X", 0.5, 7, 41, 75, 3],
  ["1135003", 3, "G", 0.5, 7.3, 45.5, 83, 3],
  ["1135753", 3, "X", 0.5, 7.3, 45.5, 83, 3],
  ["1135004", 4, "G", 0.5, 7.9, 55, 99, 3],
  ["1135754", 4, "X", 0.5, 7.9, 55, 99, 3],
  ["1135005", 5, "G", 0.5, 8.4, 66, 112, 3],
  ["1135755", 5, "X", 0.5, 8.4, 66, 112, 3],
  ["1135007", 7, "G", 0.5, 8.9, 80.5, 132, 3],
  ["1135757", 7, "X", 0.5, 8.9, 80.5, 132, 3],
  ["1135012", 12, "G", 0.5, 11.3, 138.5, 202, 3],
  ["1135762", 12, "X", 0.5, 11.3, 138.5, 202, 3],
  ["1135018", 18, "G", 0.5, 13.3, 156.4, 289, 3],
  ["1135025", 25, "G", 0.5, 15.2, 250, 378, 3],
  ["1135030", 30, "G", 0.5, 16.1, 297, 429, 3],
  ["1135040", 40, "G", 0.5, 18.2, 343, 542, 3],
  ["1135802", 2, "X", 0.75, 7.4, 46, 86, 3],
  ["1135103", 3, "G", 0.75, 7.9, 57.9, 100, 3],
  ["1135803", 3, "X", 0.75, 7.9, 57.9, 100, 3],
  ["1135104", 4, "G", 0.75, 8.4, 64, 115, 3],
  ["1135804", 4, "X", 0.75, 8.4, 64, 115, 3],
  ["1135105", 5, "G", 0.75, 8.9, 77.4, 130, 3],
  ["1135805", 5, "X", 0.75, 8.9, 77.4, 130, 3],
  ["1135107", 7, "G", 0.75, 9.7, 102, 161, 3],
  ["1135807", 7, "X", 0.75, 9.7, 102, 161, 3],
  ["1135112", 12, "G", 0.75, 12.3, 177, 247, 3],
  ["1135812", 12, "X", 0.75, 12.3, 177, 247, 3],
  ["1135118", 18, "G", 0.75, 14.5, 243, 356, 3],
  ["1135818", 18, "X", 0.75, 14.5, 243, 356, 3],
  ["1135125", 25, "G", 0.75, 16.6, 307.3, 465, 3],
  ["1135134", 34, "G", 0.75, 18.9, 323.2, 601, 3],
  ["1135840", 40, "X", 0.75, 20.5, 369.4, 734, 3],
  ["1135141", 41, "G", 0.75, 20.6, 488, 728, 3],
  ["1135852", 2, "X", 1, 7.9, 56, 98, 4],
  ["1135203", 3, "G", 1, 8.2, 65.3, 111, 4],
  ["1135853", 3, "X", 1, 8.2, 65.3, 111, 4],
  ["1135204", 4, "G", 1, 8.7, 78.1, 130, 4],
  ["1135854", 4, "X", 1, 8.7, 78.1, 130, 4],
  ["1135205", 5, "G", 1, 9.5, 89.4, 153, 4],
  ["1135207", 7, "G", 1, 10.2, 113.3, 185, 4],
  ["1135212", 12, "G", 1, 13.3, 188.1, 307, 4],
  ["1135216", 16, "G", 1, 14.6, 216, 390, 4],
  ["1135218", 18, "G", 1, 15.5, 286, 418, 4],
  ["1135225", 25, "G", 1, 17.5, 388.5, 544, 4],
  ["1135234", 34, "G", 1, 20.3, 505, 738, 4],
  ["1135241", 41, "G", 1, 22, 578, 864, 4],
  ["1135250", 50, "G", 1, 23.8, 688, 1011, 4],
  ["1135902", 2, "X", 1.5, 8.5, 65, 117, 4],
  ["1135303", 3, "G", 1.5, 8.9, 83, 136, 4],
  ["1135903", 3, "X", 1.5, 8.9, 83, 136, 4],
  ["1135304", 4, "G", 1.5, 9.6, 100, 163, 4],
  ["1135904", 4, "X", 1.5, 9.6, 100, 163, 4],
  ["1135305", 5, "G", 1.5, 10.3, 125, 188, 4],
  ["1135905", 5, "X", 1.5, 10.3, 125, 188, 4],
  ["1135307", 7, "G", 1.5, 11.3, 149, 237, 4],
  ["1135907", 7, "X", 1.5, 11.3, 149, 237, 4],
  ["1135312", 12, "G", 1.5, 14.8, 280, 393, 4],
  ["1135318", 18, "G", 1.5, 17.2, 389, 538, 4],
  ["1135325", 25, "G", 1.5, 20.1, 535, 745, 4],
  ["1135334", 34, "G", 1.5, 22.8, 702, 964, 4],
  ["1135341", 41, "G", 1.5, 24.7, 844.6, 1123, 4],
  ["1135350", 50, "G", 1.5, 27.1, 1006, 1372, 4],
  ["1135402", 2, "X", 2.5, 9.9, 112, 165, 4],
  ["1135403", 3, "G", 2.5, 10.3, 146, 192, 4],
  ["1135404", 4, "G", 2.5, 11.3, 167, 233, 4],
  ["1135405", 5, "G", 2.5, 12.6, 200, 283, 4],
  ["1135407", 7, "G", 2.5, 13.9, 288, 371, 4],
  ["1135412", 12, "G", 2.5, 17.6, 477.3, 585, 5],
  ["1135502", 2, "X", 4, 11.4, 120, 247, 5],
  ["1135504", 4, "G", 4, 13.4, 237, 347, 5],
  ["1135505", 5, "G", 4, 14.7, 280, 413, 5],
  ["1135602", 2, "X", 6, 13.6, 180, 353, 5],
  ["1135604", 4, "G", 6, 15.8, 318, 485, 5],
  ["1135605", 5, "G", 6, 17.3, 441, 702, 5],
  ["1135607", 7, "G", 6, 18.8, 530, 950, 5],
  ["1135702", 2, "X", 10, 16.4, 256, 492, 5],
  ["1135615", 3, "G", 10, 17.4, 362.4, 507, 5],
  ["1135614", 4, "G", 10, 19, 518, 735, 5],
  ["1135616", 5, "G", 10, 21.3, 595, 847, 5],
  ["1135617", 7, "G", 10, 23.2, 796, 1039, 5],
  ["1135622", 2, "X", 16, 18.6, 390, 698, 5],
  ["1135624", 4, "G", 16, 22.2, 804, 1395, 5],
  ["1135623", 5, "G", 16, 24.4, 935, 1440, 5],
  ["1135626", 4, "G", 25, 26.9, 1161, 1730, 5],
  ["1135627", 5, "G", 25, 30, 1400, 2090, 5],
  ["1135625", 4, "G", 35, 30.2, 1543, 2210, 5],
] as const;

type MetricLappRow =
  | (typeof olflexClassic110CyRows)[number]
  | (typeof olflexClassic110CyBlackRows)[number]
  | (typeof olflexClassic135ChRows)[number]
  | (typeof olflexClassic135ChBlackRows)[number]
  | (typeof olflexClassic100750Rows)[number]
  | (typeof olflexClassic100500Rows)[number]
  | (typeof olflexClassic110BlackRows)[number]
  | (typeof olflexClassic110HRows)[number]
  | (typeof olflexClassic110ChRows)[number]
  | (typeof olflexClassic115CyRows)[number]
  | (typeof olflexClassic130HRows)[number]
  | (typeof olflexClassic400PRows)[number]
  | (typeof olflexClassic400PDesinaRows)[number]
  | (typeof olflexClassic415CpRows)[number]
  | (typeof olflex440PRows)[number];

function metricLappCables(
  rows: readonly MetricLappRow[],
  family: {
    family: string;
    url: string;
    revision?: string;
    nominalU0V: number;
    nominalUV: number;
    shielded: boolean;
    numberedCores?: boolean;
    technicalPages?: readonly number[];
    coreToShieldTestVoltageV?: number;
    testVoltageV?: number;
  },
) {
  const revision = family.revision ?? "LAPP PN 0456 / 02_03.16 (2025-07-14)";
  const numberedCores = family.numberedCores ?? family.shielded;
  return rows.map(
    ([
      orderCode,
      coreCount,
      designation,
      crossSectionMm2,
      outerDiameterMm,
      copperKgPerKm,
      weightKgPerKm,
      page,
    ]) => {
      const hasPe = designation === "G";
      const conductors = [
        ...Array.from({ length: coreCount - Number(hasPe) }, (_, index) =>
          String(index + 1),
        ),
        ...(hasPe ? ["PE"] : []),
        ...(family.shielded ? ["Shield"] : []),
      ];
      return {
        id: `lapp:${orderCode}`,
        manufacturer: "LAPP",
        model: `${family.family} ${coreCount}${designation}${crossSectionMm2}`,
        orderCode,
        category: "cables-and-conductors" as const,
        function: "multicore-control-cable" as const,
        connection: "passive" as const,
        terminals: conductors.flatMap((group) =>
          ["a", "b"].map((end) => ({
            id: `${end}-${group.toLowerCase()}`,
            group,
            interface:
              group === "Shield"
                ? "cable-shield"
                : group === "PE"
                  ? "cable-pe-core"
                  : numberedCores
                    ? "cable-numbered-core"
                    : "cable-core",
            connector: group === "Shield" ? "braid end" : "conductor end",
          })),
        ),
        ratings: {
          coreCount,
          hasPe,
          crossSectionMm2,
          outerDiameterMm,
          copperKgPerKm,
          weightKgPerKm,
          nominalU0V: family.nominalU0V,
          nominalUV: family.nominalUV,
          testVoltageV: family.testVoltageV ?? 4000,
          ...(family.coreToShieldTestVoltageV === undefined
            ? {}
            : {
                coreToShieldTestVoltageV: family.coreToShieldTestVoltageV,
              }),
        },
        conditions: family.shielded
          ? { shield: "tinned-copper braid" }
          : { coreIdentification: numberedCores ? "numbered" : "colour-coded" },
        modelMapping: null,
        source: {
          url: family.url,
          revision,
          page,
          supplemental: (family.technicalPages ?? [2]).map((page) => ({
            url: family.url,
            revision,
            page,
          })),
        },
        missingFields: [
          "cable-ampacity-and-impedance",
          "verified-cable-model-mapping",
          ...(numberedCores ? [] : ["article-core-colours"]),
        ],
        readiness: "inventory-and-diagram-only",
      };
    },
  );
}

export const olflexClassic110CyCables = metricLappCables(
  olflexClassic110CyRows,
  {
    family: "ÖLFLEX CLASSIC 110 CY",
    url: olflexClassic110CySource,
    nominalU0V: 300,
    nominalUV: 500,
    shielded: true,
  },
);

const olflexClassic100750Rows = [
  ["0010086", 2, "X", 2.5, 8.9, 48, 128, 3],
  ["0010087", 3, "G", 2.5, 9.6, 72, 162, 3],
  ["00100933", 3, "X", 2.5, 9.6, 72, 162, 3],
  ["00100883", 4, "G", 2.5, 10.7, 96, 203, 3],
  ["00100893", 5, "G", 2.5, 11.8, 120, 242, 3],
  ["0010091", 7, "G", 2.5, 13.1, 168, 321, 3],
  ["0010092", 8, "G", 2.5, 15.8, 192, 385, 3],
  ["0010100", 2, "X", 4, 10.4, 76.8, 187, 3],
  ["0010210", 3, "G", 4, 11.2, 115.2, 244, 3],
  ["00101013", 4, "G", 4, 12.5, 154, 297, 3],
  ["00101023", 5, "G", 4, 13.7, 192, 355, 3],
  ["0010103", 7, "G", 4, 15.2, 269, 471, 3],
  ["0010105", 3, "G", 6, 12.6, 173, 318, 3],
  ["00101063", 4, "G", 6, 13.8, 230, 394, 3],
  ["00101073", 5, "G", 6, 15.6, 288, 489, 3],
  ["0010108", 7, "G", 6, 17.3, 403, 651, 3],
  ["0010301", 3, "G", 10, 15.9, 288, 516, 3],
  ["00101093", 4, "G", 10, 17.6, 384, 650, 3],
  ["00101103", 5, "G", 10, 19.7, 480, 792, 3],
  ["0010111", 7, "G", 10, 21.7, 672, 1058, 3],
  ["0010302", 3, "G", 16, 18.3, 461, 728, 3],
  ["00101123", 4, "G", 16, 20.4, 614, 1087, 3],
  ["00101133", 5, "G", 16, 22.8, 768, 1118, 3],
  ["0010303", 3, "G", 25, 23, 720, 1388, 3],
  ["00101153", 4, "G", 25, 25.4, 960, 1582, 3],
  ["00101163", 5, "G", 25, 28.5, 1200, 1771, 3],
  ["0010304", 3, "G", 35, 25.6, 1008, 1766, 3],
  ["00101173", 4, "G", 35, 28.5, 1344, 2106, 3],
  ["00101183", 5, "G", 35, 31.9, 1680, 2635, 3],
  ["0010305", 3, "G", 50, 31, 1440, 2556, 3],
  ["00101193", 4, "G", 50, 34.5, 1920, 2943, 3],
  ["00103133", 5, "G", 50, 38.6, 2400, 3936, 3],
  ["0010306", 3, "G", 70, 35.3, 2016, 3182, 3],
  ["00101203", 4, "G", 70, 39.4, 2688, 4092, 4],
  ["00103143", 5, "G", 70, 44.1, 3360, 4800, 4],
  ["0010307", 3, "G", 95, 41.3, 2736, 4675, 4],
  ["00101213", 4, "G", 95, 45.8, 3648, 5290, 4],
  ["00103153", 5, "G", 95, 51.6, 4560, 5600, 4],
  ["0010308", 3, "G", 120, 47.6, 3456, 5626, 4],
  ["00103093", 4, "G", 120, 53.1, 4608, 6994, 4],
  ["00103113", 4, "G", 150, 57.4, 5760, 7500, 4],
  ["00103123", 4, "G", 185, 62.8, 7104, 8300, 4],
] as const;

export const olflexClassic100750Cables = metricLappCables(
  olflexClassic100750Rows,
  {
    family: "ÖLFLEX CLASSIC 100 450/750 V",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-coloured-cores/oelflex-classic-100-450750-v.html?format=pdf",
    nominalU0V: 450,
    nominalUV: 750,
    shielded: false,
  },
);

const olflexClassic100500Rows = [
  ["00100004", 2, "X", 0.5, 4.8, 9.6, 35, 3],
  ["00100014", 3, "G", 0.5, 5.1, 14.4, 42, 3],
  ["00101224", 3, "X", 0.5, 5.1, 14.4, 42, 3],
  ["00100024", 4, "G", 0.5, 5.7, 19.2, 54, 3],
  ["00101234", 4, "X", 0.5, 5.7, 19.2, 54, 3],
  ["00100034", 5, "G", 0.5, 6.2, 24, 63, 3],
  ["00101244", 5, "X", 0.5, 6.2, 24, 63, 3],
  ["0010004", 6, "G", 0.5, 6.7, 28.8, 73, 3],
  ["0010005", 7, "G", 0.5, 6.7, 33.6, 81, 3],
  ["0010006", 8, "G", 0.5, 8, 38.4, 97, 3],
  ["0010007", 10, "G", 0.5, 8.6, 48, 116, 3],
  ["0010008", 12, "G", 0.5, 8.9, 58, 133, 3],
  ["0010009", 14, "G", 0.5, 9.5, 67, 151, 3],
  ["0010010", 16, "G", 0.5, 10, 76, 169, 3],
  ["0010011", 21, "G", 0.5, 11.7, 99, 223, 3],
  ["0010012", 24, "G", 0.5, 12.4, 114, 254, 3],
  ["0010016", 40, "G", 0.5, 15.4, 192, 404, 3],
  ["00100214", 2, "X", 0.75, 5.4, 14.4, 45, 3],
  ["00100224", 3, "G", 0.75, 5.7, 21.6, 55, 3],
  ["00101254", 3, "X", 0.75, 5.7, 21.6, 55, 3],
  ["00100234", 4, "G", 0.75, 6.2, 28.8, 66, 3],
  ["00101264", 4, "X", 0.75, 6.2, 28.8, 66, 3],
  ["00100244", 5, "G", 0.75, 6.7, 36, 79, 3],
  ["00101274", 5, "X", 0.75, 6.7, 36, 79, 3],
  ["0010025", 6, "G", 0.75, 7.3, 43.3, 104, 3],
  ["0010026", 7, "G", 0.75, 7.3, 50.4, 109, 3],
  ["0010027", 8, "G", 0.75, 8.8, 56, 123, 3],
  ["0010028", 9, "G", 0.75, 9.4, 63, 144, 3],
  ["0010029", 10, "G", 0.75, 9.6, 72, 153, 3],
  ["0010030", 12, "G", 0.75, 9.9, 86.4, 176, 3],
  ["0010031", 15, "G", 0.75, 10.9, 108, 211, 3],
  ["0010032", 18, "G", 0.75, 11.7, 129.6, 268, 3],
  ["0010033", 21, "G", 0.75, 13, 151, 293, 3],
  ["0010034", 25, "G", 0.75, 13.8, 180, 374, 4],
  ["0010036", 40, "G", 0.75, 17.3, 288, 571, 4],
  ["0010037", 50, "G", 0.75, 19.2, 360, 698, 4],
  ["00100414", 2, "X", 1, 5.7, 19.2, 53, 4],
  ["00100424", 3, "G", 1, 6, 28.8, 65, 4],
  ["00102034", 3, "X", 1, 6, 28.8, 65, 4],
  ["00100434", 4, "G", 1, 6.5, 38.4, 79, 4],
  ["00102044", 4, "X", 1, 6.5, 38.4, 79, 4],
  ["00100444", 5, "G", 1, 7.1, 48, 94, 4],
  ["00102054", 5, "X", 1, 7.1, 48, 94, 4],
  ["0010045", 6, "G", 1, 8, 58, 124, 4],
  ["0010046", 7, "G", 1, 8, 67, 131, 4],
  ["0010047", 8, "G", 1, 9.5, 77, 146, 4],
  ["0010049", 10, "G", 1, 10.2, 96, 183, 4],
  ["0010050", 12, "G", 1, 10.5, 115, 215, 4],
  ["0010052", 16, "G", 1, 11.8, 154, 282, 4],
  ["0010053", 18, "G", 1, 12.7, 173, 315, 4],
  ["0010054", 20, "G", 1, 13.4, 192, 350, 4],
  ["0010056", 25, "G", 1, 14.7, 240, 449, 4],
  ["00100634", 2, "X", 1.5, 6.3, 28.8, 68, 4],
  ["00100644", 3, "G", 1.5, 6.7, 43.2, 84, 4],
  ["00101284", 3, "X", 1.5, 6.7, 43.2, 84, 4],
  ["00100654", 4, "G", 1.5, 7.2, 57.6, 104, 4],
  ["00101294", 4, "X", 1.5, 7.2, 57.6, 104, 4],
  ["00100664", 5, "G", 1.5, 8.1, 72, 128, 4],
  ["00101304", 5, "X", 1.5, 8.1, 72, 128, 4],
  ["0010068", 7, "G", 1.5, 8.9, 101, 166, 4],
  ["0010069", 8, "G", 1.5, 10.6, 115, 205, 4],
  ["0010071", 12, "G", 1.5, 12, 173, 307, 4],
  ["0010072", 14, "G", 1.5, 12.7, 202, 349, 4],
  ["0010074", 18, "G", 1.5, 14.4, 259, 465, 4],
  ["0010076", 25, "G", 1.5, 16.9, 360, 655, 4],
  ["1120800", 2, "X", 2.5, 7.5, 48, 100, 4],
  ["1120801", 3, "G", 2.5, 8.1, 72, 132, 4],
  ["1120802", 4, "G", 2.5, 8.9, 96, 163, 5],
  ["1120803", 5, "G", 2.5, 10, 120, 200, 5],
  ["1120804", 7, "G", 2.5, 11.1, 168, 267, 5],
  ["1120805", 2, "X", 4, 9.2, 77, 160, 5],
  ["1120806", 3, "G", 4, 9.9, 115.2, 201, 5],
  ["1120807", 4, "G", 4, 10.8, 153.6, 263, 5],
  ["1120808", 5, "G", 4, 12.1, 192, 315, 5],
  ["1120809", 7, "G", 4, 13.4, 269, 407, 5],
  ["1120810", 3, "G", 6, 11.7, 174, 289, 5],
  ["1120811", 4, "G", 6, 13, 230, 352, 5],
  ["1120812", 5, "G", 6, 14.5, 288, 470, 5],
  ["1120813", 7, "G", 6, 16, 403, 600, 5],
  ["1120814", 3, "G", 10, 14.6, 288, 466, 5],
  ["1120815", 4, "G", 10, 16.2, 384, 590, 5],
  ["1120816", 5, "G", 10, 18.1, 480, 722, 5],
  ["1120817", 3, "G", 16, 17, 460.8, 720, 5],
  ["1120818", 4, "G", 16, 18.8, 614.4, 1067, 5],
  ["1120819", 5, "G", 16, 21.2, 768, 1370, 5],
  ["1120820", 3, "G", 25, 21, 720, 1250, 5],
  ["1120821", 4, "G", 25, 23.5, 960, 1582, 5],
  ["1120822", 5, "G", 25, 26.4, 1200, 1998, 5],
  ["1120823", 3, "G", 35, 23.7, 1008, 1700, 5],
  ["1120824", 4, "G", 35, 26.4, 1344, 2106, 5],
  ["1120825", 5, "G", 35, 29.6, 1680, 2635, 5],
  ["1120826", 3, "G", 50, 29.1, 1440, 2200, 5],
  ["1120827", 4, "G", 50, 32.4, 1920, 2800, 5],
  ["1120828", 5, "G", 50, 36.5, 2400, 3600, 5],
] as const;

export const olflexClassic100500Cables = metricLappCables(
  olflexClassic100500Rows,
  {
    family: "ÖLFLEX CLASSIC 100 300/500 V",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-coloured-cores/oelflex-classic-100-300500-v.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-25)",
    nominalU0V: 300,
    nominalUV: 500,
    shielded: false,
  },
);

const olflexClassic110BlackRows = [
  ["1120232", 2, "X", 0.75, 8.3, 14.4, 81, 3],
  ["1120233", 3, "G", 0.75, 8.7, 21.6, 93, 3],
  ["1120234", 3, "X", 0.75, 8.7, 21.6, 93, 3],
  ["1120235", 4, "G", 0.75, 9.2, 29, 108, 3],
  ["1120237", 5, "G", 0.75, 9.9, 36, 126, 3],
  ["1120241", 7, "G", 0.75, 10.7, 51, 162, 3],
  ["1120248", 12, "G", 0.75, 13.4, 86, 236, 3],
  ["1120251", 18, "G", 0.75, 15.4, 130, 334, 3],
  ["1120259", 41, "G", 0.75, 21.6, 296, 713, 3],
  ["1120266", 2, "X", 1, 8.6, 19.2, 98, 3],
  ["1120267", 3, "G", 1, 9, 29, 112, 3],
  ["1120268", 3, "X", 1, 9, 29, 112, 3],
  ["1120269", 4, "G", 1, 9.6, 38.4, 131, 3],
  ["1120270", 4, "X", 1, 9.6, 38.4, 131, 3],
  ["1120271", 5, "G", 1, 10.4, 48, 152, 3],
  ["1120274", 7, "G", 1, 11.1, 67, 196, 3],
  ["1120280", 12, "G", 1, 14, 116, 286, 3],
  ["1120284", 18, "G", 1, 16.1, 173, 419, 3],
  ["1120290", 25, "G", 1, 18.6, 240, 572, 3],
  ["1120294", 34, "G", 1, 21.3, 326, 764, 3],
  ["1120298", 41, "G", 1, 23.2, 394, 891, 3],
  ["1120306", 2, "X", 1.5, 9.6, 29, 123, 3],
  ["1120307", 3, "G", 1.5, 10.1, 43, 165, 3],
  ["1120308", 3, "X", 1.5, 10.1, 43, 144, 3],
  ["1120309", 4, "G", 1.5, 10.8, 58, 170, 3],
  ["1120311", 5, "G", 1.5, 11.7, 72, 199, 3],
  ["1120314", 7, "G", 1.5, 12.6, 101, 261, 3],
  ["1120320", 12, "G", 1.5, 16.1, 173, 399, 3],
  ["1120322", 14, "G", 1.5, 17, 202, 448, 3],
  ["1120324", 18, "G", 1.5, 18.8, 259, 547, 3],
  ["1120328", 25, "G", 1.5, 21.7, 360, 770, 3],
  ["1120330", 34, "G", 1.5, 24.9, 490, 996, 3],
  ["1120333", 50, "G", 1.5, 29.8, 720, 1427, 3],
  ["1120339", 2, "X", 2.5, 10.8, 48, 147, 4],
  ["1120340", 3, "G", 2.5, 11.3, 72, 182, 4],
  ["1120342", 4, "G", 2.5, 12.2, 96, 225, 4],
  ["1120343", 4, "X", 2.5, 12.2, 96, 225, 4],
  ["1120344", 5, "G", 2.5, 13.3, 120, 266, 4],
  ["1120346", 7, "G", 2.5, 14.4, 168, 354, 4],
  ["1120349", 12, "G", 2.5, 18.7, 288, 540, 4],
  ["1120350", 14, "G", 2.5, 19.8, 336, 613, 4],
  ["1120351", 18, "G", 2.5, 22, 432, 788, 4],
  ["1120353", 25, "G", 2.5, 25.8, 600, 1094, 4],
  ["1120360", 4, "G", 4, 13.8, 154, 324, 4],
  ["1120361", 5, "G", 4, 15.1, 192, 385, 4],
  ["1120362", 7, "G", 4, 16.4, 269, 513, 4],
  ["1120366", 4, "G", 6, 15.1, 230, 442, 4],
  ["1120367", 5, "G", 6, 16.8, 288, 526, 4],
  ["1120368", 7, "G", 6, 18.2, 403, 705, 4],
  ["1120370", 4, "G", 10, 18.7, 384, 707, 4],
  ["1120371", 5, "G", 10, 20.7, 480, 881, 4],
  ["1120374", 4, "G", 16, 21.3, 614, 1100, 4],
  ["1120375", 5, "G", 16, 23.6, 768, 1350, 4],
  ["1120376", 7, "G", 16, 26.2, 1075, 1800, 4],
  ["1120378", 4, "G", 25, 26.2, 960, 1600, 4],
  ["1120379", 5, "G", 25, 29, 1200, 2050, 4],
  ["1120382", 4, "G", 35, 29.1, 1344, 2400, 4],
  ["1120383", 5, "G", 35, 32.5, 1680, 2900, 4],
  ["1120385", 4, "G", 50, 35.6, 1920, 3400, 4],
  ["1120387", 4, "G", 70, 40.7, 2688, 5050, 4],
  ["1120389", 4, "G", 95, 46.8, 3648, 6010, 4],
  ["1120390", 4, "G", 120, 53.5, 4608, 7500, 4],
] as const;

export const olflexClassic110BlackCables = metricLappCables(
  olflexClassic110BlackRows,
  {
    family: "ÖLFLEX CLASSIC 110 BLACK 0.6/1 kV",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-numbered-cores/oelflex-classic-110-black-061-kv.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-25)",
    nominalU0V: 600,
    nominalUV: 1000,
    shielded: false,
    numberedCores: true,
  },
);

const olflexClassic110HRows = [
  ["10019900", 2, "X", 0.5, 5.1, 9.6, 41, 4],
  ["10019901", 3, "G", 0.5, 5.4, 14.4, 49, 4],
  ["10019902", 3, "X", 0.5, 5.4, 14.4, 49, 4],
  ["10019903", 4, "G", 0.5, 5.8, 19.2, 58, 4],
  ["10019904", 4, "X", 0.5, 5.8, 19.2, 58, 4],
  ["10019905", 5, "G", 0.5, 6.3, 24, 69, 4],
  ["10019906", 7, "G", 0.5, 6.9, 33.6, 87, 4],
  ["10019907", 12, "G", 0.5, 9.1, 57.6, 141, 4],
  ["10019910", 2, "X", 0.75, 5.5, 14.4, 51, 4],
  ["10019911", 3, "G", 0.75, 5.8, 21.6, 61, 4],
  ["10019912", 3, "X", 0.75, 5.8, 21.6, 61, 4],
  ["10019913", 4, "G", 0.75, 6.3, 28.8, 73, 4],
  ["10019914", 4, "X", 0.75, 6.3, 28.8, 73, 4],
  ["10019915", 5, "G", 0.75, 6.9, 36, 87, 4],
  ["10019916", 5, "X", 0.75, 6.9, 36, 87, 4],
  ["10019917", 7, "G", 0.75, 7.5, 50.4, 111, 4],
  ["10019918", 7, "X", 0.75, 7.5, 50.4, 111, 4],
  ["10019919", 9, "G", 0.75, 9.6, 64.8, 150, 4],
  ["10019920", 12, "G", 0.75, 10.1, 86.4, 186, 4],
  ["10019921", 18, "G", 0.75, 12, 129.6, 265, 4],
  ["10019922", 25, "G", 0.75, 14.1, 180, 365, 4],
  ["10019960", 2, "X", 1, 5.8, 19.2, 59, 4],
  ["10019961", 3, "G", 1, 6.1, 28.8, 72, 4],
  ["10019962", 3, "X", 1, 6.1, 28.8, 72, 4],
  ["10019963", 4, "G", 1, 6.6, 38.4, 87, 4],
  ["10019964", 4, "X", 1, 6.6, 38.4, 87, 4],
  ["10019965", 5, "G", 1, 7.3, 48, 104, 4],
  ["10019967", 7, "G", 1, 8.1, 67.2, 138, 4],
  ["10019968", 8, "G", 1, 9.7, 76.8, 164, 4],
  ["10019969", 12, "G", 1, 10.7, 115.2, 225, 4],
  ["10019970", 14, "G", 1, 11.4, 134.4, 261, 4],
  ["10019971", 18, "G", 1, 12.9, 172.8, 328, 4],
  ["10019972", 25, "G", 1, 15, 240, 445, 4],
  ["10019849", 4, "G", 16, 18.8, 614.4, 930, 5],
  ["10019851", 4, "G", 10, 16.2, 384, 635, 5],
  ["10019852", 5, "G", 10, 18.1, 480, 775, 5],
  ["10019853", 5, "G", 16, 21.2, 768, 1147, 5],
  ["10019854", 4, "G", 25, 23.5, 960, 1442, 5],
  ["10019855", 5, "G", 25, 26.4, 1200, 1773, 5],
  ["10019856", 4, "G", 35, 26.6, 1344, 1917, 5],
  ["10019927", 34, "G", 1.5, 19.8, 489.6, 821, 5],
  ["10019930", 2, "X", 1.5, 6.4, 28.8, 76, 5],
  ["10019931", 3, "G", 1.5, 6.8, 43.2, 94, 5],
  ["10019932", 4, "G", 1.5, 7.4, 57.6, 115, 5],
  ["10019933", 5, "G", 1.5, 8.3, 72, 142, 5],
  ["10019934", 7, "G", 1.5, 9, 100.8, 184, 5],
  ["10019935", 12, "G", 1.5, 12.2, 172.8, 308, 5],
  ["10019936", 14, "G", 1.5, 13, 201.6, 357, 5],
  ["10019937", 18, "G", 1.5, 14.6, 259.2, 449, 5],
  ["10019938", 25, "G", 1.5, 17.2, 360, 617, 5],
  ["10019944", 2, "X", 2.5, 7.6, 48, 113, 5],
  ["10019945", 3, "G", 2.5, 8.3, 72, 146, 5],
  ["10019946", 4, "G", 2.5, 9, 96, 180, 5],
  ["10019947", 5, "G", 2.5, 10.1, 120, 221, 5],
  ["10019948", 7, "G", 2.5, 11.2, 168, 295, 5],
  ["10019949", 12, "G", 2.5, 15.1, 288, 491, 5],
  ["10019950", 4, "G", 4, 10.8, 153.6, 268, 5],
  ["10019951", 5, "G", 4, 12.1, 192, 328, 5],
  ["10019952", 7, "G", 4, 13.4, 268.8, 438, 5],
  ["10019953", 4, "G", 6, 13, 230.4, 391, 5],
  ["10019954", 5, "G", 6, 14.5, 288, 478, 5],
  ["10019973", 41, "G", 1, 19.2, 393.6, 719, 5],
  ["10019975", 7, "G", 6, 16, 403.2, 638, 5],
  ["10019980", 3, "X", 1.5, 6.8, 43.2, 94, 5],
  ["10019981", 8, "G", 1.5, 10.8, 115.2, 218, 5],
  ["10019982", 9, "G", 1.5, 11.6, 129.6, 245, 5],
] as const;

export const olflexClassic110HCables = metricLappCables(olflexClassic110HRows, {
  family: "ÖLFLEX CLASSIC 110 H",
  url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/halogen-free-oelflex/oelflex-classic-110-h.html?format=pdf",
  revision: "LAPP PN 0456 / 02_03.16 (2026-03-28)",
  nominalU0V: 300,
  nominalUV: 500,
  shielded: false,
  numberedCores: true,
  technicalPages: [2, 3],
});

const olflexClassic110ChRows = [
  ["10035030", 2, "X", 0.5, 7.1, 29.1, 85, 4],
  ["10035031", 3, "G", 0.5, 7.4, 35.1, 95, 4],
  ["10035032", 3, "X", 0.5, 7.4, 35.1, 95, 4],
  ["10035033", 4, "G", 0.5, 8, 41.4, 111, 4],
  ["10035034", 4, "X", 0.5, 8, 41.4, 111, 4],
  ["10035035", 5, "G", 0.5, 8.6, 48, 126, 4],
  ["10035036", 7, "G", 0.5, 9.1, 59.9, 148, 4],
  ["10035037", 12, "G", 0.5, 11.5, 91.4, 226, 4],
  ["10035040", 2, "X", 0.75, 7.7, 35.4, 101, 4],
  ["10035041", 3, "G", 0.75, 8, 43.8, 114, 4],
  ["10035042", 3, "X", 0.75, 8, 43.8, 114, 4],
  ["10035043", 4, "G", 0.75, 8.5, 52.8, 130, 4],
  ["10035044", 4, "X", 0.75, 8.5, 52.8, 130, 4],
  ["10035045", 5, "G", 0.75, 9.3, 62.3, 153, 4],
  ["10035046", 5, "X", 0.75, 9.3, 62.3, 153, 4],
  ["10035047", 7, "G", 0.75, 9.9, 79.5, 183, 4],
  ["10035048", 7, "X", 0.75, 9.9, 79.5, 183, 4],
  ["10035050", 12, "G", 0.75, 12.5, 123.2, 280, 4],
  ["10035051", 18, "G", 0.75, 14.8, 188.6, 399, 4],
  ["10035052", 25, "G", 0.75, 16.9, 247.5, 522, 4],
  ["10035055", 2, "X", 1, 8, 41.4, 112, 4],
  ["10035056", 3, "G", 1, 8.4, 52.1, 127, 4],
  ["10035057", 3, "X", 1, 8.4, 52.1, 127, 4],
  ["10035058", 4, "G", 1, 8.9, 73.5, 157, 4],
  ["10035059", 4, "X", 1, 8.9, 73.5, 157, 4],
  ["10035060", 5, "G", 1, 9.7, 83.2, 171, 4],
  ["10035061", 7, "G", 1, 10.3, 97.2, 210, 4],
  ["10035062", 12, "G", 1, 13.6, 168.7, 347, 4],
  ["10035063", 18, "G", 1, 15.7, 235.4, 474, 4],
  ["10035064", 25, "G", 1, 17.8, 312, 611, 4],
  ["10035065", 41, "G", 1, 22.4, 508, 969, 4],
  ["10035067", 2, "X", 1.5, 8.6, 53.2, 134, 4],
  ["10035068", 3, "G", 1.5, 9, 69.1, 155, 4],
  ["10035069", 3, "X", 1.5, 9, 69.1, 155, 5],
  ["10035070", 4, "G", 1.5, 9.8, 85.8, 186, 5],
  ["10035071", 5, "G", 1.5, 10.5, 102.8, 215, 5],
  ["10035072", 7, "G", 1.5, 11.4, 134.2, 269, 5],
  ["10035073", 12, "G", 1.5, 15, 232.8, 445, 5],
  ["10035074", 18, "G", 1.5, 17.4, 327.8, 610, 5],
  ["10035075", 25, "G", 1.5, 20.4, 463.2, 843, 5],
  ["10035089", 3, "G", 2.5, 10.5, 102.8, 220, 5],
  ["10035090", 4, "G", 2.5, 11.4, 129.4, 265, 5],
  ["10035091", 5, "G", 2.5, 12.7, 157.5, 322, 5],
  ["10035092", 7, "G", 2.5, 14, 223, 422, 5],
  ["10035093", 12, "G", 2.5, 17.9, 360.5, 659, 5],
  ["10035094", 4, "G", 4, 13.6, 207.6, 390, 5],
  ["10035095", 5, "G", 4, 14.9, 251.5, 463, 5],
  ["10035096", 7, "G", 4, 16.2, 333.9, 588, 5],
  ["10035097", 4, "G", 6, 15.8, 294.8, 516, 5],
  ["10035098", 5, "G", 6, 17.3, 356.1, 616, 5],
  ["10035099", 7, "G", 6, 18.8, 479.3, 792, 5],
  ["10035380", 4, "G", 10, 19.1, 461.1, 789, 5],
  ["10035381", 5, "G", 10, 21.4, 586.6, 998, 5],
  ["10035382", 4, "G", 16, 22.3, 727.6, 1154, 5],
  ["10035383", 5, "G", 16, 24.5, 888.7, 1389, 5],
  ["10035384", 4, "G", 25, 27, 1123.9, 1807, 5],
  ["10035386", 4, "G", 35, 30.4, 1529.2, 2321, 5],
] as const;

export const olflexClassic110ChCables = metricLappCables(
  olflexClassic110ChRows,
  {
    family: "ÖLFLEX CLASSIC 110 CH",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/halogen-free-oelflex/oelflex-classic-110-ch.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-03-28)",
    nominalU0V: 300,
    nominalUV: 500,
    shielded: true,
    technicalPages: [2, 3],
  },
);

const olflexClassic115CyRows = [
  ["1136752", 2, "X", 0.5, 5.8, 36, 54, 3],
  ["1136003", 3, "G", 0.5, 6.1, 43, 63, 3],
  ["1136753", 3, "X", 0.5, 6.1, 43, 63, 3],
  ["1136004", 4, "G", 0.5, 6.5, 49, 71, 3],
  ["1136754", 4, "X", 0.5, 6.5, 49, 71, 3],
  ["1136005", 5, "G", 0.5, 7, 57, 86, 3],
  ["1136755", 5, "X", 0.5, 7, 57, 86, 3],
  ["1136007", 7, "G", 0.5, 7.5, 69, 105, 3],
  ["1136757", 7, "X", 0.5, 7.5, 69, 105, 3],
  ["1136012", 12, "G", 0.5, 9.9, 104, 200, 3],
  ["1136762", 12, "X", 0.5, 9.9, 104, 200, 3],
  ["1136018", 18, "G", 0.5, 11.5, 141, 275, 3],
  ["1136768", 18, "X", 0.5, 11.5, 141, 275, 3],
  ["1136025", 25, "G", 0.5, 13.4, 211, 350, 3],
  ["1136775", 25, "X", 0.5, 13.4, 211, 350, 3],
  ["1136802", 2, "X", 0.75, 6.2, 43, 56, 3],
  ["1136103", 3, "G", 0.75, 6.5, 52, 70, 3],
  ["1136803", 3, "X", 0.75, 6.5, 52, 70, 3],
  ["1136104", 4, "G", 0.75, 7, 61, 95, 3],
  ["1136804", 4, "X", 0.75, 7, 61, 95, 3],
  ["1136105", 5, "G", 0.75, 7.7, 72, 108, 3],
  ["1136805", 5, "X", 0.75, 7.7, 72, 108, 3],
  ["1136107", 7, "G", 0.75, 8.3, 89, 127, 3],
  ["1136807", 7, "X", 0.75, 8.3, 89, 127, 3],
  ["1136112", 12, "G", 0.75, 10.9, 138, 232, 3],
  ["1136118", 18, "G", 0.75, 12.7, 211, 315, 3],
  ["1136125", 25, "G", 0.75, 14.8, 280, 435, 3],
  ["1136825", 25, "X", 0.75, 14.8, 280, 435, 3],
  ["1136852", 2, "X", 1, 6.5, 51, 71, 3],
  ["1136203", 3, "G", 1, 6.8, 62, 86, 3],
  ["1136853", 3, "X", 1, 6.8, 62, 86, 3],
  ["1136204", 4, "G", 1, 7.3, 74, 98, 3],
  ["1136854", 4, "X", 1, 7.3, 74, 98, 3],
  ["1136205", 5, "G", 1, 8.1, 88, 121, 4],
  ["1136855", 5, "X", 1, 8.1, 88, 121, 4],
  ["1136207", 7, "G", 1, 8.8, 112, 147, 4],
  ["1136857", 7, "X", 1, 8.8, 112, 147, 4],
  ["1136212", 12, "G", 1, 11.5, 185, 285, 4],
  ["1136218", 18, "G", 1, 13.9, 268, 395, 4],
  ["1136225", 25, "G", 1, 15.9, 354, 486, 4],
  ["1136902", 2, "X", 1.5, 7.1, 65, 86, 4],
  ["1136303", 3, "G", 1.5, 7.5, 82, 112, 4],
  ["1136903", 3, "X", 1.5, 7.5, 82, 112, 4],
  ["1136304", 4, "G", 1.5, 8.2, 100, 135, 4],
  ["1136904", 4, "X", 1.5, 8.2, 100, 135, 4],
  ["1136305", 5, "G", 1.5, 8.9, 119, 148, 4],
  ["1136905", 5, "X", 1.5, 8.9, 119, 148, 4],
  ["1136307", 7, "G", 1.5, 9.9, 154, 192, 4],
  ["1136907", 7, "X", 1.5, 9.9, 154, 192, 4],
  ["1136312", 12, "G", 1.5, 13, 268, 365, 4],
  ["1136318", 18, "G", 1.5, 15.6, 373, 520, 4],
  ["1136325", 25, "G", 1.5, 17.9, 530, 734, 4],
  ["1136334", 34, "G", 1.5, 20.8, 683, 944, 4],
  ["1136403", 3, "G", 2.5, 8.9, 118, 151, 4],
  ["1136404", 4, "G", 2.5, 9.9, 147, 188, 4],
  ["1136405", 5, "G", 2.5, 11, 176, 270, 4],
  ["1136407", 7, "G", 2.5, 11.9, 253, 340, 4],
  ["1136412", 12, "G", 2.5, 16, 355, 540, 4],
  ["1136418", 18, "G", 2.5, 19, 569, 782, 4],
  ["1136425", 25, "G", 2.5, 22.2, 827, 1358, 4],
  ["1136504", 4, "G", 4, 11.6, 248, 305, 4],
  ["1136507", 7, "G", 4, 14.4, 355, 500, 4],
  ["1136604", 4, "G", 6, 14.2, 343, 440, 4],
  ["1136607", 7, "G", 6, 17, 505, 672, 4],
  ["1136614", 4, "G", 10, 17.2, 495, 680, 4],
  ["1136615", 5, "G", 10, 19.5, 592, 824, 4],
  ["1136624", 4, "G", 16, 20.2, 800, 1050, 4],
  ["1136625", 5, "G", 16, 22.6, 895, 1285, 5],
  ["1136634", 4, "G", 25, 25.1, 1075, 1413, 5],
  ["1136635", 5, "G", 25, 28, 1400, 1976, 5],
  ["1136638", 4, "G", 35, 28, 1576, 2070, 5],
] as const;

export const olflexClassic115CyCables = metricLappCables(
  olflexClassic115CyRows,
  {
    family: "ÖLFLEX CLASSIC 115 CY",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-numbered-cores/oelflex-classic-115-cy.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-25)",
    nominalU0V: 300,
    nominalUV: 500,
    shielded: true,
  },
);

const olflexClassic110CyBlackRows = [
  ["1121232", 2, "X", 0.75, 10.5, 46, 150, 3],
  ["1121233", 3, "G", 0.75, 10.9, 56, 180, 3],
  ["1121235", 4, "G", 0.75, 11.4, 67, 214, 3],
  ["1121236", 4, "X", 0.75, 11.4, 67, 214, 3],
  ["1121237", 5, "G", 0.75, 12.1, 78, 272, 3],
  ["1121241", 7, "G", 0.75, 12.9, 97, 242, 3],
  ["1121247", 12, "G", 0.75, 15.8, 168, 464, 3],
  ["1121251", 18, "G", 0.75, 18, 229, 616, 3],
  ["1121254", 25, "G", 0.75, 20.7, 296, 762, 3],
  ["1121266", 2, "X", 1, 10.8, 52, 160, 3],
  ["1121267", 3, "G", 1, 11.2, 66, 182, 3],
  ["1121268", 3, "X", 1, 11.2, 66, 182, 3],
  ["1121269", 4, "G", 1, 11.8, 79, 210, 3],
  ["1121270", 4, "X", 1, 11.8, 79, 210, 3],
  ["1121271", 5, "G", 1, 12.6, 93, 252, 3],
  ["1121274", 7, "G", 1, 13.3, 117, 335, 3],
  ["1121280", 12, "G", 1, 16.4, 204, 522, 3],
  ["1121284", 18, "G", 1, 18.7, 280, 687, 3],
  ["1121290", 25, "G", 1, 21.6, 369, 884, 3],
  ["1121306", 2, "X", 1.5, 11.8, 69, 243, 3],
  ["1121307", 3, "G", 1.5, 12.3, 87, 273, 3],
  ["1121308", 3, "X", 1.5, 12.3, 87, 273, 3],
  ["1121309", 4, "G", 1.5, 13, 102, 290, 3],
  ["1121310", 4, "X", 1.5, 13, 102, 290, 3],
  ["1121311", 5, "G", 1.5, 13.9, 125, 352, 3],
  ["1121314", 7, "G", 1.5, 15, 180, 448, 3],
  ["1121320", 12, "G", 1.5, 18.7, 281, 690, 3],
  ["1121324", 18, "G", 1.5, 21.8, 391, 938, 3],
  ["1121328", 25, "G", 1.5, 25.1, 518, 1180, 3],
  ["1121340", 3, "G", 2.5, 13.5, 123, 315, 3],
  ["1121342", 4, "G", 2.5, 14.6, 168, 349, 3],
  ["1121344", 5, "G", 2.5, 15.7, 204, 515, 3],
  ["1121346", 7, "G", 2.5, 17, 265, 619, 3],
  ["1121349", 12, "G", 2.5, 21.7, 421, 936, 4],
  ["1121360", 4, "G", 4, 16.2, 238, 587, 4],
  ["1121361", 5, "G", 4, 17.7, 302, 689, 4],
  ["1121362", 7, "G", 4, 19, 396, 828, 4],
  ["1121367", 4, "G", 6, 17.7, 318, 715, 4],
  ["1121368", 5, "G", 6, 19.2, 419, 862, 4],
  ["1121372", 4, "G", 10, 21.7, 574, 875, 4],
  ["1121373", 5, "G", 10, 23, 612, 1037, 4],
  ["1121377", 4, "G", 16, 24.3, 809, 1400, 4],
  ["1121378", 5, "G", 16, 26.7, 935, 1600, 4],
  ["1121381", 4, "G", 25, 29.8, 1165, 2179, 4],
  ["1121385", 4, "G", 35, 32.7, 1683, 2893, 4],
  ["1121388", 4, "G", 50, 39.6, 2368, 4094, 4],
  ["1121391", 4, "G", 70, 44.5, 3261, 5467, 4],
  ["1121394", 4, "G", 95, 51, 4055, 5849, 4],
  ["1121397", 4, "G", 120, 58.1, 5225, 7509, 4],
] as const;

export const olflexClassic110CyBlackCables = metricLappCables(
  olflexClassic110CyBlackRows,
  {
    family: "ÖLFLEX CLASSIC 110 CY BLACK 0,6/1 kV",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/pvc-outer-sheath-and-numbered-cores/oelflex-classic-110-cy-black-061-kv.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-25)",
    nominalU0V: 600,
    nominalUV: 1000,
    shielded: true,
  },
);

const olflexClassic135ChRows = [
  ["1123200", 2, "X", 0.5, 5.9, 36, 51, 4],
  ["1123201", 3, "G", 0.5, 6.2, 43, 61, 4],
  ["1123202", 3, "X", 0.5, 6.2, 43, 61, 4],
  ["1123203", 4, "G", 0.5, 6.6, 49, 72, 4],
  ["1123204", 4, "X", 0.5, 6.6, 49, 72, 4],
  ["1123205", 5, "G", 0.5, 7.1, 57, 85, 4],
  ["1123206", 5, "X", 0.5, 7.1, 57, 85, 4],
  ["1123208", 7, "G", 0.5, 7.7, 69, 103, 4],
  ["1123209", 7, "X", 0.5, 7.7, 69, 103, 4],
  ["1123213", 12, "G", 0.5, 10.1, 104, 165, 4],
  ["1123217", 18, "G", 0.5, 11.8, 141, 236, 4],
  ["1123220", 25, "G", 0.5, 13.7, 224, 324, 4],
  ["1123232", 2, "X", 0.75, 6.3, 43, 60, 4],
  ["1123233", 3, "G", 0.75, 6.6, 52, 77, 4],
  ["1123234", 3, "X", 0.75, 6.6, 52, 77, 4],
  ["1123235", 4, "G", 0.75, 7.1, 61, 87, 4],
  ["1123236", 4, "X", 0.75, 7.1, 61, 87, 4],
  ["1123237", 5, "G", 0.75, 7.9, 72, 106, 4],
  ["1123238", 5, "X", 0.75, 7.9, 72, 106, 4],
  ["1123241", 7, "G", 0.75, 8.5, 89, 129, 4],
  ["1123242", 7, "X", 0.75, 8.5, 89, 129, 4],
  ["1123247", 12, "G", 0.75, 11.1, 138, 211, 4],
  ["1123248", 12, "X", 0.75, 11.1, 138, 211, 4],
  ["1123251", 18, "G", 0.75, 13, 211, 307, 4],
  ["1123254", 25, "G", 0.75, 15.1, 280, 413, 4],
  ["1123266", 2, "X", 1, 6.6, 51, 79, 4],
  ["1123267", 3, "G", 1, 6.9, 62, 88, 4],
  ["1123268", 3, "X", 1, 6.9, 62, 88, 4],
  ["1123269", 4, "G", 1, 7.4, 74, 106, 4],
  ["1123270", 4, "X", 1, 7.4, 74, 106, 4],
  ["1123271", 5, "G", 1, 8.3, 88, 124, 4],
  ["1123272", 5, "X", 1, 8.3, 88, 124, 4],
  ["1123274", 7, "G", 1, 8.9, 112, 155, 4],
  ["1123275", 7, "X", 1, 8.9, 112, 155, 5],
  ["1123280", 12, "G", 1, 11.7, 185, 250, 5],
  ["1123281", 12, "X", 1, 11.7, 185, 250, 5],
  ["1123284", 18, "G", 1, 14.1, 268, 368, 5],
  ["1123290", 25, "G", 1, 16.2, 354, 493, 5],
  ["1123291", 25, "X", 1, 16.2, 354, 493, 5],
  ["1123306", 2, "X", 1.5, 7.2, 65, 91, 5],
  ["1123307", 3, "G", 1.5, 7.6, 82, 112, 5],
  ["1123308", 3, "X", 1.5, 7.6, 82, 112, 5],
  ["1123309", 4, "G", 1.5, 8.4, 100, 141, 5],
  ["1123310", 4, "X", 1.5, 8.4, 100, 141, 5],
  ["1123311", 5, "G", 1.5, 9.1, 119, 161, 5],
  ["1123312", 5, "X", 1.5, 9.1, 119, 161, 5],
  ["1123314", 7, "G", 1.5, 10, 154, 206, 5],
  ["1123315", 7, "X", 1.5, 10, 154, 206, 5],
  ["1123320", 12, "G", 1.5, 13.4, 268, 355, 5],
  ["1123324", 18, "G", 1.5, 15.8, 373, 517, 5],
  ["1123328", 25, "G", 1.5, 18.2, 530, 705, 5],
  ["1123339", 2, "X", 2.5, 8.6, 96, 128, 5],
  ["1123340", 3, "G", 2.5, 9.1, 118, 157, 5],
  ["1123342", 4, "G", 2.5, 10, 147, 201, 5],
  ["1123344", 5, "G", 2.5, 11.1, 176, 248, 5],
  ["1123346", 7, "G", 2.5, 12, 253, 313, 5],
  ["1123349", 12, "G", 2.5, 16.3, 385, 524, 5],
  ["1123359", 3, "G", 4, 10.6, 178, 231, 5],
  ["1123360", 4, "G", 4, 11.8, 248, 291, 5],
  ["1123361", 5, "G", 4, 13.3, 269, 361, 5],
  ["1123362", 7, "G", 4, 14.6, 371, 468, 5],
  ["1123366", 3, "G", 6, 12.7, 240, 318, 5],
  ["1123367", 4, "G", 6, 14.2, 343, 437, 5],
  ["1123368", 5, "G", 6, 15.5, 441, 510, 5],
  ["1123369", 7, "G", 6, 17, 510, 662, 5],
  ["1123372", 4, "G", 10, 17.2, 495, 685, 5],
  ["1123373", 5, "G", 10, 19.5, 592, 824, 5],
  ["1123374", 7, "G", 10, 21.4, 820, 1067, 6],
  ["1123377", 4, "G", 16, 20.2, 736, 1036, 6],
  ["1123378", 5, "G", 16, 22.6, 895, 1285, 6],
  ["1123381", 4, "G", 25, 25.1, 1129, 1663, 6],
  ["1123382", 5, "G", 25, 28, 1400, 1976, 6],
  ["1123385", 4, "G", 35, 28.2, 1546, 2052, 6],
] as const;

export const olflexClassic135ChCables = metricLappCables(
  olflexClassic135ChRows,
  {
    family: "ÖLFLEX CLASSIC 135 CH",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/halogen-free-oelflex/oelflex-classic-135-ch.html?format=pdf&",
    revision: "LAPP PN 0456 / 02_03.16 (2026-03-28)",
    nominalU0V: 300,
    nominalUV: 500,
    shielded: true,
  },
);

const olflexClassic135ChBlackRows = [
  ["1123460", 2, "X", 1, 9.4, 39.5, 120, 4],
  ["1123461", 3, "G", 1, 9.8, 51, 140, 4],
  ["1123462", 4, "G", 1, 10.4, 62.8, 165, 4],
  ["1123463", 5, "G", 1, 11.2, 76, 191, 4],
  ["1123464", 7, "G", 1, 11.9, 97.2, 231, 4],
  ["1123465", 12, "G", 1, 15, 169.1, 360, 4],
  ["1123466", 18, "G", 1, 17.3, 238.2, 494, 4],
  ["1123467", 25, "G", 1, 19.8, 315.5, 643, 4],
  ["1123468", 2, "X", 1.5, 10.4, 53.2, 149, 4],
  ["1123469", 3, "G", 1.5, 10.9, 69.5, 177, 4],
  ["1123470", 4, "G", 1.5, 11.6, 86.5, 209, 4],
  ["1123471", 5, "G", 1.5, 12.5, 104.3, 243, 4],
  ["1123472", 7, "G", 1.5, 13.4, 136.5, 300, 4],
  ["1123473", 12, "G", 1.5, 17.3, 238.3, 486, 4],
  ["1123474", 18, "G", 1.5, 20.2, 355.4, 691, 4],
  ["1123475", 25, "G", 1.5, 23.1, 475.1, 914, 4],
  ["1123476", 2, "X", 2.5, 11.6, 79.4, 197, 4],
  ["1123477", 3, "G", 2.5, 12.1, 106.1, 243, 4],
  ["1123478", 4, "G", 2.5, 13, 134.3, 293, 4],
  ["1123479", 5, "G", 2.5, 14.1, 158.3, 342, 4],
  ["1123480", 7, "G", 2.5, 15.4, 225, 462, 4],
  ["1123481", 12, "G", 2.5, 20.1, 383.6, 718, 4],
  ["1123482", 18, "G", 2.5, 23.4, 548.9, 1011, 4],
  ["1123483", 25, "G", 2.5, 27.4, 761.7, 1370, 4],
  ["1123485", 4, "G", 4, 14.7, 211.9, 399, 4],
  ["1123486", 5, "G", 4, 15.9, 250.3, 471, 4],
  ["1123487", 3, "G", 6, 14.9, 232.1, 414, 4],
  ["1123488", 4, "G", 6, 16.1, 298.5, 519, 4],
  ["1123489", 5, "G", 6, 17.8, 356.1, 607, 4],
  ["1123490", 4, "G", 10, 20.1, 490.6, 837, 4],
  ["1123492", 4, "G", 16, 22.5, 735.1, 1157, 4],
  ["1123493", 5, "G", 16, 25, 888.7, 1407, 4],
  ["1123494", 4, "G", 25, 27.8, 1126.6, 1683, 4],
] as const;

export const olflexClassic135ChBlackCables = metricLappCables(
  olflexClassic135ChBlackRows,
  {
    family: "ÖLFLEX CLASSIC 135 CH BK 0,6/1 kV",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/halogen-free-oelflex/oelflex-classic-135-ch-bk-061-kv.html?format=pdf",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-26)",
    nominalU0V: 600,
    nominalUV: 1000,
    shielded: true,
  },
);

const olflexClassic130HRows = [
  ["1123000", 2, "X", 0.5, 5.1, 9.6, 36, 3],
  ["1123001", 3, "G", 0.5, 5.4, 14.4, 42, 3],
  ["1123002", 3, "X", 0.5, 5.4, 14.4, 42, 3],
  ["1123003", 4, "G", 0.5, 5.8, 19.2, 55, 3],
  ["1123004", 4, "X", 0.5, 5.8, 19.2, 55, 3],
  ["1123005", 5, "G", 0.5, 6.3, 24, 65, 3],
  ["1123006", 5, "X", 0.5, 6.3, 24, 65, 3],
  ["1123008", 7, "G", 0.5, 6.9, 33.6, 80, 3],
  ["1123009", 7, "X", 0.5, 6.9, 33.6, 80, 3],
  ["1123010", 8, "G", 0.5, 8.2, 38.4, 103, 3],
  ["1123012", 10, "G", 0.5, 8.8, 48, 112, 3],
  ["1123013", 12, "G", 0.5, 9.1, 57.6, 128, 3],
  ["1123017", 18, "G", 0.5, 10.8, 86.4, 189, 3],
  ["1123020", 25, "G", 0.5, 12.7, 120, 260, 3],
  ["1123021", 30, "G", 0.5, 13.6, 144, 294, 3],
  ["1123032", 2, "X", 0.75, 5.5, 14.4, 47, 3],
  ["1123033", 3, "G", 0.75, 5.8, 21.6, 56, 3],
  ["1123034", 3, "X", 0.75, 5.8, 21.6, 56, 3],
  ["1123035", 4, "G", 0.75, 6.3, 28.8, 69, 3],
  ["1123036", 4, "X", 0.75, 6.3, 28.8, 69, 3],
  ["1123037", 5, "G", 0.75, 6.9, 36, 83, 3],
  ["1123038", 5, "X", 0.75, 6.9, 36, 83, 3],
  ["1123041", 7, "G", 0.75, 7.5, 50.4, 104, 3],
  ["1123042", 7, "X", 0.75, 7.5, 50.4, 104, 3],
  ["1123046", 10, "G", 0.75, 9.8, 72, 149, 3],
  ["1123047", 12, "G", 0.75, 10.1, 86.4, 172, 3],
  ["1123048", 12, "X", 0.75, 10.1, 86.4, 172, 3],
  ["1123051", 18, "G", 0.75, 12, 129.6, 252, 3],
  ["1123054", 25, "G", 0.75, 14.1, 180, 352, 3],
  ["1123056", 34, "G", 0.75, 16.3, 244.8, 466, 3],
  ["1123066", 2, "X", 1, 5.8, 19.2, 55, 3],
  ["1123067", 3, "G", 1, 6.1, 28.8, 67, 3],
  ["1123068", 3, "X", 1, 6.1, 28.8, 67, 3],
  ["1123069", 4, "G", 1, 6.6, 38.4, 83, 4],
  ["1123070", 4, "X", 1, 6.6, 38.4, 83, 4],
  ["1123071", 5, "G", 1, 7.3, 48, 100, 4],
  ["1123072", 5, "X", 1, 7.3, 48, 100, 4],
  ["1123074", 7, "G", 1, 8.1, 67.2, 130, 4],
  ["1123075", 7, "X", 1, 8.1, 67.2, 130, 4],
  ["1123076", 8, "G", 1, 9.7, 76.8, 164, 4],
  ["1123078", 10, "G", 1, 10.4, 96, 183, 4],
  ["1123080", 12, "G", 1, 10.7, 115.2, 212, 4],
  ["1123081", 12, "X", 1, 10.7, 115.2, 212, 4],
  ["1123083", 16, "G", 1, 12.1, 153.6, 275, 4],
  ["1123084", 18, "G", 1, 12.9, 172.8, 314, 4],
  ["1123090", 25, "G", 1, 15, 240, 429, 4],
  ["1123094", 34, "G", 1, 17.5, 326.4, 570, 4],
  ["1123106", 2, "X", 1.5, 6.4, 28.8, 72, 4],
  ["1123107", 3, "G", 1.5, 6.8, 43.2, 88, 4],
  ["1123108", 3, "X", 1.5, 6.8, 43.2, 88, 4],
  ["1123109", 4, "G", 1.5, 7.4, 57.6, 110, 4],
  ["1123110", 4, "X", 1.5, 7.4, 57.6, 110, 4],
  ["1123111", 5, "G", 1.5, 8.3, 72, 135, 4],
  ["1123112", 5, "X", 1.5, 8.3, 72, 135, 4],
  ["1123114", 7, "G", 1.5, 9, 100.8, 174, 4],
  ["1123115", 7, "X", 1.5, 9, 100.8, 174, 4],
  ["1123116", 8, "G", 1.5, 10.8, 115.2, 223, 4],
  ["1123118", 10, "G", 1.5, 11.8, 144, 250, 4],
  ["1123120", 12, "G", 1.5, 12.2, 172.8, 289, 4],
  ["1123124", 18, "G", 1.5, 14.6, 259.2, 433, 4],
  ["1123128", 25, "G", 1.5, 17.2, 360, 596, 4],
  ["1123130", 34, "G", 1.5, 19.8, 489.6, 786, 4],
  ["1123139", 2, "X", 2.5, 7.6, 48, 110, 4],
  ["1123140", 3, "G", 2.5, 8.3, 72, 137, 4],
  ["1123142", 4, "G", 2.5, 9, 96, 174, 4],
  ["1123144", 5, "G", 2.5, 10.1, 120, 217, 4],
  ["1123146", 7, "G", 2.5, 11.2, 168, 283, 4],
  ["1123149", 12, "G", 2.5, 15.1, 288, 467, 5],
  ["1123151", 18, "G", 2.5, 18, 432, 696, 5],
  ["1123153", 25, "G", 2.5, 21.1, 600, 969, 5],
  ["1123159", 3, "G", 4, 9.8, 115.2, 213, 5],
  ["1123160", 4, "G", 4, 10.8, 153.6, 267, 5],
  ["1123161", 5, "G", 4, 12.1, 192, 331, 5],
  ["1123162", 7, "G", 4, 13.4, 268.8, 432, 5],
  ["1123166", 3, "G", 6, 11.7, 172.8, 303, 5],
  ["1123167", 4, "G", 6, 13, 230.4, 388, 5],
  ["1123168", 5, "G", 6, 14.5, 288, 480, 5],
  ["1123169", 7, "G", 6, 16, 403.2, 626, 5],
  ["1123172", 4, "G", 10, 16.2, 384, 601, 5],
  ["1123173", 5, "G", 10, 18.1, 480, 735, 5],
  ["1123177", 4, "G", 16, 18.8, 614.4, 917, 5],
  ["1123178", 5, "G", 16, 21.2, 768, 1148, 5],
  ["1123181", 4, "G", 25, 23.5, 960, 1418, 5],
  ["1123182", 5, "G", 25, 26.4, 1200, 1769, 5],
  ["1123185", 4, "G", 35, 26.6, 1344, 1905, 5],
] as const;

export const olflexClassic130HCables = metricLappCables(olflexClassic130HRows, {
  family: "ÖLFLEX CLASSIC 130 H",
  url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/various-applications/halogen-free-oelflex/oelflex-classic-130-h.html?format=pdf",
  revision: "LAPP PN 0456 / 02_03.16 (2026-03-28)",
  nominalU0V: 300,
  nominalUV: 500,
  shielded: false,
  numberedCores: true,
});

const stamfordWinding311Rows = [
  ["S0L1-D1", 7.5, 6.8],
  ["S0L1-H1", 10, 9.1],
  ["S0L1-L1", 12.5, 11.4],
  ["S0L1-P1", 15, 13.7],
  ["S0L2-F1", 17.5, 15.9],
  ["S0L2-G1", 20, 18.2],
  ["S0L2-M1", 25, 22.8],
  ["S0L2-P1", 30, 27.3],
  ["S1L2-J1", 35, 31.9],
  ["S1L2-K1", 40, 36.4],
  ["S1L2-N1", 45, 41],
  ["S1L2-R1", 50, 45.5],
  ["S1L2-Y1", 62.5, 56.9],
] as const;

export const stamfordWinding311Alternators = stamfordWinding311Rows.map(
  ([model, continuousKva125Over40, continuousKva105Over40]) => ({
    id: `stamford:${model.toLowerCase()}-311`,
    manufacturer: "STAMFORD",
    model,
    orderCode: null,
    category: "generators" as const,
    function: "synchronous-alternator" as const,
    connection: "ac" as const,
    terminals: ["U", "V", "W"].flatMap((phase) =>
      [1, 2, 5, 6].map((lead) => ({
        id: `${phase.toLowerCase()}${lead}`,
        group: `${phase}${lead}`,
        interface: "alternator-stator-lead",
        connector: "winding lead",
      })),
    ),
    ratings: {
      continuousKva125Over40,
      continuousKva105Over40,
      ratedLineV: [400, 415],
      ratedPowerFactor: 0.8,
      ratedSpeedRpm: 1500,
      poles: 4,
    },
    conditions: {
      winding: "311",
      frequencyHz: 50,
      phases: 3,
      outputConnection: "series star",
    },
    modelMapping: null,
    source: {
      url: "https://www.stamford-avk.com/sites/stamfordavk/files/Brochures/S-Range/STAMFORD-S0-S1-Brochure.pdf",
      revision: "STAMFORD S0 & S1 brochure, winding 311 ratings table",
      page: 6,
      supplemental: [
        {
          url: "https://www.stamford-avk.com/sites/stamfordavk/files/2025-07/STAMFORD-AvK-Marine-Ratings-Book.pdf",
          revision:
            "STAMFORD and AvK Marine Ratings Book (2025-07), winding 311",
          page: 4,
        },
      ],
    },
    missingFields: ["separate-order-code", "verified-alternator-model-mapping"],
    readiness: "inventory-and-diagram-only",
  }),
);

const spacialS3hdRows = [
  ["NSYS3HD3215", 343, 200, 180],
  ["NSYS3HD4320", 448, 300, 230],
  ["NSYS3HD5420", 548, 400, 230],
  ["NSYS3HD6425", 653, 400, 280],
  ["NSYS3HD6630", 658, 600, 330],
  ["NSYS3HD7525", 753, 500, 280],
  ["NSYS3HD8630", 858, 600, 330],
  ["NSYS3HD8840", 862, 800, 430],
  ["NSYS3HD10640", 1062, 600, 430],
  ["NSYS3HD10840", 1062, 800, 430],
] as const;

export const spacialS3hdEnclosures = spacialS3hdRows.map(
  ([model, heightMm, widthMm, depthMm]) => ({
    id: `schneider-electric:${model.toLowerCase()}`,
    manufacturer: "Schneider Electric",
    model,
    orderCode: model,
    category: "enclosures-and-installation-hardware" as const,
    function: "wall-mounted-enclosure" as const,
    connection: "mechanical" as const,
    terminals: [],
    ratings: {
      heightMm,
      widthMm,
      depthMm,
      ingressProtection: "IP66",
      impactProtection: "IK10",
    },
    conditions: {
      family: "Spacial S3HD",
      material: "anti-corrosion coated steel",
      mounting: "wall",
    },
    modelMapping: null,
    source: {
      url: "https://download.se.com/files?p_Doc_Ref=UE14MK01EN&p_File_Name=UE14MK01EN+%28web%29.pdf&p_enDocType=Catalog",
      revision: "UE14MK01EN",
      page: 16,
      pageLabel: "4, 16",
    },
    missingFields: ["enclosure-bonding-points", "enclosure-thermal-model"],
    readiness: "inventory-and-diagram-only",
  }),
);

const philipsDn145bRows = [
  ["910500465901", "LED10S/830", 13, 1000, 3000, "2026-10-30"],
  ["910500465902", "LED10S/840", 13, 1000, 4000, "2026-10-30"],
  ["910500465903", "LED20S/830", 22.5, 2000, 3000, "2026-10-30"],
  ["910500465904", "LED20S/840", 22.5, 2000, 4000, "2026-11-20"],
] as const;

export const philipsDn145bDownlights = philipsDn145bRows.map(
  ([
    orderCode,
    designation,
    powerW,
    luminousFluxLm,
    colorTemperatureK,
    revision,
  ]) => ({
    id: `philips:${orderCode}`,
    manufacturer: "Philips",
    model: `DN145B ${designation} PSD-E II WH`,
    orderCode,
    category: "lighting-equipment" as const,
    function: "recessed-led-downlight" as const,
    connection: "ac" as const,
    terminals: [
      {
        id: "l",
        group: "L",
        interface: "luminaire-ac-input",
        connector: "driver terminal",
      },
      {
        id: "n",
        group: "N",
        interface: "luminaire-ac-input",
        connector: "driver terminal",
      },
      {
        id: "da-n",
        group: "DA/N",
        interface: "luminaire-control",
        connector: "driver terminal",
      },
      {
        id: "da-ls",
        group: "DA/Ls",
        interface: "luminaire-control",
        connector: "driver terminal",
      },
    ],
    ratings: {
      inputMinV: 220,
      inputMaxV: 240,
      powerW,
      luminousFluxLm,
      colorTemperatureK,
      powerFactor: 0.9,
    },
    conditions: {
      frequencyHz: [50, 60],
      control: "DALI-2",
      protectionClass: "II",
    },
    modelMapping: null,
    source: {
      url: `https://www.docs.signify.com/assets/Leaflet/Philips_PROF/FP/en_AA/${orderCode}_EU.en_AA.PROF.FP.pdf`,
      revision: `Philips fact sheet (${revision})`,
      page: 2,
      supplemental: [
        {
          url: "https://www.signify.com/api/assets/v1/file/Signify/content/444316022141%20MI%20DN145B%20IA1%20PSD-E/DN145B_IA1_PSD_E_installation_instruction.pdf",
          revision: "444316022141 (2019)",
          page: 2,
        },
      ],
    },
    missingFields: ["verified-lighting-model-mapping"],
    readiness: "inventory-and-diagram-only",
  }),
);

export const philipsDn145bPsuDownlights = (
  [
    ["911401805980", "33947499", "830", 3000],
    ["911401806080", "33948199", "840", 4000],
    [
      "911401805780",
      "33945099",
      "830",
      3000,
      "https://www.assets.signify.com/is/content/Signify/911401805780_EU.de_DE.PROF.FP",
      "2025-09-15",
    ],
    [
      "911401805880",
      "33946799",
      "840",
      4000,
      "https://www.assets.lighting.philips.com/is/content/PhilipsLighting/fp911401805880-pss-de_de",
      "2023-10-11",
    ],
  ] as const
).map(
  ([
    orderCode,
    shortOrderCode,
    colourCode,
    colorTemperatureK,
    led6Source,
    date = "2023-04-15",
  ]) => {
    const url =
      led6Source ??
      `https://www.assets.lighting.philips.com/is/content/PhilipsLighting/fp${orderCode}-pss-en_gb`;
    const revision = `Philips fact sheet (${date})`;
    return {
      id: `philips:${orderCode}`,
      manufacturer: "Philips",
      model: `DN145B ${led6Source ? "LED6S" : "LED10S"}/${colourCode} PSU II WH`,
      orderCode,
      category: "lighting-equipment" as const,
      function: "recessed-led-downlight" as const,
      connection: "ac" as const,
      terminals: ["L", "N"].map((group) => ({
        id: group.toLowerCase(),
        group,
        interface: "luminaire-ac-input",
        connector: "two-pole connection unit",
      })),
      ratings: {
        inputMinV: 220,
        inputMaxV: 240,
        powerW: led6Source ? 6.5 : 11,
        luminousFluxLm: led6Source ? 650 : 1100,
        colorTemperatureK,
        powerFactor: 0.9,
        inrushCurrentA: led6Source ? 17.4 : 10.1,
        inrushDurationMs: led6Source ? 0.0016 : 0.0022,
      },
      conditions: {
        frequencyHz: [50, 60],
        control: "On/Off",
        protectionClass: "II",
        shortOrderCode,
      },
      modelMapping: null,
      source: {
        url,
        revision,
        page: 2,
        supplemental: [
          {
            url,
            revision,
            page: 1,
          },
        ],
      },
      missingFields: ["verified-lighting-model-mapping"],
      readiness: "inventory-and-diagram-only",
    };
  },
);

export const wegW22Motors = [
  {
    id: "weg:15833976",
    manufacturer: "WEG",
    model: "W22 IE3 0.75 kW 4P 80 B3T",
    orderCode: "15833976",
    category: "motors-and-motor-driven-equipment" as const,
    function: "three-phase-induction-motor" as const,
    connection: "ac" as const,
    terminals: [],
    ratings: {
      shaftOutputKW: 0.75,
      poles: 4,
      ingressProtection: "IP55",
      operatingPoints: [
        {
          frequencyHz: 50,
          lineVoltageV: [220, 380],
          lineCurrentA: [2.9, 1.68],
          speedRpm: 1430,
          powerFactor: 0.82,
          efficiencyPercent: 82.5,
        },
        {
          frequencyHz: 50,
          lineVoltageV: [230, 400],
          lineCurrentA: [2.92, 1.68],
          speedRpm: 1435,
          powerFactor: 0.78,
          efficiencyPercent: 82.5,
        },
        {
          frequencyHz: 50,
          lineVoltageV: [240, 415],
          lineCurrentA: [2.87, 1.66],
          speedRpm: 1440,
          powerFactor: 0.76,
          efficiencyPercent: 82.5,
        },
        {
          frequencyHz: 60,
          lineVoltageV: [460],
          lineCurrentA: [1.47],
          speedRpm: 1745,
          powerFactor: 0.76,
          efficiencyPercent: 84,
        },
      ],
    },
    conditions: {
      duty: "S1",
      phases: 3,
      loadingPercent: 100,
      supplyWaveform: "sinusoidal",
    },
    modelMapping: null,
    source: {
      url: "https://www.quantum-controls.co.uk/wp-content/uploads/2025/09/DS15833976.pdf",
      revision: "WEG DS15833976 (2025-09-17)",
      page: 1,
    },
    missingFields: ["motor-terminal-diagram", "verified-motor-model-mapping"],
    readiness: "inventory-and-diagram-only",
  },
];

export const wegW22NemaMotors = (
  [
    ["11416668", "00518ET3E184T-W22", 3.7, 1755, 12.9, 6.45, 0.8, 89.5, 9],
    ["11166654", "06018ET3E364T-W22", 45, 1775, 137, 68.3, 0.87, 95, 12],
  ] as const
).map(
  ([
    orderCode,
    model,
    shaftOutputKW,
    speedRpm,
    lowCurrentA,
    highCurrentA,
    powerFactor,
    efficiencyPercent,
    leadCount,
  ]) => ({
    id: `weg:${orderCode}`,
    manufacturer: "WEG",
    model,
    orderCode,
    category: "motors-and-motor-driven-equipment" as const,
    function: "three-phase-induction-motor" as const,
    connection: "ac" as const,
    terminals: Array.from({ length: leadCount }, (_, index) => {
      const label = `T${index + 1}`;
      return {
        id: label.toLowerCase(),
        group: label,
        interface: "motor-winding-lead",
        connector: "winding lead",
      };
    }),
    ratings: {
      shaftOutputKW,
      poles: 4,
      ingressProtection: "IP55",
      operatingPoints: [
        {
          frequencyHz: 60,
          lineVoltageV: [230, 460],
          lineCurrentA: [lowCurrentA, highCurrentA],
          speedRpm,
          powerFactor,
          efficiencyPercent,
        },
      ],
    },
    conditions: {
      duty: "continuous",
      phases: 3,
      loadingPercent: 100,
      supplyWaveform: "sinusoidal",
    },
    modelMapping: null,
    source: {
      url: "https://static.weg.net/medias/downloadcenter/h28/h43/WEG-WMO-iom-explosive-atmospheres-electric-motors-50034162-manual-pt-en-es.pdf",
      revision: "WEG 50034162, Figure 2.2",
      page: 16,
      ...(orderCode === "11166654"
        ? {
            supplemental: [
              {
                url: "https://images.willeelectric.com/EclipseProductSpecs/02379253.pdf",
                revision: "WEG 11166654 data sheet, nameplate drawing",
                page: 4,
              },
            ],
          }
        : {}),
    },
    missingFields: ["verified-motor-model-mapping"],
    readiness: "inventory-and-diagram-only",
  }),
);

// PCNs in NS/NSL order for each catalog voltage. Null marks an unlisted variant.
const chromaloxStripHeaterRows = [
  ["1205", 500, 32, ["129250", "165462"], ["42199", "165470"], [null, null]],
  ["1405", 500, 28, ["142201", "165489"], ["29269", "165497"], [null, null]],
  ["1505", 500, 24, ["142210", "165550"], ["42228", "165518"], [null, null]],
  ["1807", 750, 30, ["142236", "165526"], ["42244", "144928"], [null, null]],
  [
    "1801",
    1000,
    38,
    ["142252", "165534"],
    ["42260", "165542"],
    [null, "165876"],
  ],
  [
    "1901",
    1000,
    36,
    ["142287", "165569"],
    ["29277", "165577"],
    ["42295", "165585"],
  ],
  [
    "2001",
    1100,
    35,
    ["142308", "165593"],
    ["42316", "165606"],
    [null, "165614"],
  ],
  [
    "2401",
    1200,
    34,
    ["142332", "165622"],
    ["42340", "144936"],
    ["42359", "165630"],
  ],
  [
    "2501",
    1300,
    34,
    ["142367", "165649"],
    ["42375", "165657"],
    ["42383", "165665"],
  ],
  [
    "2601",
    1400,
    34,
    ["142391", "165673"],
    ["29285", "144944"],
    ["42404", "165681"],
  ],
  [
    "3015",
    1500,
    32,
    ["142412", "165690"],
    ["42420", "165702"],
    ["42439", "165710"],
  ],
  [
    "3301",
    1500,
    28,
    ["142447", "165729"],
    ["42455", "144952"],
    ["42463", "165737"],
  ],
  [
    "3601",
    1850,
    32,
    ["142471", "165745"],
    ["42480", "144960"],
    ["42498", "165753"],
  ],
  [
    "3802",
    2000,
    32,
    ["142500", "165761"],
    ["42519", "165770"],
    ["42527", "165788"],
  ],
  [
    "4302",
    2100,
    32,
    ["142535", "165796"],
    ["42543", "165809"],
    ["42551", "165817"],
  ],
  [
    "4827",
    2700,
    32,
    ["142560", "165825"],
    ["42578", "165833"],
    ["42586", "165841"],
  ],
  ["5403", 3000, 34, [null, null], ["42594", "165850"], ["42607", "165868"]],
] as const;

export const chromaloxStripHeaters = chromaloxStripHeaterRows.flatMap(
  ([suffix, powerW, wattsPerSquareInch, at120V, at240V, at480V]) =>
    (
      [
        [120, at120V],
        [240, at240V],
        [480, at480V],
      ] as const
    ).flatMap(([ratedVoltageV, [blockCode, leadCode]]) =>
      (
        [
          ["NS", blockCode, "terminal block"],
          ["NSL", leadCode, "wire lead"],
        ] as const
      ).flatMap(([series, orderCode, connector]) =>
        orderCode === null
          ? []
          : [
              {
                id: `chromalox:${orderCode}`,
                manufacturer: "Chromalox",
                model: `${series}-${suffix}`,
                orderCode,
                category: "commercial-and-industrial-loads" as const,
                function: "resistive-strip-heater" as const,
                connection: "ac" as const,
                terminals: ["1", "2"].map((group) => ({
                  id: `terminal-${group}`,
                  group,
                  interface: "heater-element-end",
                  connector,
                })),
                ratings: {
                  powerW,
                  ratedVoltageV,
                  wattsPerSquareInch,
                  maxSheathTemperatureF: 1500,
                },
                conditions: { sheath: "INCOLOY", connectorPosition: "one end" },
                modelMapping: {
                  ratedVoltageV,
                  ratedPowerW: powerW,
                  ratedCurrentA: powerW / ratedVoltageV,
                  ratedResistanceOhm: ratedVoltageV ** 2 / powerW,
                },
                source: {
                  url: "https://content.chromalox.com/-/media/chromalox/documents/product-pdfs/mod/mod-ns-nsl.ashx?hash=1AA75C97D1725328187A941FFA2EF3BE&rev=42411d2bccb147af8d04529c3a494434",
                  revision:
                    "Chromalox NS & NSL catalog (42411d2bccb147af8d04529c3a494434)",
                  page: 1,
                },
                missingFields: ["heater-temperature-dependent-resistance"],
                readiness: "ideal-resistive-nameplate-only",
              },
            ],
      ),
    ),
);

export const stamfordAs480Regulators = [
  {
    id: "stamford:as480",
    manufacturer: "STAMFORD",
    model: "AS480",
    orderCode: null,
    category: "prime-movers-and-generation-auxiliaries" as const,
    function: "alternator-voltage-regulator" as const,
    connection: "ac-dc" as const,
    terminals: [
      ...["7", "8"].map((group) => ({
        id: group,
        group,
        interface: "avr-ac-sensing-and-power",
        connector: "board terminal",
      })),
      ...["F1", "F2"].map((group) => ({
        id: group.toLowerCase(),
        group,
        interface: "avr-exciter-field-output",
        connector: "board terminal",
      })),
    ],
    ratings: {
      inputMinVAc: 100,
      inputMaxVAc: 264,
      continuousOutputA: 5,
      transientOutputA: 7.5,
      transientDurationS: 10,
      minimumFieldResistanceOhm: 15,
      outputVoltagePoints: [
        { inputVAc: 110, outputVDc: 45 },
        { inputVAc: 200, outputVDc: 82 },
      ],
    },
    conditions: {
      supplyFrequencyHz: [50, 60],
      phases: 1,
      externalMountingCurrentDeratePercent: 20,
      currentDeratePercentPerCAbove60C: 5,
    },
    modelMapping: null,
    source: {
      url: "https://www.stamford-avk.com/sites/stamfordavk/files/AS480datasheet.pdf",
      revision: "TD_AS480 AVR_04.08_02_GB",
      page: 1,
      pageLabel: "1–2",
    },
    missingFields: [
      "separate-order-code",
      "avr-auxiliary-terminals",
      "verified-avr-model-mapping",
    ],
    readiness: "inventory-and-diagram-only",
  },
];

const olflexClassic400PRows = [
  ["1312802", 2, "X", 0.5, 4.8, 10, 32, 3],
  ["1312003", 3, "G", 0.5, 5.1, 15, 43, 3],
  ["1312803", 3, "X", 0.5, 5.1, 15, 43, 3],
  ["1312004", 4, "G", 0.5, 5.7, 19.2, 50, 3],
  ["1312804", 4, "X", 0.5, 5.7, 19.2, 50, 3],
  ["1312005", 5, "G", 0.5, 6.2, 24, 59, 3],
  ["1312805", 5, "X", 0.5, 6.2, 24, 59, 3],
  ["1312007", 7, "G", 0.5, 6.7, 34, 73, 3],
  ["1312807", 7, "X", 0.5, 6.7, 34, 73, 3],
  ["1312010", 10, "G", 0.5, 8.6, 48, 109, 3],
  ["1312012", 12, "G", 0.5, 8.9, 57.6, 125, 3],
  ["1312018", 18, "G", 0.5, 10.5, 87, 180, 3],
  ["1312025", 25, "G", 0.5, 12.4, 120, 250, 3],
  ["1312034", 34, "G", 0.5, 14.3, 164, 333, 3],
  ["1312041", 41, "G", 0.5, 15.7, 197, 400, 3],
  ["1312852", 2, "X", 0.75, 5.4, 14.4, 41, 3],
  ["1312103", 3, "G", 0.75, 5.7, 21.6, 51, 3],
  ["1312853", 3, "X", 0.75, 5.7, 21.6, 51, 3],
  ["1312104", 4, "G", 0.75, 6.2, 28.8, 62, 3],
  ["1312854", 4, "X", 0.75, 6.2, 28.8, 62, 3],
  ["1312105", 5, "G", 0.75, 6.7, 36, 74, 3],
  ["1312855", 5, "X", 0.75, 6.7, 36, 74, 3],
  ["1312107", 7, "G", 0.75, 7.3, 50, 97, 3],
  ["1312857", 7, "X", 0.75, 7.3, 50, 97, 3],
  ["1312110", 10, "G", 0.75, 9.6, 72, 142, 3],
  ["1312112", 12, "G", 0.75, 9.9, 86.4, 163, 3],
  ["1312118", 18, "G", 0.75, 11.7, 129.6, 234, 3],
  ["1312125", 25, "G", 0.75, 13.8, 180, 324, 3],
  ["1312134", 34, "G", 0.75, 15.9, 244.8, 431, 3],
  ["1312141", 41, "G", 0.75, 17.4, 295.2, 529, 3],
  ["1312902", 2, "X", 1, 5.7, 19.2, 48, 3],
  ["1312203", 3, "G", 1, 6, 28.8, 61, 3],
  ["1312903", 3, "X", 1, 6, 28.8, 61, 3],
  ["1312204", 4, "G", 1, 6.5, 38.4, 74, 4],
  ["1312904", 4, "X", 1, 6.5, 38.4, 74, 4],
  ["1312205", 5, "G", 1, 7.1, 48, 89, 4],
  ["1312905", 5, "X", 1, 7.1, 48, 89, 4],
  ["1312207", 7, "G", 1, 8, 67, 116, 4],
  ["1312210", 10, "G", 1, 10.2, 96, 171, 4],
  ["1312212", 12, "G", 1, 10.5, 115, 197, 4],
  ["1312218", 18, "G", 1, 12.7, 173, 289, 4],
  ["1312225", 25, "G", 1, 14.7, 240, 412, 4],
  ["1312234", 34, "G", 1, 17.1, 326.4, 532, 4],
  ["1312241", 41, "G", 1, 18.8, 393.6, 638, 4],
  ["1312952", 2, "X", 1.5, 6.3, 29, 63, 4],
  ["1312303", 3, "G", 1.5, 6.7, 43, 79, 4],
  ["1312953", 3, "X", 1.5, 6.7, 43, 79, 4],
  ["1312304", 4, "G", 1.5, 7.2, 58, 98, 4],
  ["1312954", 4, "X", 1.5, 7.2, 58, 98, 4],
  ["1312305", 5, "G", 1.5, 8.1, 72, 121, 4],
  ["1312955", 5, "X", 1.5, 8.1, 72, 121, 4],
  ["1312307", 7, "G", 1.5, 8.9, 101, 159, 4],
  ["1312957", 7, "X", 1.5, 8.9, 101, 159, 4],
  ["1312312", 12, "G", 1.5, 12, 173, 268, 4],
  ["1312318", 18, "G", 1.5, 14.4, 259.5, 392, 4],
  ["1312325", 25, "G", 1.5, 16.9, 360, 531, 4],
  ["1312334", 34, "G", 1.5, 19.4, 489.6, 722, 4],
  ["1312341", 41, "G", 1.5, 21.3, 590.4, 867, 4],
  ["1312403", 3, "G", 2.5, 8.1, 72, 132, 4],
  ["1312404", 4, "G", 2.5, 8.9, 96, 163, 4],
  ["1312405", 5, "G", 2.5, 10, 120, 186, 4],
  ["1312407", 7, "G", 2.5, 11.1, 168, 267, 4],
  ["1312412", 12, "G", 2.5, 14.8, 288, 445, 4],
  ["1312504", 4, "G", 4, 10.8, 154, 237, 4],
  ["1312505", 5, "G", 4, 12.1, 192, 291, 4],
  ["1312507", 7, "G", 4, 13.4, 269, 391, 4],
  ["1312604", 4, "G", 6, 13, 230.4, 327, 4],
  ["1312605", 5, "G", 6, 14.5, 288, 424, 5],
  ["1312607", 7, "G", 6, 16, 403, 580, 5],
  ["1312614", 4, "G", 10, 16.2, 384, 567, 5],
  ["1312615", 5, "G", 10, 18.1, 480, 695, 5],
  ["1312617", 7, "G", 10, 20, 672, 937, 5],
  ["1312624", 4, "G", 16, 18.8, 614.4, 1064, 5],
] as const;

const olflexClassic400PDesinaRows = [
  ["1312970", 4, "G", 1.5, 7.2, 58, 98, 5],
  ["1312981", 7, "G", 1.5, 8.8, 101, 159, 5],
  ["1312983", 11, "G", 1.5, 11.6, 158, 228, 5],
  ["1312973", 4, "G", 2.5, 8.9, 96, 163, 5],
  ["1312974", 4, "G", 4, 10.8, 154, 237, 5],
  ["1312975", 4, "G", 6, 13, 230.4, 350, 5],
  ["1312976", 4, "G", 10, 16.2, 384, 567, 5],
  ["1312978", 4, "G", 25, 23.5, 960, 1582, 5],
] as const;

const olflex400PSource = {
  url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/harsh-conditions/high-mechanical-and-chemical-resistance/oelflex-classic-400-p.html?type=1664268841",
  revision: "LAPP PN 0456 / 02_03.16 (2025-07-14)",
  nominalU0V: 300,
  nominalUV: 500,
  shielded: false,
  numberedCores: true,
};

export const olflexClassic400PCables = [
  ...metricLappCables(olflexClassic400PRows, {
    ...olflex400PSource,
    family: "ÖLFLEX CLASSIC 400 P",
  }),
  ...metricLappCables(olflexClassic400PDesinaRows, {
    ...olflex400PSource,
    family: "ÖLFLEX CLASSIC 400 P DESINA",
  }),
];

const olflexClassic415CpRows = [
  ["1314000", 2, "X", 0.5, 5.8, 36, 45, 3],
  ["1314001", 3, "G", 0.5, 6.1, 43, 59, 3],
  ["1314002", 3, "X", 0.5, 6.1, 43, 59, 3],
  ["1314003", 4, "G", 0.5, 6.5, 49, 83, 3],
  ["1314004", 4, "X", 0.5, 6.5, 49, 83, 3],
  ["1314005", 5, "G", 0.5, 7, 57, 96, 3],
  ["1314006", 5, "X", 0.5, 7, 57, 96, 3],
  ["1314007", 7, "G", 0.5, 7.5, 69, 136, 3],
  ["1314008", 7, "X", 0.5, 7.5, 69, 136, 3],
  ["1314010", 12, "G", 0.5, 9.9, 104, 200, 3],
  ["1314011", 12, "X", 0.5, 9.9, 104, 200, 3],
  ["1314012", 18, "G", 0.5, 11.5, 141, 275, 3],
  ["1314013", 18, "X", 0.5, 11.5, 141, 275, 3],
  ["1314014", 25, "G", 0.5, 13.4, 211, 350, 3],
  ["1314015", 25, "X", 0.5, 13.4, 211, 350, 3],
  ["1314017", 2, "X", 0.75, 6.2, 43, 56, 3],
  ["1314018", 3, "G", 0.75, 6.5, 52, 70, 3],
  ["1314019", 3, "X", 0.75, 6.5, 52, 70, 3],
  ["1314020", 4, "G", 0.75, 7, 61, 95, 3],
  ["1314021", 4, "X", 0.75, 7, 61, 95, 3],
  ["1314022", 5, "G", 0.75, 7.7, 72, 130, 3],
  ["1314023", 5, "X", 0.75, 7.7, 72, 130, 3],
  ["1314024", 7, "G", 0.75, 8.3, 89, 168, 3],
  ["1314025", 7, "X", 0.75, 8.3, 89, 168, 3],
  ["1314026", 12, "G", 0.75, 10.9, 138, 232, 3],
  ["1314027", 18, "G", 0.75, 12.7, 211, 315, 3],
  ["1314028", 25, "G", 0.75, 14.8, 280, 435, 3],
  ["1314029", 25, "X", 0.75, 14.8, 280, 435, 3],
  ["1314032", 2, "X", 1, 6.5, 51, 84, 3],
  ["1314033", 3, "G", 1, 6.8, 62, 110, 3],
  ["1314034", 3, "X", 1, 6.8, 62, 110, 3],
  ["1314035", 4, "G", 1, 7.3, 74, 130, 3],
  ["1314036", 4, "X", 1, 7.3, 74, 130, 3],
  ["1314037", 5, "G", 1, 8.1, 88, 156, 4],
  ["1314038", 5, "X", 1, 8.1, 88, 156, 4],
  ["1314039", 7, "G", 1, 8.8, 112, 192, 4],
  ["1314040", 7, "X", 1, 8.8, 112, 192, 4],
  ["1314041", 12, "G", 1, 11.5, 185, 285, 4],
  ["1314042", 18, "G", 1, 13.9, 268, 395, 4],
  ["1314043", 25, "G", 1, 15.9, 354, 656, 4],
  ["1314046", 2, "X", 1.5, 7.1, 65, 97, 4],
  ["1314047", 3, "G", 1.5, 7.5, 82, 125, 4],
  ["1314048", 3, "X", 1.5, 7.5, 82, 125, 4],
  ["1314049", 4, "G", 1.5, 8.2, 100, 165, 4],
  ["1314050", 4, "X", 1.5, 8.2, 100, 165, 4],
  ["1314051", 5, "G", 1.5, 8.9, 119, 193, 4],
  ["1314052", 5, "X", 1.5, 8.9, 119, 193, 4],
  ["1314053", 7, "G", 1.5, 9.9, 154, 245, 4],
  ["1314054", 7, "X", 1.5, 9.9, 154, 245, 4],
  ["1314055", 12, "G", 1.5, 13, 268, 365, 4],
  ["1314056", 18, "G", 1.5, 15.6, 373, 553, 4],
  ["1314057", 25, "G", 1.5, 17.9, 530, 734, 4],
  ["1314058", 34, "G", 1.5, 20.8, 683, 944, 4],
  ["1314061", 3, "G", 2.5, 8.9, 118, 188, 4],
  ["1314062", 4, "G", 2.5, 9.9, 147, 236, 4],
  ["1314063", 5, "G", 2.5, 11, 176, 270, 4],
  ["1314064", 7, "G", 2.5, 11.9, 253, 340, 4],
  ["1314065", 12, "G", 2.5, 16, 355, 589, 4],
  ["1314066", 18, "G", 2.5, 19, 569, 978, 4],
  ["1314067", 25, "G", 2.5, 22.2, 827, 1358, 4],
  ["1314068", 4, "G", 4, 11.6, 248, 305, 4],
  ["1314070", 7, "G", 4, 14.4, 355, 500, 4],
  ["1314071", 4, "G", 6, 14.2, 343, 440, 4],
  ["1314073", 7, "G", 6, 17, 505, 672, 4],
  ["1314074", 4, "G", 10, 17.2, 535, 710, 4],
  ["1314075", 4, "G", 16, 20.2, 800, 1050, 4],
  ["1314076", 4, "G", 25, 25.1, 1075, 1570, 4],
  ["1314077", 4, "G", 35, 28, 1576, 2070, 5],
] as const;

export const olflexClassic415CpCables = metricLappCables(
  olflexClassic415CpRows,
  {
    family: "ÖLFLEX CLASSIC 415 CP",
    url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/harsh-conditions/high-mechanical-and-chemical-resistance/oelflex-classic-415-cp.html?type=1664268841",
    revision: "LAPP PN 0456 / 02_03.16 (2026-01-25)",
    nominalU0V: 300,
    nominalUV: 500,
    shielded: true,
    coreToShieldTestVoltageV: 2000,
  },
);

const olflex440PRows = [
  ["0012800", 2, "X", 0.5, 5.8, 10, 39, 4],
  ["0012801", 3, "G", 0.5, 6.1, 14, 46, 4],
  ["0012802", 4, "G", 0.5, 6.6, 19, 53, 4],
  ["0012803", 5, "G", 0.5, 7.3, 24, 65, 4],
  ["0012804", 7, "G", 0.5, 8.8, 34, 92, 4],
  ["0012805", 12, "G", 0.5, 10.9, 58, 149, 4],
  ["0012806", 18, "G", 0.5, 12.9, 86, 207, 4],
  ["0012807", 25, "G", 0.5, 15.7, 120, 274, 4],
  ["0012813", 2, "X", 0.75, 6.2, 14, 48, 4],
  ["0012814", 3, "G", 0.75, 6.5, 22, 53, 4],
  ["0012815", 4, "G", 0.75, 7.1, 29, 67, 4],
  ["0012816", 5, "G", 0.75, 8, 36, 81, 4],
  ["0012817", 7, "G", 0.75, 9.7, 50, 119, 4],
  ["0012818", 12, "G", 0.75, 11.7, 86, 193, 4],
  ["0012819", 18, "G", 0.75, 14.1, 130, 269, 4],
  ["0012820", 25, "G", 0.75, 17.1, 180, 378, 4],
  ["0012825", 2, "X", 1, 6.5, 19, 57, 4],
  ["0012826", 3, "G", 1, 6.9, 29, 61, 4],
  ["0012827", 4, "G", 1, 7.7, 38, 82, 4],
  ["0012828", 5, "G", 1, 8.4, 48, 107, 4],
  ["0012829", 7, "G", 1, 10.2, 67, 138, 4],
  ["0012830", 12, "G", 1, 12.6, 115, 215, 4],
  ["0012831", 18, "G", 1, 14.9, 173, 328, 4],
  ["0012832", 25, "G", 1, 18.1, 240, 479, 4],
  ["0012833", 34, "G", 1, 20.6, 326, 616, 4],
  ["0012834", 41, "G", 1, 22.4, 394, 727, 4],
  ["0012837", 2, "X", 1.5, 7.1, 29, 73, 4],
  ["0012838", 3, "G", 1.5, 7.5, 43, 96, 4],
  ["0012839", 4, "G", 1.5, 8.4, 58, 105, 4],
  ["0012840", 5, "G", 1.5, 9.4, 72, 133, 4],
  ["0012841", 7, "G", 1.5, 11.4, 101, 175, 4],
  ["0012842", 12, "G", 1.5, 14, 173, 309, 4],
  ["0012843", 18, "G", 1.5, 16.6, 259, 458, 4],
  ["0012844", 25, "G", 1.5, 20.1, 360, 635, 5],
  ["0012846", 41, "G", 1.5, 25.1, 590, 1003, 5],
  ["0012850", 3, "G", 2.5, 9.2, 72, 142, 5],
  ["0012851", 4, "G", 2.5, 10, 96, 184, 5],
  ["0012852", 5, "G", 2.5, 11.2, 120, 220, 5],
  ["0012853", 7, "G", 2.5, 13.8, 168, 294, 5],
  ["0012854", 12, "G", 2.5, 16.9, 288, 489, 5],
] as const;

export const olflex440PCables = metricLappCables(olflex440PRows, {
  family: "ÖLFLEX 440 P",
  url: "https://products.lappgroup.com/online-catalogue/power-and-control-cables/harsh-conditions/high-mechanical-and-chemical-resistance/oelflex-440-p.html?type=1664268841",
  revision: "LAPP PN 0456 / 02_03.16 (2025-07-15)",
  nominalU0V: 300,
  nominalUV: 500,
  testVoltageV: 3000,
  shielded: false,
  numberedCores: true,
});

const hpsImperatorSource = {
  url: "https://emea.hammondpowersolutions.com/-/media/Project/HPS/shared/Product-documents/Product-Catalogs/HPSStandardProductCatalogHTP16.pdf",
  revision: "HPS Transformer Product Catalog HTP-16",
};

export const hpsImperatorEfTransformers = (
  [
    {
      group: "E",
      primaryVoltagePairsV: [
        [208, 416],
        [200, 400],
        [190, 380],
      ],
      schematicPage: 67,
      rows: [
        ["PH50SP", 50, 0.42, 0.21],
        ["PH75SP", 75, 0.63, 0.31],
        ["PH100SP", 100, 0.83, 0.42],
        ["PH150SP", 150, 1.25, 0.63],
        ["PH250SP", 250, 2.08, 1.04],
        ["PH350SP", 350, 2.92, 1.46],
        ["PH500SP", 500, 4.17, 2.08],
        ["PH750SP", 750, 6.25, 3.13],
        ["PH1000SP", 1000, 8.33, 4.17],
      ],
    },
    {
      group: "F",
      primaryVoltagePairsV: [
        [120, 240],
        [115, 230],
        [110, 220],
      ],
      schematicPage: 68,
      rows: [
        ["PH50PP", 50, 0.42, 0.21],
        ["PH75PP", 75, 0.63, 0.31],
        ["PH100PP", 100, 0.83, 0.42],
        ["PH150PP", 150, 1.25, 0.63],
        ["PH250PP", 250, 2.08, 1.04],
        ["PH350PP", 350, 2.92, 1.46],
        ["PH500PP", 500, 4.17, 2.08],
        ["PH750PP", 750, 6.25, 3.13],
        ["PH1000PP", 1000, 8.33, 4.17],
        ["PH1500PP", 1500, 12.5, 6.25],
      ],
    },
  ] as const
).flatMap(({ group, primaryVoltagePairsV, schematicPage, rows }) =>
  rows.map(([model, apparentVA, outputAt120V, outputAt240V]) => ({
    id: `hammond-power-solutions:${model.toLowerCase()}`,
    manufacturer: "Hammond Power Solutions",
    model,
    orderCode: model,
    category: "transformers" as const,
    function: "dual-voltage-control-transformer" as const,
    connection: "passive" as const,
    terminals: (
      [
        ["HV", 8, "transformer-primary-terminal"],
        ["LV", apparentVA <= 100 ? 6 : 7, "transformer-secondary-terminal"],
      ] as const
    ).flatMap(([side, count, terminalInterface]) =>
      Array.from({ length: count }, (_, index) => ({
        id: `${side.toLowerCase()}-${index + 1}`,
        group: `${side} ${index + 1}`,
        interface: terminalInterface,
        connector: "numbered terminal",
      })),
    ),
    ratings: {
      apparentVA,
      primaryVoltagePairsV,
      secondaryVoltagePairsV: [
        [120, 240],
        [115, 230],
        [110, 220],
      ],
      outputAt120V,
      outputAt240V,
      frequencyHz: [50, 60],
    },
    conditions: {
      catalogueGroup: group,
      wiringConfiguration: "source schematic required",
    },
    modelMapping: null,
    source: {
      ...hpsImperatorSource,
      page: 38,
      pageLabel: "38",
      supplemental: [{ ...hpsImperatorSource, page: schematicPage }],
    },
    missingFields: ["verified-transformer-model-mapping"],
    readiness: "inventory-and-diagram-only",
  })),
);

export const componentBank = [
  ...pvModules,
  ...ic60nBreakers,
  ...iidRccbs,
  ...iswSwitches,
  ...iemMeters,
  ...iem205xMeters,
  ...iem24xxMeters,
  ...ictContactors,
  ...ic60hBreakers,
  ...ic60lBreakers,
  ...rm17Relays,
  ...linergyDsBlocks,
  ...linergyDsFourPoleBlocks,
  ...linergyNeutralBars,
  ...linergyEarthBars,
  ...phoenixPtPeTerminals,
  ...abl6Transformers,
  ...abt7pduTransformers,
  ...hpsImperatorEfTransformers,
  ...victronAgmSuperCycle,
  ...victronGelDeepCycle,
  ...apcSmvUps,
  ...victronVeDirect230,
  ...victronVeDirect120,
  ...evlinkHomeStations,
  ...altivar320CompactDrives,
  ...olflexClassic110Cables,
  ...olflexClassic110CyCables,
  ...olflexClassic100750Cables,
  ...olflexClassic100500Cables,
  ...olflexClassic110BlackCables,
  ...olflexClassic110HCables,
  ...olflexClassic110ChCables,
  ...olflexClassic115CyCables,
  ...olflexClassic110CyBlackCables,
  ...olflexClassic135ChCables,
  ...olflexClassic135ChBlackCables,
  ...olflexClassic130HCables,
  ...olflexClassic400PCables,
  ...olflexClassic415CpCables,
  ...olflex440PCables,
  ...stamfordWinding311Alternators,
  ...spacialS3hdEnclosures,
  ...philipsDn145bDownlights,
  ...philipsDn145bPsuDownlights,
  ...wegW22Motors,
  ...wegW22NemaMotors,
  ...chromaloxStripHeaters,
  ...stamfordAs480Regulators,
];

export function componentBankCsv(
  records: readonly (typeof componentBank)[number][],
) {
  const columns = Object.keys(
    pvModules[0],
  ) as (keyof (typeof componentBank)[number])[];
  const field = (value: unknown) => {
    const serialized =
      value !== null && typeof value === "object"
        ? JSON.stringify(value)
        : String(value ?? "");
    return `"${serialized.replaceAll('"', '""')}"`;
  };
  return (
    [
      columns.join(","),
      ...records.map((record) =>
        columns.map((column) => field(record[column])).join(","),
      ),
    ].join("\r\n") + "\r\n"
  );
}
