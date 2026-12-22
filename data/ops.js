/* Positions, airports, gates, commands and scratchpads.
   Edit the numbers here. A few sentences in js/places.js and js/seattle.js repeat a frequency
   or an altitude, so search the folder for the old number after you change one.
   Altitudes are in hundreds of feet. Document numbers point at data/docs.js. */
window.ZSE = window.ZSE || {};

/* ---------------------------------------------------------------- positions
   [callsign, name, frequency, what it works, position letter] */
ZSE.positions = {
  sea: [
    ['SEA_DEL', 'Clearance Delivery', '128.000', 'Combines to Ground'],
    ['SEA_GND', 'Ground', '121.700', 'Combines to Tower East'],
    ['SEA_E_TWR', 'Tower East', '119.900', '16L, 34R, 16C and 34C. The one that stays open', 'E'],
    ['SEA_W_TWR', 'Tower West', '120.950', '16R and 34L. Combines to Tower East', 'W'],
    ['SEA_N_RMP', 'North Ramp', '126.875', 'Combines to Ground'],
    ['SEA_S_RMP', 'South Ramp', '122.275', 'Combines to North Ramp']
  ],
  s46: [
    ['SEA_W_APP', 'Arrival West', '125.600', 'MARNR, JAWBN, HAWKZ, OLM. The one that stays open', 'W'],
    ['SEA_E_APP', 'Arrival East', '123.900', 'GLASR, CHINS, SKYKO, DEVYN', 'E'],
    ['SEA_F_APP', 'Final', '133.650', 'SEA finals', 'F'],
    ['SEA_D_APP', 'Boeing', '125.900', 'BFI arrivals. Some charts call it O in north flow', 'D'],
    ['SEA_Y_DEP', 'Departure West', '120.400', 'West and south gates', 'Y'],
    ['SEA_A_DEP', 'Departure East', '119.200', 'North and east gates', 'A'],
    ['SEA_N_APP', 'McChord', '126.500', 'TCM, GRF, OLM', 'N'],
    ['SEA_K_APP', 'Bremerton', '127.100', 'PWT, TIW, SHN', 'K'],
    ['SEA_P_APP', 'Paine', '128.500', 'PAE, AWO, S43', 'P']
  ],
  pdx: [
    ['PDX_DEL', 'Clearance Delivery', '120.125', 'Combines to Ground'],
    ['PDX_H_DEL', 'Gate Hold', '127.850', 'Only when gate holds are on'],
    ['PDX_GND', 'Ground', '121.900', ''],
    ['PDX_O_TWR', 'Tower 2', '123.775', '10R, 28L, 3, 21 and the tower airspace', '2'],
    ['PDX_W_TWR', 'Tower 1', '118.700', '10L, 28R and Pearson Advisory', '1'],
    ['PDX_V_TWR', 'Pearson Advisory', '119.000', 'KVUO']
  ],
  p80: [
    ['PDX_D_APP', 'Hood', '118.100', 'South and east. The one that stays open', 'D'],
    ['PDX_N_APP', 'North', '124.350', 'North side, HHOOD and KRATR arrivals', 'N'],
    ['PDX_V_APP', 'Newberg', '126.000', 'Low altitude south, TTD, UAO', 'V'],
    ['PDX_F_APP', 'Final', '126.900', 'PDX finals', 'F']
  ],
  bfi: [
    ['BFI_DEL', 'Clearance Delivery', '132.400', ''],
    ['BFI_GND', 'Ground', '121.900', ''],
    ['BFI_W_TWR', 'Tower West', '120.600', '14R and 32L, VFR to the west', 'W'],
    ['BFI_E_TWR', 'Tower East', '118.300', '14L and 32R, VFR to the east', 'E']
  ],
  geg: [
    ['GEG_DEL', 'Clearance Delivery', '127.550', ''],
    ['GEG_GND', 'Ground', '121.900', ''],
    ['GEG_TWR', 'Tower', '118.300', '5 NM, at or below 4,500'],
    ['GEG_W_APP', 'West Radar', '123.750', 'Surface to 12,000', 'W'],
    ['GEG_E_APP', 'East Radar', '133.350', 'Surface to 12,000', 'E'],
    ['PSC_APP', 'Pasco Radar', '128.750', 'Surface to 10,000', 'P'],
    ['YKM_APP', 'Yakima Radar', '123.800', 'Surface to 10,000', 'Y']
  ],
  other: [
    ['EUG_E_APP', 'Cascade Approach, Eugene', '119.600', 'Surface to 9,000', 'E'],
    ['EUG_M_APP', 'Cascade Approach, Medford', '124.300', 'Surface to 11,000', 'M'],
    ['MWH_APP', 'Grant County Approach', '126.400', 'Surface to 10,000', 'A'],
    ['LMT_APP', 'Kingsley Approach', '123.675', 'Surface to 11,000', 'L'],
    ['NUW_E_APP', 'Whidbey East', '120.700', 'At or below 9,000', 'E'],
    ['NUW_W_APP', 'Whidbey West', '118.200', 'At or below 9,000. Combines to East', 'W']
  ]
};

/* Center sectors: frequency and what it mostly works */
ZSE.sectors = {
  '01': ['120.300', 'CHINS arrivals. Takes all of area A when combined'],
  '02': ['128.300', 'HAWKZ and OLM arrivals'],
  '03': ['125.100', 'MARNR and JAWBN arrivals'],
  '12': ['134.950', 'Vancouver arrivals, Bellingham'],
  '31': ['127.050', 'GLASR arrivals'],
  '32': ['126.600', 'KRATR arrivals to Portland'],
  '04': ['124.200', 'Low altitude west of Portland'],
  '05': ['128.150', 'Portland southeast and northwest'],
  '06': ['125.800', 'Eugene and TMBRS. Low altitude for area B when combined'],
  '34': ['119.650', 'HHOOD arrivals'],
  '35': ['126.150', 'Redmond and Bend'],
  '16': ['135.450', 'HHOOD high. Takes the whole ARTCC when combined'],
  '42': ['132.075', 'TMBRS high, Oakland border'],
  '46': ['121.350', 'HAWKZ high'],
  '07': ['128.450', 'GLASR high'],
  '08': ['123.950', 'Spokane, Pasco, Missoula'],
  '09': ['132.600', 'Yakima, Pasco, Pendleton'],
  '11': ['119.225', 'GLASR high, far east. The SOP prints 119.650, which is S34'],
  '18': ['126.100', 'Spokane ZOOMR arrivals, Moses Lake'],
  '47': ['118.550', 'CHINS high'],
  '48': ['118.625', 'Eastbound departures high. Takes area C when combined'],
  '10': ['127.600', 'Klamath Falls'],
  '13': ['135.350', 'Seattle northbound'],
  '14': ['134.900', 'Portland northbound. Takes area D high when combined'],
  '15': ['135.150', 'Bay Area southbound'],
  '30': ['124.850', 'Medford'],
  '36': ['127.550', 'Eugene and Medford']
};
ZSE.areas = { A: 'Seattle', B: 'Portland', C: 'Spokane', D: 'Southern Oregon' };
ZSE.combos = [
  { n: 'One controller', open: ['16'], own: () => '16', text: 'S16 takes everything on 135.450.' },
  { n: 'Two', open: ['01', '16'], own: s => 'AC'.includes(s.area) ? '01' : '16', text: 'S01 takes areas A and C. S16 takes B and D.' },
  { n: 'Three', open: ['01', '06', '16'], own: (s, hi) => s.area === 'A' ? '01' : hi ? '16' : '06', text: 'S01 takes area A. S06 takes B, C and D up to FL230. S16 takes them from FL240.' },
  { n: 'Four', open: ['01', '16', '48', '14'], own: s => ({ A: '01', B: '16', C: '48', D: '14' })[s.area], text: 'One area each: S01, S16, S48 and S14.' },
  { n: 'Every sector', open: 'all', own: s => s.id, text: 'Every sector open.' }
];
ZSE.mit = [
  { from: '03', to: '32', mi: 10, what: 'KRATR and HELNS arrivals via SEA' },
  { from: '32', to: '12', mi: 10, what: 'GRIZZ arrivals via PAE' },
  { from: '05', to: '35', mi: 15, what: 'Redmond arrivals' },
  { from: '06', to: '35', mi: 15, what: 'Redmond arrivals' }
];
ZSE.centerRules = [
  ['Sector to sector', 'Released for 30 degree turns and speeds. Area A adds descent on S46 arrivals, area B adds descent on P80 arrivals.'],
  ['Going high', 'A climbing aircraft is assigned FL230 before S16 and the other highs take it.'],
  ['Going low', 'A descending aircraft is assigned FL240.'],
  ['On a STAR', 'Put the lowest altitude on the procedure in as the interim. The data block always shows what is assigned.'],
  ['GLASR', 'S07 gives pilot discretion to FL240 before S31.'],
  ['HHOOD', 'S16 gives pilot discretion to FL240, and S34 has the frequency before FL260.'],
  ['TMBRS', 'S42 gives pilot discretion to FL240, and S06 has the frequency before FL260. S42 sequences Q1, Q3 and Q5 to S15.'],
  ['HAWKZ and OLM', 'S46 (the sector) gives pilot discretion to FL240 and hands to S02 at least 40 NM south of BTG.'],
  ['Redmond', 'From S05: above 15,000 descend to 15,000, below that the right altitude for direction. From S06: odd, at or below 13,000, and point out to S05 above 14,000.']
];
ZSE.prefixes = [['S', 'Seattle TRACON'], ['P', 'Portland TRACON'], ['G', 'Spokane'], ['E', 'Eugene, Medford'], ['M', 'Moses Lake'], ['L', 'Kingsley'], ['N', 'Whidbey'], ['U', 'Salt Lake Center (U33)'], ['O', 'Oakland Center'], ['V', 'Vancouver Center'], ['Q', 'Edmonton Center']];
ZSE.hotlines = [
  ['Vancouver', 'S7, S8, S11, S18 with Vancouver', '141.100'],
  ['Vancouver South', 'S12', '183.800'],
  ['Vancouver Arrival', 'S12', '183.500'],
  ['Vancouver West', 'S03', '185.200'],
  ['Oakland', 'ZOA and ZSE', '192.000'],
  ['Salt Lake', 'ZSE and ZLC', '194.000']
];

/* TRACON positions: who takes it when it is closed */
ZSE.cover = {
  s46: { E: 'W', F: 'W', D: 'W', A: 'Y', Y: 'W', K: 'N', N: 'Y', P: 'E', W: null },
  p80: { F: 'N', N: 'D', V: 'D', D: null }
};

/* ---------------------------------------------------------------- SEA gate table (S46-SEA LOA, attachment 5)
   [gate, who, SEA radials, route, SID south, SID north, frequency letter south, north] */
ZSE.seaGates = [
  ['P', 'A', '327-008', 'V23 or vectors to PAE', 'MONTN', 'SEA', 'A', 'A'],
  ['P', 'B, C, D at 11,000 or lower', '327-008', 'V23 or vectors to PAE', 'MONTN', 'MONTN', 'A', 'A'],
  ['P', 'B, C, D at 12,000 or higher', '327-008', 'V23 or vectors to PAE', 'SEA', 'SEA', 'Y', 'A'],
  ['J', 'A', '009-042', 'J503, J505 or vectors to ALPSE', 'MONTN', 'SEA', 'A', 'A'],
  ['J', 'B, C, D', '009-040', 'J503 or vectors', 'SEA', 'SEA', 'A', 'A'],
  ['T', 'A', '043-103', 'J12, J70, J90 or vectors to NORMY', 'MONTN', 'MONTN', 'A', 'A'],
  ['T', 'B, C, D', '041-085', 'V120, J12, J70, J90, SEA 072 radial', 'SEA', 'SEA', 'A', 'A'],
  ['ZAD', 'A', '', 'ZADON', 'MONTN', 'MONTN', 'A', 'A'],
  ['ZAD', 'B, C, D', '', 'ZADON', 'SEA', 'SEA', 'A', 'A'],
  ['M', 'Any. J20 below FL230 is rerouted here', '086-123', 'V2, V298, SEA 088 radial', 'MONTN', 'MONTN', 'A', 'A'],
  ['A', 'Any. J20 at FL230 or higher is rerouted here', '104-160', 'J5, SEA 146 radial', 'SUMMA', 'SUMMA', 'Y', 'A'],
  ['Q', 'A and B', '161-178', 'HELNS, BUWZO, SEA 161 radial', 'SEA', 'SEA', 'Y', 'Y'],
  ['E', 'B, C, D between 10,000 and FL230', '161-178', 'V495, J1, SEA 168 radial', 'SEA', 'SEA', 'Y', 'Y'],
  ['F', 'B, C, D below 10,000', '161-178', 'V23, SEA 178 radial', 'SEA', 'SEA', 'Y', 'Y'],
  ['L', 'B, C, D', '', 'OLM, V287 southbound', 'SEA', 'SEA', 'Y', 'Y'],
  ['U', 'B, C, D', '', 'OLM, V165 southbound', 'SEA', 'SEA', 'Y', 'Y'],
  ['I', 'B, C, D', '', 'OLM, V187 southbound', 'SEA', 'SEA', 'Y', 'Y'],
  ['Z', 'Between 10,000 and FL230', '179-230', 'V27, J70, SEA 230 radial', 'ELMAA', 'ELMAA', 'Y', 'Y'],
  ['Z', 'At FL230 or higher', '161-230', 'J70, SEA 230 radial', 'ELMAA', 'ELMAA', 'Y', 'Y'],
  ['ZFM', 'Above FL240', '161-230', 'HAROB', 'HAROB', 'HAROB', 'Y', 'Y'],
  ['Y', 'At 10,000 or higher', '231-326', 'J523, SEA 281 radial', 'SEA', 'SEA', 'Y', 'Y'],
  ['Y', 'Below 10,000', '231-326', 'V4, V495, SEA 310 radial', 'SEA', 'SEA', 'Y', 'Y'],
  ['YFM', 'Above 10,000', '231-326', 'BANGR', 'BANGR', 'BANGR', 'Y', 'Y']
];
/* North flow, 2200 to 0600 local, Group A only */
ZSE.seaNight = [['E, Q and A', 'OZWLD', 'Y'], ['ZFM', 'HAROB', 'Y'], ['P, J, ZAD, T and M', 'JEFPO', 'Y']];

/* Exit letters around SEA for the picture: letter, gate name, magnetic radial it is drawn at, how far out (0 to 1) */
ZSE.gateDial = [
  ['P', 'PAE', 337], ['J', 'ALPSE', 355], ['ZAD', 'ZADON', 57], ['T', 'NORMY', 76], ['M', 'VAMPS', 100], ['A', 'SUMMA', 146], ['Q', 'BUWZO', 163], ['E', 'ALDER', 176],
  ['F', 'V23', 188], ['L', 'V287', 201], ['U', 'V165', 213], ['I', 'V187', 225], ['Z', 'ELMAA', 238], ['ZFM', 'HAROB', 251], ['YFM', 'BANGR', 276], ['Y', 'ARRIE', 291]
];

/* ---------------------------------------------------------------- scratchpads */
ZSE.exitLetters = [
  ['P', 'PAE, V23'], ['J', 'J503, J505, ALPSE'], ['ZAD', 'ZADON'], ['T', 'J12, J70, J90, V120, NORMY'], ['M', 'V2, V298'], ['A', 'SUMMA, J5'], ['Q', 'HELNS, BUWZO'], ['E', 'V495, J1 southbound'],
  ['F', 'V23 southbound'], ['L', 'OLM, V287'], ['U', 'OLM, V165'], ['I', 'OLM, V187'], ['Z', 'ELMAA, J70, V27'], ['ZFM', 'HAROB'], ['YFM', 'BANGR'], ['Y', 'J523, V4, V495 northwest'], ['D', 'V204 southeast'], ['V', 'V204 west of OLM']
];
ZSE.airportLetters = [['S', 'SEA'], ['B', 'BFI'], ['R', 'RNT'], ['P', 'PAE'], ['A', 'AWO'], ['W', 'TIW'], ['T', 'TCM'], ['G', 'GRF'], ['K', 'PWT'], ['O', 'OLM'], ['H', 'SHN'], ['N', 'S50 Auburn'], ['X', 'PLU Thun']];
ZSE.vfrPads = [['VNB', 'VFR northbound'], ['VEB', 'VFR eastbound'], ['VSB', 'VFR southbound'], ['VWB', 'VFR westbound'], ['WWW', 'Bravo crossover westbound'], ['EEE', 'Bravo crossover eastbound'], ['VV', 'Second pad: visual between departures']];
ZSE.approachPads = [
  ['I', 'ILS'], ['L', 'Localizer'], ['R', 'RNAV (RNP)'], ['G', 'RNAV (GPS)'], ['X', 'RNAV X'], ['Y', 'RNAV Y'], ['Z', 'RNAV Z'], ['O', 'VOR or VOR/DME'], ['V', 'Visual']
];
ZSE.approachExamples = [
  ['I6R', 'ILS 16R. Parallels use the last digit and the letter'], ['I35', 'ILS 35. Single runways use both digits'], ['VA', 'Visual, no runway given (V alone works too)'], ['VOR + C0L', 'Circling: approach first, then C and the runway in the second pad'], ['16L', 'VFR arrival: just the runway'], ['PWT + G02', 'Satellite: airport first, approach in the second pad']
];
ZSE.p80Pads = [['RHO', 'On the HHOOD STAR'], ['RKR', 'On the KRATR STAR'], ['RTM', 'On the TMBRS STAR'], ['CVL', 'Columbia visual 10L'], ['CVR', 'Columbia visual 10R'], ['MVL', 'Mill visual 28L'], ['MVR', 'Mill visual 28R'], ['SVY', 'Sauvie Island helicopter'], ['UYG', 'Up the Gorge'], ['MHD', 'Mount Hood'], ['MSH', 'Mount St. Helens'], ['DTN', 'Downtown'], ['HRN', 'I-205 north helicopter'], ['HRS', 'I-205 south helicopter'], ['UNV', 'OHSU'], ['JFA', 'VFR local']];
ZSE.rundown = [
  ['S46', [['P10', 'SEA to Departure East'], ['P11', 'SEA to Departure West'], ['P12', 'BFI south flow'], ['P13', 'BFI north flow'], ['P14', 'PAE'], ['P15', 'RNT'], ['P16', 'TIW'], ['P17', 'OLM']]],
  ['P80', [['P10', 'PDX to North'], ['P11', 'PDX to Hood'], ['P12', 'TTD'], ['P13', 'HIO'], ['P14', 'UAO']]],
  ['Spokane', [['P10', 'GEG'], ['P11', 'PSC'], ['P12', 'YKM'], ['P13', 'SKA']]],
  ['Cascade', [['P10', 'EUG'], ['P11', 'MFR']]],
  ['Moses Lake', [['P10', 'MWH']]]
];

/* ---------------------------------------------------------------- CRC commands
   k: keys in order. {t:'text'} typed, 'slew' click the target, 'enter', or a key name.
   s: scene for the picture, before and after. See js/scope.js */
ZSE.stars = [
  { g: 'Tracks and handoffs', c: [
    { id: 'start', n: 'Start a track', k: ['F3', { t: 'ASA123' }, 'slew'], b: { own: 0, ldb: 1 }, a: { own: 1 }, x: 'Leave the callsign out if the target is already associated.' },
    { id: 'drop', n: 'Drop a track', k: ['F4', 'slew'], b: { own: 1 }, a: { own: 0, ldb: 1 } },
    { id: 'vfp', n: 'VFR flight plan', k: ['F9', { t: 'N925RC BFI*PAE C172/G 035' }, 'enter'], x: 'Callsign, departure*destination, type and altitude, with spaces between. It shows up in the VFR list. Then start the track.' },
    { id: 'ho', n: 'Hand off', k: [{ t: '1F' }, 'slew'], b: { own: 1 }, a: { own: 1, ho: 'F', hot: 'ho' }, x: 'Position ID, then the target. The letter alone works inside your TRACON. To Center: C and the sector, like C31.' },
    { id: 'accept', n: 'Accept a handoff', k: ['slew'], b: { own: 0, ho: 'W', hot: 'ho', flash: 1 }, a: { own: 1 }, x: 'It turns white when it is yours. Click your own outgoing handoff to take it back.' },
    { id: 'redirect', n: 'Redirect a handoff', k: [{ t: '1E' }, 'slew'], b: { own: 0, ho: 'W', flash: 1 }, a: { own: 0, ho: 'E', hot: 'ho' } }
  ] },
  { g: 'Point outs', c: [
    { id: 'po', n: 'Point out', k: [{ t: '1D*' }, 'slew'], b: { own: 1 }, a: { own: 1, poTo: '1D', hot: 'l1' }, x: 'Click again to take it back.' },
    { id: 'poacc', n: 'Accept a point out', k: ['slew'], b: { own: 0, po: 1, flash: 1 }, a: { own: 0, yel: 1 }, x: 'It stays yellow until you click it once more.' },
    { id: 'porej', n: 'Reject a point out', k: [{ t: 'UN' }, 'slew'], b: { own: 0, po: 1, flash: 1 }, a: { own: 0, pdb: 1 }, x: 'The other controller sees a flashing UN until they click it.' },
    { id: 'potake', n: 'Take it as a handoff', k: [{ t: '**' }, 'slew'], b: { own: 0, po: 1, flash: 1 }, a: { own: 1 } },
    { id: 'fql', n: 'Force it onto a scope', k: [{ t: '**1F' }, 'slew'], b: { own: 1 }, a: { own: 1, tag: 'F sees it too' }, x: 'Up to ten positions. **ALL sends it to everyone. S46 uses this for north end flash through.' }
  ] },
  { g: 'Data block', c: [
    { id: 'sp1', n: 'First scratchpad', k: [{ t: 'T340' }, 'slew'], b: { own: 1 }, a: { own: 1, sp: 'T340', hot: 'sp' }, x: 'A period and a click clears it.' },
    { id: 'sp2', n: 'Second scratchpad', k: [{ t: '+H230' }, 'slew'], b: { own: 1 }, a: { own: 1, sp: 'H230', hot: 'sp' }, x: 'A plus and a click clears it. Both pads take turns with the altitude.' },
    { id: 'tmp', n: 'Assigned altitude', k: [{ t: '+070' }, 'slew'], b: { own: 1 }, a: { own: 1, l3: 'A070', hot: 'l3' }, x: '+000 removes it.' },
    { id: 'req', n: 'Change the filed altitude', k: [{ t: '++190' }, 'slew'], b: { own: 1 }, a: { own: 1, req: 'R190', hot: 'req' } },
    { id: 'rpt', n: 'Pilot-reported altitude', k: [{ t: '060' }, 'slew'], b: { own: 1, alt: '   ' }, a: { own: 1, alt: '060', hot: 'alt' }, x: 'Only when there is no Mode C. 000 clears it.' },
    { id: 'ldr', n: 'Move the data block', k: [{ t: '7' }, 'slew'], b: { own: 1 }, a: { own: 1, dir: 'nw' }, x: 'Same layout as a number pad: 7 is up left, 9 up right, 1 down left, 3 down right.' },
    { id: 'hl', n: 'Highlight', k: ['mid'], b: { own: 1 }, a: { own: 1, blue: 1 }, x: 'SEA tower uses this for cleared to land, and nothing else. The same click clears it.' }
  ] },
  { g: 'Rings, cones and measuring', c: [
    { id: 'jring', n: 'J-ring', k: [{ t: '*J3' }, 'slew'], b: { own: 1 }, a: { own: 1, ring: 3 }, x: '*J and a click removes one. **J and Enter removes them all.' },
    { id: 'cone', n: 'Cone', k: [{ t: '*P5' }, 'slew'], b: { own: 1 }, a: { own: 1, cone: 5 }, x: '*P and a click removes one. **P and Enter removes them all.' },
    { id: 'rbl', n: 'Range and bearing line', k: [{ t: '*T' }, 'slew', 'slew'], b: { own: 1, two: 1 }, a: { own: 1, two: 1, rbl: '164/5.2' }, x: '*T and Enter removes them all.' },
    { id: 'minsep', n: 'Closest approach', k: ['End', 'slew', 'slew'], b: { own: 1, two: 1 }, a: { own: 1, two: 1, sep: '3.4' }, x: 'End and Enter clears it.' },
    { id: 'ptl', n: 'Track line', k: ['F7', { t: 'R' }, 'slew'], b: { own: 1 }, a: { own: 1, ptl: 1 } }
  ] },
  { g: 'Looking at other positions', c: [
    { id: 'ql', n: 'Quick look a position', k: ['F7', { t: 'Q1F' }, 'enter'], b: { own: 0, pdb: 1 }, a: { own: 0 }, x: 'QALL shows everyone. Q alone turns it off. Add + to see them in white.' },
    { id: 'con', n: 'Combine a position into you', k: ['F7', { t: 'C1W1E' }, 'enter'], x: 'The position receiving, then the one closing. Add + for a full combine.' }
  ] },
  { g: 'Releases', c: [
    { id: 'relreq', n: 'Tower: request a release', k: ['Shift+F3', { t: 'P14 ASA123' }, 'enter'], list: ['P14 PAE', '+ASA123'], x: 'List ID, a space, the callsign. Add a space and a slash to pull it back.' },
    { id: 'relack', n: 'TRACON: release it', k: ['Shift+F3', { t: 'P14 ASA123' }, 'enter'], list: ['P14 PAE', '+ASA123'], ack: 1, x: 'With only one waiting, Shift+F3 and Enter is enough.' },
    { id: 'relauto', n: 'TRACON: release automatically', k: ['Shift+F3', { t: 'P14 A*' }, 'enter'], x: 'M* instead of A* turns it back off.' }
  ] },
  { g: 'Lists and text', c: [
    { id: 'lists', n: 'Show or hide a list', k: ['F7', { t: 'TV' }, 'enter'], x: 'T tab list, TV VFR list, TM alerts, TC coast, TS sign on, TX maps, TN CRDA. Click instead of Enter to move it.' },
    { id: 'ssa', n: 'ATIS letter and text', k: ['F7', { t: 'SC' }, 'enter'], x: 'S and the letter, with any text right after it. S1 to S9 and a space writes the other lines. S* clears the letter.' },
    { id: 'flt', n: 'Altitude filters', k: ['F7', { t: 'F000050 000050' }, 'enter'], x: 'Low and high for unassociated targets, a space, then low and high for associated tracks.' }
  ] },
  { g: 'CRDA ghosts', c: [
    { id: 'crda', n: 'Turn CRDA on or off', k: ['F7', { t: 'N' }, 'enter'], b: { own: 1 }, a: { own: 1, ghost: 1 } },
    { id: 'crdast', n: 'Show the CRDA list', k: ['F7', { t: 'TN' }, 'enter'] }
  ] }
];
ZSE.eram = [
  { g: 'Tracks and handoffs', c: [
    { id: 'qt', n: 'Start a track', k: ['F3', 'slew', { t: 'ASA123' }, 'enter'], b: { own: 0, ldb: 1 }, a: { own: 1 }, x: 'QT, the location, then the callsign. DM and the callsign first if the flight plan is not active.' },
    { id: 'qx', n: 'Drop a track', k: ['F4', { t: '471' }, 'enter'], b: { own: 1 }, a: { own: 0, ldb: 1 }, x: 'QX and the flight ID: computer ID, callsign or a click.' },
    { id: 'eho', n: 'Hand off', k: [{ t: '34 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l3: 'H34', hot: 'l3' }, x: 'Sector, then the flight. TRACONs use a letter first: P80 Hood is P1D, S46 West is S1W.' },
    { id: 'eacc', n: 'Accept or recall', k: [{ t: '471' }, 'enter'], b: { own: 0, l3: 'H16', hot: 'l3', flash: 1 }, a: { own: 1 }, x: 'Or just click it.' },
    { id: 'esteal', n: 'Force a track to you', k: [{ t: '/OK 471' }, 'enter'], b: { own: 0 }, a: { own: 1 } }
  ] },
  { g: 'Point outs and rings', c: [
    { id: 'qp', n: 'Point out', k: ['F2', { t: '05 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l0: 'P', hot: 'l0' }, x: 'QP, sector, flight. The P sits above the callsign.' },
    { id: 'qpa', n: 'Accept a point out', k: ['F2', { t: 'A 471' }, 'enter'], b: { own: 0, l0: 'P' }, a: { own: 0, l0: 'A', hot: 'l0' }, x: 'The A tells the sector that sent it.' },
    { id: 'qpj', n: '5 mile ring', k: ['F2', { t: 'J 471' }, 'enter'], b: { own: 1 }, a: { own: 1, ring: 5 }, x: 'QP T gives a 3 mile ring where 3 miles is allowed.' }
  ] },
  { g: 'Altitudes', c: [
    { id: 'qz', n: 'Assigned altitude', k: ['F5', { t: '350 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l2: '350\u2191330', hot: 'l2' }, x: 'QZ. Also VFR, OTP, VFR/085 and blocks such as 330B350.' },
    { id: 'qq', n: 'Interim altitude', k: ['F8', { t: '240 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l2: '240T330', hot: 'l2' }, x: 'QQ and the flight alone clears it.' },
    { id: 'qqp', n: 'Procedure altitude', k: ['F8', { t: 'P100 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l2: '100P330', hot: 'l2' }, x: 'Use this for descend via: the lowest altitude on the STAR.' },
    { id: 'qr', n: 'Reported altitude', k: ['Shift+F8', { t: '310 471' }, 'enter'], x: 'QR, when Mode C is missing or wrong.' }
  ] },
  { g: 'Headings, speeds and notes', c: [
    { id: 'qsh', n: 'Heading', k: [{ t: 'QS 090 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l4: '090', hot: 'l4' }, x: 'QS */ and the flight removes it.' },
    { id: 'qss', n: 'Speed', k: [{ t: 'QS /250 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l4: '/250', hot: 'l4' }, x: 'QS /* and the flight removes it. Mach works too: /.75' },
    { id: 'qst', n: 'Free text', k: [{ t: 'QS `DV 471' }, 'enter'], b: { own: 1 }, a: { own: 1, l4: 'DV', hot: 'l4' }, x: 'The backtick key makes the clear weather symbol that starts free text. QS * and the flight wipes the whole line.' }
  ] },
  { g: 'Routes', c: [
    { id: 'quf', n: 'Clear direct', k: ['F6', { t: 'CHINS 471' }, 'enter'], b: { own: 1 }, a: { own: 1, route: 'CHINS' }, x: 'QU, the fix, the flight. It amends the flight plan.' },
    { id: 'qum', n: 'Show the route', k: ['F6', { t: '20 471' }, 'enter'], b: { own: 1 }, a: { own: 1, route: '20 min' }, x: '/M shows all of it. QU alone clears every line.' },
    { id: 'am', n: 'Amend something', k: [{ t: 'AM 471 ALT 350' }, 'enter'], x: 'RTE, TYP, SPD, ALT, BCN or RMK.' }
  ] },
  { g: 'Measuring', c: [
    { id: 'la', n: 'Distance between two', k: [{ t: 'LA' }, 'slew', 'slew', 'enter'], b: { own: 1, two: 1 }, a: { own: 1, two: 1, rbl: '164/12' } },
    { id: 'lb', n: 'Distance from a fix', k: [{ t: 'LB HAWKZ' }, 'slew', 'enter'] },
    { id: 'lc', n: 'Speed to cross at a time', k: [{ t: 'LC HAWKZ/1542' }, 'slew', 'enter'] }
  ] },
  { g: 'Data block and views', c: [
    { id: 'vci', n: 'On frequency mark', k: [{ t: '//471' }, 'enter'], b: { own: 1 }, a: { own: 1, vci: 1 }, x: 'Toggle it when they check in.' },
    { id: 'epos', n: 'Move the data block', k: [{ t: '7/2 471' }, 'enter'], b: { own: 1 }, a: { own: 1, dir: 'nw' }, x: 'Direction as on a number pad, then leader length 0 to 3.' },
    { id: 'qf', n: 'Flight plan readout', k: ['F1', { t: '471' }, 'enter'], x: 'QF. SR and the flight opens the editor.' },
    { id: 'ql2', n: 'Quick look a sector', k: ['F7', { t: '34' }, 'enter'], x: 'QL alone turns them all off.' },
    { id: 'wr', n: 'Weather and altimeter', k: ['Shift+F7', { t: 'KSEA' }, 'enter'], x: 'WR R prints it once. AR or QD (Shift+F2) puts the altimeter in the list.' }
  ] }
];
ZSE.fkeys = {
  stars: [['F1', 'Hold: beacon codes'], ['F3', 'Start track'], ['F4', 'Drop track'], ['F5', 'Handoff'], ['F6', 'Flight plan'], ['F7', 'Multi function'], ['F9', 'VFR plan'], ['F11', 'Conflict alert'], ['End', 'Min separation'], ['Shift+F3', 'Releases'], ['Ctrl+F1', 'Center scope'], ['Ctrl+F10', 'Range']],
  eram: [['F1', 'QF readout'], ['F2', 'QP point out'], ['F3', 'QT start'], ['F4', 'QX drop'], ['F5', 'QZ altitude'], ['F6', 'QU route'], ['F7', 'QL look'], ['F8', 'QQ interim'], ['F9', 'QB beacon'], ['Shift+F1', 'DM activate'], ['Shift+F2', 'QD altimeter'], ['Shift+F7', 'WR weather'], ['Shift+F8', 'QR reported']]
};
ZSE.crcDocs = { stars: 'https://docs.virtualnas.net/crc/stars/', eram: 'https://docs.virtualnas.net/crc/eram/' };

/* ---------------------------------------------------------------- wake (FAA JO 7110.65BB, 5-5-4) */
ZSE.wake = {
  cats: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  names: { A: 'Super', B: 'Upper heavy', C: 'Lower heavy', D: 'Other heavies', E: 'B757', F: 'Upper large', G: 'Lower large', H: 'Upper small', I: 'Lower small' },
  eg: { A: 'A388', B: 'B744, B77W, A333', C: 'B763, MD11', D: 'Heavies not in B or C', E: 'B752, B753', F: 'B738, A320', G: 'CRJ2, E145', H: '', I: 'C172, C208' },
  behind: { A: { B: 5, C: 6, D: 6, E: 7, F: 7, G: 7, H: 8, I: 8 }, B: { B: 3, C: 4, D: 4, E: 5, F: 5, G: 5, H: 5, I: 5 }, C: { E: 3.5, F: 3.5, G: 3.5, H: 5, I: 5 }, D: { B: 3, C: 4, D: 4, E: 5, F: 5, G: 5, H: 5, I: 5 }, E: { I: 4 } },
  final: { A: { B: 5, C: 6, D: 6, E: 7, F: 7, G: 7, H: 8, I: 8 }, B: { B: 3, C: 4, D: 4, E: 5, F: 5, G: 5, H: 5, I: 6 }, C: { E: 3.5, F: 3.5, G: 3.5, H: 5, I: 6 }, D: { B: 3, C: 4, D: 4, E: 5, F: 5, G: 5, H: 6, I: 6 }, E: { I: 4 }, F: { I: 4 } },
  enroute: [['Super', 'Everyone', 5], ['Super, at or below FL240 and slower than 250 knots', 'Heavy', 6], ['', 'Large', 7], ['', 'Small', 8], ['Heavy', 'Heavy', 4], ['', 'Large or small', 5], ['B757', 'Small', 4]],
  url: 'https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap5_section_5.html'
};

/* ---------------------------------------------------------------- Seattle flow card (S46-SEA LOA) */
ZSE.sea = {
  S: { arr: '16R', dep: '16L', init: '070', exp: '15 NM from SEA', ga: ['020', [160, 195], '140 is allowed after the threshold, never in a split flow'], ramp: ['North satellite: in 55, out 66', 'South satellite: in 99, out 88'], freq: { N: 'F', NW: 'D', SW: 'Y', E: 'A' } },
  N: { arr: '34L', dep: '34R', init: '090', exp: '15 NM from SEA', ga: ['030', [290, 310], 'Heading 340 first, then 290 to 310 once past the departure threshold'], ramp: ['North satellite: in 55, out 66', 'South satellite: in 88, out 99'], freq: { NW: 'Y', NE: 'A', SE: 'D', S: 'F' } }
};
/* Wingspan limits: [closed above this many feet, where, note, key in data/taxi.js] */
ZSE.seaTaxi = [
  [68, 'Entrance to the FBO', 'General aviation parking', 'fbo'],
  [118, 'H east of 16L', '', 'hstub'],
  [118, 'North satellite, orange and blue lines', '', 'nsat'],
  [135, 'Taxilane W north of N', '', 'wn'],
  [135, 'North satellite, green line', '', 'nsatg'],
  [167, 'Taxilane W south of N', '', 'ws'],
  [168, 'J and H between T and 16L', '', 'jh'],
  [168, 'Cargo 4 lane', '', 'c4'],
  [225, 'A beside Cargo 5', '', 'a5'],
  [260, 'Runway 16L and 34R, and B at its south end', '', 'r16l']
];
ZSE.seaTaxiNotes = [
  ['Too long to hold on C, D, E or Q between 16L and 16C', 'B747, B773, A345 and A346. The hold lines are 230 feet apart.'],
  ['Not side by side', 'No two Group 5 or larger on C and D between the inner runways.'],
  ['Holding short of 34R on F', 'Traffic on E crosses first when the one holding is Group 5.'],
  ['J to hold short of 16L', 'Group 4 or smaller, unless 16C is not in use.']
];
/* Common types: [name, wingspan in feet, maximum takeoff weight in pounds, 1 if longer than 230 feet] */
ZSE.spans = [['C172', 36, 2550], ['PC12', 53, 10450], ['BE20', 55, 12500], ['C56X', 56, 20200], ['CL35', 69, 40600], ['CRJ2', 70, 53000], ['CRJ7', 76, 75000], ['DH8D', 93, 65200], ['GLF5', 94, 90500], ['E75L', 94, 85500], ['B737, B738, B739, A320, A321', 117.8, 174200], ['B752', 125, 255000], ['B763', 156, 412000], ['MD11, C17', 170, 585000], ['A333, B788, B789', 198, 502500], ['A359', 213, 617300], ['B744', 213, 875000, 1], ['B77W', 213, 775000, 1], ['B748', 225, 987000, 1], ['A388', 262, 1268000, 1]];

/* ---------------------------------------------------------------- S46 slots into Final (S46 SOP 2-1-2) */
ZSE.s46slots = {
  S: [
    { n: 'West base', alt: '070', from: 'MARNR, JAWBN', p: [48.03, -122.84, 47.90, -122.66, 47.79, -122.53, 47.765, -122.36], at: 2 },
    { n: 'East base', alt: '080', from: 'GLASR', p: [47.86, -121.45, 47.86, -121.80, 47.80, -122.05, 47.775, -122.26], at: 1 },
    { n: 'West downwind', alt: '060', from: 'HAWKZ', p: [46.93, -122.57, 47.18, -122.49, 47.42, -122.47, 47.66, -122.465, 47.71, -122.43, 47.72, -122.36], at: 2 },
    { n: 'East downwind', alt: '070', from: 'CHINS', p: [47.08, -121.52, 47.22, -121.90, 47.42, -122.13, 47.66, -122.15, 47.71, -122.19, 47.72, -122.26], at: 2 }
  ],
  N: [
    { n: 'West downwind', alt: '070', from: 'MARNR, JAWBN', p: [48.03, -122.84, 47.75, -122.57, 47.50, -122.475, 47.25, -122.465, 47.20, -122.43, 47.19, -122.36], at: 2 },
    { n: 'East downwind', alt: '070', from: 'GLASR', p: [47.86, -121.45, 47.75, -121.92, 47.52, -122.13, 47.25, -122.15, 47.20, -122.19, 47.19, -122.26], at: 2 },
    { n: 'East base', alt: '080', from: 'CHINS', p: [47.08, -121.52, 47.13, -121.88, 47.14, -122.12, 47.145, -122.26], at: 1 },
    { n: 'On the HAWKZ', alt: '060', from: 'HAWKZ. Vectored off it: 7,000', p: [46.80, -122.72, 46.94, -122.56, 47.05, -122.40, 47.13, -122.325], at: 1 }
  ]
};
/* Where each sector puts its traffic before the next one takes it (S46 SOP 2-1-2).
   p: track, at: which point carries the label, w: who works it */
ZSE.s46pos = {
  bfi: {
    S: [
      { n: 'Northeast, inside P', alt: ['=040'], p: [48.12, -121.84, 47.90, -122.00, 47.84, -122.14, 47.835, -122.40], at: 1, x: 'Vectored south inside Paine airspace, then westbound' },
      { n: 'Northeast, north of PAE', alt: ['=050'], p: [48.22, -121.95, 48.03, -122.12, 48.00, -122.24, 48.00, -122.46], at: 1, x: 'Westbound north of the PAE VOR' },
      { n: 'East', alt: ['+040'], p: [47.58, -121.62, 47.47, -121.98, 47.447, -122.18, 47.449, -122.48], at: 1, x: 'Descended in Departure airspace, crossed over SEA' },
      { n: 'Southeast', alt: ['=100', '=110'], p: [47.12, -121.70, 47.27, -122.00, 47.30, -122.14, 47.31, -122.38], at: 1, x: 'Westbound, west of AUBRN' },
      { n: 'South satellites', alt: ['=030', '=040'], p: [46.98, -122.76, 47.20, -122.70, 47.42, -122.66, 47.62, -122.63], at: 1, x: 'Northbound, west of the TIW localizer' },
      { n: 'From W', alt: ['=060'], p: [47.94, -122.92, 47.78, -122.72, 47.68, -122.58, 47.60, -122.46], at: 1, x: 'Heading for the downwind, descending' }
    ],
    N: [
      { n: 'Northeast, through A', alt: ['=050'], p: [47.98, -121.72, 47.74, -121.94, 47.52, -122.02, 47.26, -122.04], at: 2, x: 'Southbound, east of RNT' },
      { n: 'Southwest, from F', alt: ['=040'], p: [47.24, -122.60, 47.205, -122.42, 47.20, -122.20, 47.20, -122.02], at: 0, x: 'Eastbound' },
      { n: 'Southwest, from N', alt: ['=040'], p: [46.84, -122.72, 46.93, -122.48, 47.02, -122.32, 47.10, -122.16], at: 1, x: 'Southeast of TCM' },
      { n: 'Southwest, from W', alt: ['=050', '=060'], p: [47.10, -122.62, 47.2978, -122.4842, 47.40, -122.36, 47.46, -122.27], at: 0, x: 'After FOURT, heading 030 to 070' },
      { n: 'Northwest, not jets', alt: ['=040', '=050'], p: [47.96, -122.86, 47.74, -122.62, 47.52, -122.46, 47.32, -122.44], at: 1, x: 'Heading for the downwind, east of RNT or west of SEA' },
      { n: 'Northwest, jets', alt: [], p: [48.06, -122.70, 47.84, -122.50, 47.66, -122.40, 47.56, -122.38], at: 0, x: 'On a left downwind track' }
    ]
  },
  pae: {
    S: [
      { n: 'East', alt: ['=050'], p: [48.10, -121.50, 48.02, -121.86, 47.98, -122.02, 47.93, -122.20], at: 0, x: 'DEVYN STAR or direct PAE, descending' },
      { n: 'West of the SEA 341 radial', alt: ['-040'], p: [47.86, -122.86, 47.94, -122.62, 48.02, -122.44, 48.08, -122.32], at: 1, x: 'Heading for final or the downwind, entering P west of PAE' },
      { n: 'Southeast', alt: ['-040'], p: [47.52, -121.92, 47.72, -122.06, 47.90, -122.10, 48.08, -122.12], at: 1, x: 'Northbound, east of PAE' }
    ],
    N: [
      { n: 'East', alt: ['=050'], p: [48.10, -121.50, 48.02, -121.86, 47.98, -122.02, 47.93, -122.20], at: 0, x: 'DEVYN STAR or direct PAE, descending' },
      { n: 'West of the SEA 341 radial', alt: ['020/040'], p: [47.84, -122.90, 47.78, -122.66, 47.74, -122.46, 47.735, -122.30], at: 1, x: 'Heading for the final approach course' },
      { n: 'Southeast', alt: ['-040'], p: [47.52, -121.92, 47.72, -122.06, 47.90, -122.10, 48.08, -122.12], at: 1, x: 'Northbound, east of PAE' }
    ]
  },
  tcm: {
    S: [
      { n: 'East', alt: ['=050'], p: [47.22, -121.62, 47.20, -121.94, 47.12, -122.14, 47.00, -122.28], at: 0, x: 'ELN STAR, or heading 190 to 250. Other fields: 5,000 or lower' },
      { n: 'North', alt: ['=050'], p: [47.80, -122.72, 47.60, -122.62, 47.42, -122.54, 47.26, -122.49], at: 1, x: 'Heading for the final approach course' }
    ],
    N: [
      { n: 'East', alt: ['=050'], p: [47.22, -121.62, 47.20, -121.94, 47.10, -122.12, 46.94, -122.22], at: 0, x: 'ELN STAR, or heading 190 to 220. E puts it on the F scope: **F and click' },
      { n: 'North', alt: ['=050'], p: [47.80, -122.76, 47.58, -122.68, 47.34, -122.64, 47.06, -122.63], at: 1, x: 'Heading for the downwind' }
    ]
  },
  dep: {
    S: [
      { n: 'P gate at 4,000', alt: ['=040'], p: [47.40, -122.24, 47.50, -122.20, 47.68, -122.16, 47.88, -122.14], at: 2, x: 'P040. Heading 360 to 010' },
      { n: 'P gate at 6,000 or above', alt: [], p: [47.38, -122.20, 47.50, -122.06, 47.72, -121.98, 48.00, -121.98], at: 2, x: 'P060, P080, P100. Vectored east of F' },
      { n: 'Y gate from BFI or RNT', alt: ['+040'], p: [47.50, -122.24, 47.47, -122.28, 47.49, -122.42, 47.60, -122.66], at: 3, x: 'Cross the north end of SEA' },
      { n: 'Y gate from SEA', alt: ['040/060'], p: [47.40, -122.31, 47.33, -122.38, 47.36, -122.62, 47.54, -122.78], at: 2, x: 'Northwest bound, west of the TIW localizer' },
      { n: 'BFI and RNT to the south', alt: ['-070'], p: [47.49, -122.20, 47.36, -122.17, 47.20, -122.17, 47.04, -122.18], at: 2, x: 'At least 3 miles east of the SEA 161 radial' }
    ],
    N: [
      { n: 'Z, I, U and L through N', alt: ['-090'], p: [47.52, -122.34, 47.56, -122.52, 47.40, -122.66, 47.08, -122.74], at: 2, x: 'West of the TIW localizer' },
      { n: 'F gate', alt: ['=050'], p: [47.50, -122.33, 47.50, -122.48, 47.36, -122.58, 47.04, -122.60], at: 3, x: 'West of the TIW localizer, track 190' },
      { n: 'RNT to N or beyond', alt: ['+030'], p: [47.50, -122.215, 47.58, -122.21, 47.64, -122.30, 47.72, -122.50], at: 2, x: 'Northwest bound, at least 10 miles north of SEA' }
    ]
  },
  paedep: {
    S: [
      { n: 'South or west', alt: ['-030'], hdg: [210, 270], p: [47.89, -122.285, 47.84, -122.32, 47.80, -122.44, 47.76, -122.60], at: 3, x: 'Heading 210 to 270. 5,000 instead when SEA is in north flow' },
      { n: 'South or east', alt: ['=030'], hdg: [70, 130], p: [47.89, -122.285, 47.85, -122.24, 47.83, -122.10, 47.82, -121.94], at: 3, x: 'Heading 070 to 130' },
      { n: 'North', alt: ['=030', '=050'], p: [47.89, -122.285, 47.87, -122.34, 47.95, -122.38, 48.14, -122.40], at: 3, x: 'On course at 3,000, then 5,000 when clear of F' }
    ],
    N: [
      { n: 'West', alt: ['-050'], hdg: [210, 270], p: [47.93, -122.285, 47.98, -122.33, 47.95, -122.46, 47.86, -122.62], at: 3, x: 'Heading 210 to 270' },
      { n: 'East', alt: ['-050'], hdg: [70, 130], p: [47.93, -122.285, 47.98, -122.24, 47.95, -122.10, 47.90, -121.94], at: 3, x: 'Heading 070 to 130' },
      { n: 'North', alt: ['-050'], p: [47.93, -122.285, 48.02, -122.30, 48.12, -122.34, 48.24, -122.38], at: 3, x: 'On course' }
    ]
  }
};
ZSE.s46views = [['sea', 'SEA arrivals'], ['bfi', 'BFI arrivals'], ['pae', 'Paine arrivals'], ['tcm', 'McChord arrivals'], ['dep', 'Departures'], ['paedep', 'Paine departures']];
ZSE.s46tcmDep = { S: 'McChord departures filed SEA 281 clockwise to 088: heading 310 or 040, 4,000, released for turns.', N: 'McChord departures filed SEA 281 clockwise to 088: heading 310, 4,000, released for turns.' };
/* Quick looks each position needs before it uses someone else's airspace (S46 SOP 2-1-3) */
ZSE.s46ql = { A: ['W', 'E', 'D', 'F', 'Y'], Y: ['W', 'E', 'D', 'F', 'A'], W: ['F', 'D'], E: ['F', 'D'], F: ['D'], P: ['F'] };
ZSE.s46final = [
  ['Optimal final', '18 to 22 miles. Longer than 15: 210 knots or less'],
  ['BFI joins', 'No closer than 6 miles'],
  ['SEA tower', '119.900 for every runway when the towers are combined'],
  ['Jets from the west', 'Base over Elliott Bay, 3,000 or above', 'S'],
  ['Jets from the east', '5,000 or above, no closer than 13 DME. Turboprops 3,000', 'S'],
  ['Jets', '3,000 or above, no closer than 7 DME. Turboprops 2,000', 'N']
];
ZSE.seaNoise = {
  S: [['Jets: no turn until', '+030', '5 DME']],
  N: [['Left turn at BFI, out over Elliott Bay', '', ''], ['Right turn, north through southeast: not until', '+040', '8 DME'], ['BFI 32 jets go over Elliott Bay and come back over land at', '+080', '']]
};
/* Portland (P80-PDX LOA, P80 SOP 2-5) */
ZSE.pdx = {
  W: { name: '28', river: 280, init: [['Jets, RNAV SID', '070', null], ['Jets, PTLD SID', '060', 280], ['Big props', '060', 280], ['Small props going north', '030', 330], ['Small props going south or east', '030', 170]],
    lc: { 2: ['28L', 130, 280], 1: ['28R', 310, 50] }, ga: [280, 360, 'From 28L past the threshold, from 28R after 500 feet'], vfr: [220, 340], areas: { N: 'N', E: 'F', W: 'D', S: 'V' } },
  E: { name: '10', river: 80, init: [['Jets, RNAV SID', '070', null], ['Jets, PTLD SID', '060', 80], ['Big props', '060', 80], ['Small props going north', '030', 10], ['Small props going south or east', '030', 150]],
    lc: { 2: ['10R', 110, 240], 1: ['10L', 310, 80] }, ga: [60, 140, 'After 700 feet'], vfr: [30, 140], areas: { N: 'N', W: 'F', E: 'D', S: 'V' } }
};
ZSE.p80vec = {
  E: { dw: { N: 280, S: 280 }, base: { N: 200, S: 330 }, str: { N: 130, S: 100 }, feed: [['North, on the base', '060'], ['North, anywhere else', '050'], ['Hood', '050'], ['Newberg', '040']] },
  W: { dw: { N: 110, S: 100 }, base: { N: 150, S: 30 }, str: { N: 240, S: null }, feed: [['North, straight in', '070'], ['North, anywhere else', '060'], ['Hood', '050'], ['Newberg', '040']] }
};
ZSE.pdxTaxi = [
  [{ sx: 79 }, 'C3', '', 'c3'], [118, 'W', '', 'w'], [118, 'K from V to A4', '', 'k4'], [118, 'T from B5 to B6', '', 't56'], [135, 'A3 from A to general aviation', '', 'a3'], [168, 'V', '', 'v'], [168, 'K from A5 to V', '', 'ka'],
  [171, 'J', '', 'j'], [180, 'C from C6 to C8', '', 'c68'], [198, 'E3', '', 'e3'], [198, 'T from E3 to B5', '', 't35']
];
/* BFI limits (BFI SOP 3-2-1). w: closed above this weight. sx: closed at this wingspan or more. s: closed above this wingspan */
ZSE.bfiTaxi = [
  [{ w: 12500 }, 'A3, A5, A8 and runway 14L/32R', '', 'w12'], [{ w: 60000 }, 'A2 and B2', '', 'a2'], [{ w: 60000, s: 79 }, 'A from A10 to A11', '', 'a10'], [{ w: 150000, sx: 108 }, 'A1, and A from A1 to A3', '', 'a1']
];
ZSE.pdxDist = [
  ['10R', 11000, [['B2', 8750], ['3/21', 6700], ['E', 6250], ['B3', 5250], ['B4', 5200], ['F', 4350], ['B5', 4050], ['B6', 2400]]],
  ['28L', 11000, [['B6', 8550], ['B5', 6900], ['F', 6600], ['B4', 5750], ['B3', 5700], ['E', 4700], ['3/21', 4250], ['B2', 2200]]],
  ['10L', 9825, [['E', 8750], ['T', 8450], ['A6', 6500], ['A5', 5150], ['A4', 4400], ['A3', 2700], ['A2', 600]]],
  ['28R', 9825, [['A2', 9200], ['A3', 7100], ['A4', 5350], ['A5', 4600], ['A6', 3250], ['T', 1300], ['E', 1000]]],
  ['3', 6000, [['E4', 3600], ['C', 2750], ['10R/28L', 2350], ['B', 1800], ['M', 1350]]],
  ['21', 6000, [['M', 4600], ['B', 4150], ['10R/28L', 3600], ['C', 3200], ['E4', 2350]]]
];

/* ---------------------------------------------------------------- Boeing Field VFR routes (effective 05/14/26) */
ZSE.bfiRoutes = {
  N: [
    { n: 'Cougar', d: 'arr', call: '118.300', at: 'Downtown Bellevue', p: [47.615, -122.200, 47.594, -122.236, 47.551, -122.255, 47.533, -122.268, 47.505, -122.275], end: 'Right downwind', alt: '' },
    { n: 'Vashon', d: 'arr', call: '120.600', at: 'North Vashon', p: [47.508, -122.462, 47.520, -122.395, 47.530, -122.335, 47.520, -122.318, 47.502, -122.298], end: 'Left downwind over the Duwamish', alt: '-010 past the shoreline, -007 on the downwind' },
    { n: 'Alki', d: 'dep', p: [47.548, -122.322, 47.560, -122.345, 47.580, -122.415, 47.592, -122.455], alt: '-015', end: 'Northwest, over Alki Beach' },
    { n: 'Blake', d: 'dep', p: [47.545, -122.320, 47.547, -122.350, 47.540, -122.400, 47.538, -122.480], alt: '-017 to the ridge, -019 at the shoreline', end: 'West toward Blake Island' },
    { n: 'Rainier Beach', d: 'dep', p: [47.548, -122.315, 47.552, -122.285, 47.523, -122.258, 47.493, -122.216, 47.470, -122.130, 47.455, -122.060], alt: '=015 at Rainier Beach, then =019', end: 'Over the middle of RNT, SR 169 to Cedar Hills' },
    { n: 'Dawgs', d: 'dep', p: [47.549, -122.318, 47.565, -122.300, 47.590, -122.288, 47.592, -122.235], alt: '', end: 'I-90 at the west shore. Stay off the VA Hospital. Float planes below 1,500' }
  ],
  S: [
    { n: '520', d: 'arr', call: '118.300', at: '520 floating bridge', p: [47.641, -122.262, 47.592, -122.287, 47.562, -122.317, 47.545, -122.314], end: 'Modified straight in, 14L or 14R', alt: '' },
    { n: 'Blake', d: 'arr', call: '120.600', at: 'Blake Island', p: [47.540, -122.490, 47.534, -122.398, 47.537, -122.360, 47.548, -122.352, 47.560, -122.345], end: 'Right downwind. No instructions: turn left along the ridge', alt: '' },
    { n: 'Valley', d: 'arr', call: '118.300', at: 'Kent', p: [47.383, -122.235, 47.445, -122.222, 47.467, -122.243, 47.500, -122.268, 47.530, -122.286], end: 'Left downwind', alt: '-016 until abeam IKEA' },
    { n: 'Sammamish', d: 'dep', p: [47.517, -122.292, 47.507, -122.262, 47.535, -122.272, 47.590, -122.270, 47.598, -122.235, 47.612, -122.200], alt: '-015', end: 'Left downwind, I-90 bridge, then Bellevue' },
    { n: 'Vashon', d: 'dep', p: [47.516, -122.292, 47.506, -122.292, 47.507, -122.306, 47.529, -122.322, 47.526, -122.395, 47.511, -122.460], alt: '=007 until westbound', end: 'Straight out, right turn inside the Duwamish, west at the South Park Bridge' },
    { n: 'Mountain', d: 'dep', p: [47.516, -122.292, 47.498, -122.268, 47.459, -122.258, 47.415, -122.250], alt: '-011', end: 'Southcenter Mall, then south' }
  ]
};
ZSE.bfiMarks = [['Bellevue', 47.6155, -122.197], ['Seward Park', 47.5502, -122.2505], ['Alki', 47.5795, -122.413], ['Blake Island', 47.541, -122.492], ['Vashon Island', 47.470, -122.462], ['Lincoln Park', 47.5315, -122.3965], ['I-90', 47.5898, -122.262], ['520', 47.6415, -122.258], ['Southcenter', 47.459, -122.258], ['Kent', 47.381, -122.235], ['Rainier Beach', 47.5225, -122.258], ['Cedar Hills', 47.455, -122.055], ['IKEA', 47.4455, -122.226]];

/* ---------------------------------------------------------------- towered airports
   r: runway pairs drawn from data/runways.js. calm: runway in calm wind.
   init: initial altitude lines. rel: how releases work. in, out: frequency change points */
ZSE.airports = {
  KSEA: { n: 'Seattle-Tacoma', by: 'S46', page: 'sea', f: { DEL: '128.000', GND: '121.700', TWR: '119.900', 'TWR W': '120.950' }, hrs: 'Always open', docs: [273, 272] },
  KPDX: { n: 'Portland', by: 'P80', page: 'pdx', f: { DEL: '120.125', GND: '121.900', 'TWR 1': '118.700', 'TWR 2': '123.775' }, hrs: 'Always open', docs: [296, 294] },
  KBFI: { n: 'Boeing Field', by: 'S46', page: 'bfi', f: { DEL: '132.400', GND: '121.900', 'TWR W': '120.600', 'TWR E': '118.300', ATIS: '127.750' }, hrs: 'Always open', calm: 'Follows SEA', init: [['South flow', '020'], ['North flow', '021']], exp: 'Expect filed in 3 minutes', rel: 'Every IFR departure. Off within 4 minutes, plus 2 for each extra aircraft', miss: 'Instrument: as published (2,100 in north flow). Visual: runway heading, 2,000 south flow, 2,100 north flow', out: '2 NM', inn: '12 miles at the earliest, Class D at the latest', ql: 'Y, A, E, K, N, P and D', docs: [304, 298] },
  KPAE: { n: 'Paine Field', by: 'S46', f: { DEL: '126.750', GND: '121.800', TWR: '132.950', ATIS: '128.650' }, hrs: '0700 to 2100', calm: 'Follows SEA', init: [['Jets', '030'], ['Others', '020']], exp: 'PAE DP, runway heading. Expect filed in 5 minutes', rel: 'Call S46. Off within 3 minutes', miss: 'Runway heading, jets 3,000, others 2,000. VOR-A as published', out: '1 NM', inn: '8 NM jets and turboprops, 5 NM others', svfr: '1,500 or lower', ql: 'All of S46 except F', docs: [285, 288] },
  KRNT: { n: 'Renton', by: 'S46', f: { GND: '121.600', TWR: '124.700', ATIS: '126.950' }, hrs: '0700 to 2000, to 2100 May through September', calm: 'Follows SEA', init: [['Everyone', '030']], exp: 'RENTN DP south flow, BELVU DP north flow. Expect filed in 5 minutes', rel: 'Call S46. Off within 3 minutes', miss: 'As published', out: '1 NM', inn: '5 NM or farther', svfr: '1,500 or lower', ql: 'A, Y, W, E, P and D. F too in south flow', docs: [301, 288] },
  KTIW: { n: 'Tacoma Narrows', by: 'S46', f: { GND: '121.800', TWR: '118.500', ATIS: '124.050' }, hrs: '0800 to 2000', calm: 'Follows SEA', init: [['Everyone', '020']], exp: 'NARROWS DP', rel: 'Call S46. Off within 3 minutes', miss: 'Runway heading, 2,000', out: '1 NM', inn: '5 NM or farther', svfr: 'Pattern at 1,500 or lower', ql: 'N and K', docs: [299, 288] },
  KTCM: { n: 'McChord', by: 'S46', f: { GND: '118.175', TWR: '124.800', ATIS: '135.825' }, hrs: 'Always open', calm: 'Follows SEA', init: [['Everyone', '030']], exp: '', rel: 'From S46 when asked', miss: 'Runway heading, 3,000', docs: [288] },
  KOLM: { n: 'Olympia', by: 'S46', f: { GND: '121.600', TWR: '124.400', ATIS: '135.725' }, hrs: '0800 to 2000', calm: '17, or 35 with 10 knots of tailwind', init: [['Everyone', '030']], exp: 'YELM DP. Expect filed in 5 minutes', rel: 'Always call S46. Off within 3 minutes', miss: 'Practice approaches: as published. Otherwise runway heading, 3,000', out: '2 NM', inn: '6 NM or farther', svfr: 'Pattern at 2,000 or lower', ql: 'N', docs: [300, 288] },
  KNUW: { n: 'Whidbey Island NAS', by: 'NUW', f: { DEL: '135.100', GND: '121.750', TWR: '127.900', ATIS: '134.150', 'APP E': '120.700', 'APP W': '118.200' }, hrs: 'Always open', calm: '25, controller choice with 10 knots of tailwind', init: [['Everyone', '020']], exp: 'NASWI DP. Expect filed at 15 NM', rel: 'Every IFR departure', miss: 'Runway heading, 3,000', docs: [323, 288] },
  KBLI: { n: 'Bellingham', by: 'ZVR', f: { GND: '127.400', TWR: '124.900', ATIS: '134.450' }, hrs: '0700 to 2230', calm: '16, or 34 with 10 knots of tailwind', init: [['Everyone', '030']], exp: 'Expect filed in 10 minutes', rel: 'From Victoria Terminal when asked', miss: 'Runway heading, 3,000', docs: [288, 246] },
  KHIO: { n: 'Hillsboro', by: 'P80', f: { GND: '121.700', TWR: '119.300', 'TWR 2': '132.800', ATIS: '127.650' }, hrs: '0600 to 2200', calm: '13R, or 31L with 10 knots of tailwind', init: [['Everyone', '040']], exp: 'SCAPO DP west through northeast, FARMINGTON DP east through west, vectors in between. Expect filed in 5 minutes', rel: 'Call P80 with ID, runway and DP. Off within 3 minutes', miss: 'IFR: as published or a P80 heading', out: '', inn: '6 miles or the final fix', svfr: '2,000 or lower', docs: [308, 317] },
  KTTD: { n: 'Troutdale', by: 'P80', f: { GND: '121.800', TWR: '120.900', ATIS: '135.625' }, hrs: '0700 to 2200', calm: '25 when PDX is on the 10s, 07 when PDX is on the 28s', init: [['Everyone', '040']], exp: 'Expect filed in 5 minutes', rel: 'Coordinate with PDX. In 10 flow P80 asks PDX Tower 1 first', miss: 'Runway heading, 4,000', docs: [288, 295] },
  KUAO: { n: 'Aurora State', by: 'P80', f: { GND: '119.150', TWR: '120.350', ATIS: '118.525' }, hrs: '0700 to 2000', calm: '17, or 35 with 5 knots of tailwind', init: [['Everyone', '040']], exp: 'Expect filed in 5 minutes', rel: 'From P80 when asked', miss: 'Runway heading, 4,000', docs: [288, 295] },
  KVUO: { n: 'Pearson', by: 'P80', f: { 'Advisory': '119.000' }, hrs: 'Advisory only, worked by PDX', calm: '', init: [['Via BTG', '040']], exp: 'Expect filed in 5 minutes', rel: 'Coordinate with both PDX towers, then North (28 flow) or Final (10 flow). Off within 2 minutes', miss: '', docs: [296, 294] },
  KSLE: { n: 'Salem', by: 'ZSE', f: { GND: '121.900', TWR: '119.100', ATIS: '124.550' }, hrs: '0700 to 2100', calm: '31 or 34, 13 or 16 with 5 knots of tailwind', init: [['Everyone', '090']], exp: '', rel: 'From Center (S06) when asked', miss: 'Runway heading, 4,000', svfr: 'Below 2,500. Tell Center, stop 10 minutes before IFR traffic', docs: [288] },
  KEUG: { n: 'Eugene', by: 'EUG', f: { GND: '121.700', 'TWR W': '118.900', 'TWR E': '124.150', APP: '119.600' }, hrs: '0600 to 2330', calm: '', init: [['Filed 10,000 or above', '090']], exp: 'EUG SID on every IFR departure, departure 119.600. Expect filed in 5 minutes', rel: '', miss: 'Runway heading, 4,000. After coordinating: 130 to 200 off 16, 310 to 020 off 34', inn: 'Between 15 and 6 NM', docs: [276, 277] },
  KMFR: { n: 'Medford', by: 'EUG', f: { GND: '121.800', TWR: '119.400', APP: '124.300' }, hrs: '0600 to 2330 radar', calm: '', init: [['Filed above 11,000', '110']], exp: 'Off 14: jets SMKKY or MFR SID, others JKSN. Off 32: everyone JKSN', rel: 'Void after 3 minutes', miss: '', inn: 'Between 15 and 8 NM', docs: [287, 278] },
  KLMT: { n: 'Klamath Falls', by: 'LMT', f: { GND: '121.900', TWR: '133.975', APP: '123.675' }, hrs: 'Monday to Friday 0800 to 1600', calm: '', init: [['Everyone', '-110']], exp: 'KINGSLEY DP', rel: '', miss: 'Visual: climb to 10,000 on 090 to 140 off 14, or 320 to 340 off 32. Instrument: as published', inn: 'Between 15 and 6 NM', docs: [282, 284] },
  KRDM: { n: 'Redmond', by: 'ZSE', f: { GND: '121.800', TWR: '124.500', ATIS: '119.025' }, hrs: '0500 to 1900', calm: '23. Others with the weather', init: [['Everyone', '-140']], exp: 'Redmond SID', rel: 'Call S35 on every IFR departure. Void after 3 minutes', miss: 'Runway heading, 9,000', inn: '8 miles at the latest', docs: [283, 288] },
  KOTH: { n: 'North Bend', by: 'ZSE', f: { GND: '127.100', TWR: '118.450' }, hrs: '0700 to 2100', calm: '05, or 23 with 10 knots of tailwind. The SOP still calls them 04 and 22', init: [['Everyone', '040']], exp: '', rel: 'From Center when asked', miss: 'Runway heading, 3,000', docs: [288] },
  KGEG: { n: 'Spokane', by: 'GEG', page: 'geg', f: { DEL: '127.550', GND: '121.900', TWR: '118.300', ATIS: '124.325', 'APP W': '123.750', 'APP E': '133.350' }, hrs: 'Always open', calm: '21, or 03 with 10 knots of tailwind', init: [['Everyone', '-060']], exp: 'GEG DP. Off 08 to the west: heading 030', rel: 'Automatic for the runway on the ATIS', miss: '6,000: 03 heading 030, 08 right to 130, 21 heading 210, 26 left to 210', docs: [320, 325] },
  KSFF: { n: 'Felts Field', by: 'GEG', f: { GND: '121.700', TWR: '132.500', ATIS: '120.550' }, hrs: '0600 to 2000', calm: 'The 22s, or the 4s with 10 knots of tailwind', init: [['Everyone', '120']], exp: '', rel: 'From Spokane when asked', miss: 'Runway heading, 5,000', docs: [288, 320] },
  KCOE: { n: "Coeur d'Alene", by: 'GEG', f: {}, hrs: '', calm: '', init: [['Everyone', '070']], exp: 'COE SID. Expect filed in 5 minutes. Spokane issues the clearance', rel: 'One in, one out. Off within 3 minutes', miss: '', out: '2 NM', docs: [322] },
  KPSC: { n: 'Pasco Tri-Cities', by: 'GEG', f: { DEL: '120.000', GND: '121.800', TWR: '135.300', ATIS: '125.650', APP: '128.750' }, hrs: '0600 to 2200', calm: 'The 21s, or the 3s with 10 knots of tailwind', init: [['Everyone', '-100']], exp: 'PSC SID. Expect filed in 5 minutes', rel: 'Automatic on runway heading or 15 degrees either side. Other headings: rundown list', miss: '', out: '1 NM', ql: 'P, the Pasco radar', docs: [321, 288] },
  KYKM: { n: 'Yakima', by: 'GEG', f: { GND: '121.900', TWR: '133.250', ATIS: '125.250', APP: '123.800' }, hrs: '0600 to 2200', calm: '27 and 22, or 04 and 09 with 10 knots of tailwind', init: [['Everyone', '-100']], exp: 'North: NACHES DP. South: GROMO off 27 or 22, NACHES off 9. Expect filed in 5 minutes', rel: 'Every IFR departure. Rolling within 2 minutes', miss: '', out: '1 NM', inn: '7 miles', svfr: '3,000 or lower. Stop 5 minutes before IFR traffic', ql: 'Y, the Yakima radar', docs: [324, 288] },
  KALW: { n: 'Walla Walla', by: 'GEG', f: { GND: '121.600', TWR: '118.500' }, hrs: '0600 to 1830', calm: '02, or 20 with 10 knots of tailwind', init: [['Everyone', '080']], exp: 'Expect filed in 10 minutes', rel: 'From Pasco radar when asked', miss: 'Runway heading, 5,000', docs: [288] },
  KPDT: { n: 'Pendleton', by: 'GEG', f: { GND: '121.900', TWR: '119.700' }, hrs: '0600 to 2000', calm: '26 and 29, or 11 and 08 with 10 knots of tailwind', init: [['Everyone', '070']], exp: '', rel: 'From Pasco radar when asked', miss: 'Runway heading, 7,000', docs: [288] },
  KMWH: { n: 'Moses Lake', by: 'MWH', f: { GND: '121.900', TWR: '118.250', 'TWR E': '128.000', ATIS: '119.050', APP: '126.400' }, hrs: '0600 to 2200', calm: '14L, or 32R with 10 knots of tailwind', init: [['Everyone', '100']], exp: 'Expect filed in 5 minutes', rel: 'From Moses Lake Approach when asked', miss: 'Runway heading: 4,000 on 14L and 32R, 3,000 on the rest', svfr: '2,500 or lower', docs: [291, 290] },
  KLWS: { n: 'Lewiston', by: 'ZSE', f: { GND: '121.900', TWR: '119.400' }, hrs: '0600 to 2200', calm: '26 and 30, or 12 and 08 with 10 knots of tailwind', init: [['Everyone', '060']], exp: '', rel: 'From Center when asked', miss: 'Runway heading, 6,000', docs: [288] }
};
ZSE.airportGroups = [
  ['Seattle and the north', ['KSEA', 'KBFI', 'KPAE', 'KRNT', 'KTIW', 'KTCM', 'KOLM', 'KNUW', 'KBLI']],
  ['Portland', ['KPDX', 'KHIO', 'KTTD', 'KUAO', 'KVUO', 'KSLE']],
  ['Oregon', ['KEUG', 'KMFR', 'KRDM', 'KOTH', 'KLMT']],
  ['East of the Cascades', ['KGEG', 'KSFF', 'KCOE', 'KPSC', 'KYKM', 'KMWH', 'KALW', 'KPDT', 'KLWS']]
];
ZSE.facNames = { S46: 'Seattle TRACON', P80: 'Portland TRACON', GEG: 'Spokane Approach', EUG: 'Cascade Approach', ZSE: 'Seattle Center', ZVR: 'Vancouver', NUW: 'Whidbey Approach', LMT: 'Kingsley Approach', MWH: 'Moses Lake Approach' };

/* ---------------------------------------------------------------- CRDA (carried over from TJ's old IDS page, not a ZSE document) */
ZSE.crda = [
  { n: 'SEA south flow, VASHN RNP to 16R', pad: ['Z6R', 'HWK'], k: [['NSEA01', 'HAWKZ ghost on the 16R final'], ['NSEA16R', '16R ghost on the HAWKZ']], x: 'The ghost drops at RAYUU.' },
  { n: 'SEA north flow, SHIPZ RNP to 34L', pad: ['Z4L', 'MAR'], k: [['NSEA02', 'MARNR ghost on the 34L final'], ['NSEA34L', '34L ghost on the MARNR']], x: 'The ghost drops at BELNE.' },
  { n: 'PDX 28 flow, LIQWD RNP to 28R', pad: ['Y8R'], k: [['NPDX01', 'RNP ghost on the 28R final'], ['NPDX2T', 'Put pair 2 in tie mode']], x: 'The ghost drops at SSSUN. The old 28R and 21 pair is gone along with the 21 flow.' }
];
/* Spokane distances (GEG SOP) */
ZSE.gegDist = [
  ['3', 11002, [['A5', 9300], ['G5', 9000], ['8/26', 7450], ['C', 6850], ['A4', 5500], ['G3', 5050], ['A3', 4600], ['A2, G2', 2100]]],
  ['21', 11002, [['A2, G2', 8850], ['A3', 6350], ['G3', 5900], ['A4', 5450], ['C', 4150], ['G5', 2000], ['A5', 1700]]],
  ['8', 8199, [['A', 5900], ['G', 4000], ['D', 3000], ['C2', 1800]]],
  ['26', 8199, [['C2', 6350], ['D', 5150], ['G', 4150], ['A', 2250]]]
];

/* ---------------------------------------------------------------- SEA tower areas and the VFR crossover (S46-SEA LOA, attachment 2)
   A, B, C, D as in the LOA, traced from its figures. X is the crossover, west to southeast */
ZSE.seaTower = {"S":{"A":[47.4996,-122.3408,47.5,-122.333,47.5005,-122.3189,47.4996,-122.2988,47.4471,-122.2632,47.4388,-122.2611,47.4264,-122.2632,47.4168,-122.2696,47.4078,-122.283,47.3708,-122.2745,47.3403,-122.2675,47.3379,-122.2801,47.3362,-122.3013,47.3367,-122.3225,47.3381,-122.3404,47.3696,-122.3383,47.4047,-122.3281,47.409,-122.3401,47.4185,-122.3524,47.4316,-122.3584,47.4445,-122.3567,47.4473,-122.3619,47.4514,-122.3813,47.4578,-122.3694,47.4721,-122.3708,47.4805,-122.3612,47.4865,-122.3612,47.4876,-122.3644,47.491,-122.3637,47.496,-122.3524],"B":[47.5298,-122.3542,47.5337,-122.333,47.5346,-122.3119,47.5337,-122.2918,47.4996,-122.2988,47.5005,-122.3189,47.4996,-122.3408],"C":[47.4991,-122.4166,47.4996,-122.3408,47.496,-122.3524,47.491,-122.3637,47.4876,-122.3644,47.4865,-122.3612,47.4805,-122.3612,47.4721,-122.3708,47.4578,-122.3694,47.4514,-122.3813,47.4473,-122.3619,47.4445,-122.3567,47.4316,-122.3584,47.4185,-122.3524,47.409,-122.3401,47.4047,-122.3281,47.3696,-122.3383,47.3732,-122.3577,47.3827,-122.3824,47.397,-122.4036,47.4137,-122.4194,47.4316,-122.4289,47.4507,-122.4314,47.4721,-122.4282,47.4931,-122.4127],"D":[47.4996,-122.2988,47.4328,-122.2484,47.378,-122.2488,47.3732,-122.2608,47.3703,-122.2738,47.4078,-122.283,47.4168,-122.2696,47.4264,-122.2632,47.4388,-122.2611,47.4471,-122.2632,47.4948,-122.2988],"X":[47.4621,-122.4388,47.4626,-122.393,47.4633,-122.3507,47.4631,-122.3225,47.4612,-122.308,47.4543,-122.2942,47.4388,-122.2794,47.4113,-122.2555,47.3834,-122.2301]},"N":{"A":[47.4991,-122.3406,47.5006,-122.326,47.5009,-122.3107,47.4991,-122.2988,47.4477,-122.2647,47.4387,-122.2624,47.4296,-122.2639,47.4179,-122.2704,47.4081,-122.2839,47.3702,-122.275,47.3409,-122.2678,47.3376,-122.2839,47.3363,-122.3069,47.3371,-122.326,47.3386,-122.3402,47.3599,-122.3387,47.3697,-122.3425,47.4451,-122.3682,47.4495,-122.3701,47.4511,-122.3801,47.4573,-122.3674,47.4716,-122.3689,47.4796,-122.3597,47.4866,-122.3605,47.4874,-122.3632,47.49,-122.3624,47.4949,-122.3509],"B":[47.5294,-122.354,47.5333,-122.3337,47.5346,-122.3107,47.5335,-122.2923,47.4991,-122.2988,47.4991,-122.3406],"C":[47.4993,-122.4142,47.4991,-122.3406,47.4949,-122.3509,47.49,-122.3624,47.4874,-122.3632,47.4866,-122.3605,47.4796,-122.3597,47.4716,-122.3689,47.4573,-122.3674,47.4511,-122.3801,47.4495,-122.3701,47.4451,-122.3682,47.3697,-122.3425,47.3726,-122.3567,47.3816,-122.3797,47.3959,-122.4027,47.4153,-122.4199,47.4387,-122.4287,47.4568,-122.4295,47.4749,-122.4238,47.4928,-122.4103],"D":[47.4991,-122.2988,47.4335,-122.2494,47.3777,-122.2497,47.3733,-122.2628,47.3702,-122.275,47.4081,-122.2839,47.4179,-122.2704,47.4296,-122.2639,47.4387,-122.2624,47.4477,-122.2647,47.4944,-122.2988],"X":[47.4355,-122.4448,47.4368,-122.395,47.4384,-122.3567,47.4387,-122.3279,47.4366,-122.3069,47.4317,-122.2934,47.4205,-122.277,47.4055,-122.257,47.392,-122.2398]}};
ZSE.seaTops = { S: { A: 'Surface to 2,000', B: '1,100 to 2,000', C: 'Surface to 2,000', D: 'Surface to 2,000' }, N: { A: 'Surface to 3,000', B: '1,100 to 2,000', C: 'Surface to 2,000', D: 'Surface to 2,000' } };
/* point outs for the crossover: eastbound, westbound */
ZSE.crossover = { S: { name: 'Seahawk', e: 'A', w: 'A' }, N: { name: 'Mariner', e: 'Y', w: 'D' } };
ZSE.finalFixes = { S: ['FINKA', 'SODOE', 'DGLAS'], N: ['JALON', 'TIFYS', 'BUCKK'] };
/* Runway usage codes in the STARS general information text (S46-SEA LOA, c. Arrivals) */
ZSE.ssa = [['U', 'Unlimited'], ['8', 'Miles in trail at the threshold'], ['NA', 'None without coordination'], ['XX', 'Runway closed'], ['TM', 'As the tower TMC assigns']];
/* Visual separation between SEA and BFI (S46-SEA-BFI LOA). Zones and tracks traced from its attachments. Key: BFI flow, then SEA flow */
ZSE.zones = {
  needle: [47.6292, -122.4029, 47.6361, -122.3642, 47.6392, -122.319, 47.6379, -122.2731, 47.5354, -122.2919, 47.5358, -122.319, 47.5314, -122.3564],
  kent: [47.5166, -122.2931, 47.4348, -122.2931, 47.4382, -122.2619, 47.4464, -122.2325, 47.4586, -122.2077, 47.476, -122.1874]
};
ZSE.visTracks = {
  baS: ['BFI arrivals', 'arr', [47.672, -122.419, 47.6456, -122.4004, 47.5425, -122.313]],
  baN: ['BFI arrivals', 'arr', [47.408, -122.203, 47.4464, -122.2325, 47.5148, -122.29]],
  bdS: ['BFI departures', 'dep', [47.5155, -122.2905, 47.4464, -122.2325, 47.408, -122.203]],
  bdN: ['BFI departures', 'dep', [47.5425, -122.313, 47.573, -122.339, 47.588, -122.37, 47.594, -122.43]],
  saS: ['SEA arrivals', 'arr', [47.675, -122.311, 47.56, -122.311, 47.467, -122.311]],
  sdL: ['SEA departures, left turn', 'dep', [47.466, -122.308, 47.5345, -122.3177, 47.5737, -122.3203, 47.5978, -122.3319, 47.6078, -122.3513, 47.6113, -122.3739, 47.6117, -122.3965, 47.6196, -122.4288, 47.637, -122.4546]],
  sdR: ['SEA departures, right turn', 'dep', [47.466, -122.306, 47.4723, -122.2981, 47.494, -122.2732, 47.4992, -122.2619, 47.5007, -122.2425, 47.4971, -122.1761]]
};
ZSE.visual = {
  SS: { plan: 'Plan Alpha', t: ['baS', 'saS', 'bdS'], p: [['BFI', 'BFI arrivals and SEA arrivals', 'In the Needle zone, until the BFI arrival lands'], ['SEA', 'BFI departures and SEA arrivals', 'In the Kent zone']], x: [] },
  SN: { plan: 'Plan Alpha, split flow', t: ['baS', 'sdL', 'bdS', 'sdR'], p: [['BFI', 'BFI arrivals and SEA departures', 'In the Needle zone'], ['SEA', 'BFI departures and SEA departures', 'In the Kent zone, once BFI is making rolling calls. The quick table in the LOA leaves this one out, but the text has it']], x: ['S46 has BFI arrivals established outside ISOGE at or below 2,200.', 'BFI go-around: SEA may turn departures to a heading from 250 to 270 at 3,000, and keeps them until they reach 3,000.', 'SEA heavies and B757s: call S46 for release.'] },
  NN: { plan: 'Plan Bravo', t: ['bdN', 'sdL', 'baN', 'sdR'], p: [['BFI', 'BFI departures and SEA departures', 'In the Needle zone'], ['SEA', 'BFI arrivals and SEA departures', 'In the Kent zone']], x: [] },
  NS: { plan: 'Plan Bravo, split flow', t: ['bdN', 'saS', 'baN'], p: [['BFI', 'BFI departures and SEA arrivals', 'In the Needle zone'], ['BFI', 'BFI arrivals and SEA arrivals', 'BFI arrival in the Kent zone, SEA arrival still in the Needle zone'], ['SEA', 'BFI arrivals and SEA arrivals', 'BFI arrival in the Kent zone, SEA arrival between the two fields']], x: ['S46 has SEA 16 arrivals established outside BUGNE, ANVIL and KARFO at or above 3,100.', 'NEEDLE departures: heading 280, no sooner than 3 miles from the runway end and at 2,100, before the frequency change.', 'BFI go-around from a visual: heading 315, maintain 2,100. Once level and past the SEA final, heading 280, then the frequency change.', 'Both towers decide together when this one is on.'] }
};
/* Boeing Field distances (BFI SOP, appendix C) */
ZSE.bfiDist = [
  ['14R', 10007, [['B1, A1', 9900], ['B2, A2', 8700], ['B3, A4', 7250], ['B4, A7', 5600], ['A8', 5000], ['B5, A9', 4250], ['B7, A10', 2500]]],
  ['32L', 10007, [['B10', 9850], ['A11', 9000], ['B9', 8950], ['B7, A10', 7450], ['B5, A9', 5700], ['A8', 4950], ['B4, A7', 4350], ['B3, A4', 2700], ['B2, A2', 1250]]],
  ['14L', 3709, [['A2', 3700], ['A3', 2350], ['A4', 1950], ['A5', 1300], ['A7', 600]]],
  ['32R', 3709, [['A8', 3700], ['A7', 3050], ['A5', 2400], ['A4', 1700], ['A3', 1300]]]
];
/* How each PDX SID is cleared, by flow (from TJ's old PDX page, check it against the current charts) */
ZSE.pdxSay = [['LAVAA', 1, 0], ['CASCD', 1, 1], ['MINNE', 0, 0], ['WHAMY', 1, 1], ['HRMNS', 1, 0]];
ZSE.groups = [['A', 'Jets, except the SF50'], ['B', 'Faster than 200 knots true'], ['C', '150 to 200 knots'], ['D', '150 knots or slower'], ['LPJ', 'Low performance jets: C500 to C550, C25A, C25B, C25C, C25M, EA50, E50P, PC24, HDJT']];
