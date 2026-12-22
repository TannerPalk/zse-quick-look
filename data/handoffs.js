/* Handoffs between facilities. This is the file to edit when an LOA changes.

   Altitudes are in hundreds of feet, written the way a chart draws them:
     '+120'     at or above 12,000 (line under)
     '-100'     at or below 10,000 (line over)
     '=100'     at 10,000 (both lines)
     '090/230'  between 9,000 and 23,000
     'via'      descend via the STAR
   Each gate:
     d     'arr' into the TRACON, 'dep' out of it
     v     which view of the map it belongs to (see "views")
     n     name on the map          l   scratchpad letters
     a     arrow [from lat, from lon, to lat, to lon]
     lab   label offset in pixels [x, y] from the arrow label point, and the side it reads from
     chip  altitudes shown on the map
     z     Center sector on the other end      t   TRACON position
     rows  [who, altitude, note] lines for the detail panel
     rt    route text       dct  direct approved to
     hdg   released headings [from, to], magnetic
*/
window.ZSE = window.ZSE || {};
ZSE.handoffs = {

/* ------------------------------------------------------------------ S46 */
s46: {
  name: 'Seattle TRACON', id: 'S46', doc: 232,
  map: { geo: 'sound', c: [47.38, -122.40], rot: 15.5, nmW: 118, nmH: 134, outline: 'S46' },
  views: [['dep', 'Departures out'], ['arr', 'Arrivals in'], ['oly', 'Olympia area']],
  gates: [
    { id: 'pae', d: 'dep', v: 'dep', l: 'P', n: 'PAE', a: [48.05, -122.33, 48.34, -122.42], lab: [-10, -6, 'end'], chip: ['+100'], z: ['12'], t: 'A',
      rt: 'V23, PAE, GRIZZ STAR', rows: [['Filed', '+100', '']] },
    { id: 'alpse', d: 'dep', v: 'dep', l: 'J', n: 'ALPSE', a: [48.07, -122.11, 48.37, -122.02], lab: [12, -4, 'start'], chip: ['+130'], z: ['12'], t: 'A',
      rt: 'J503, J505 or vectors to ALPSE', dct: 'ALPSE', rows: [['Filed', '+130', ''], ['Paine area departures into S12', '=090', 'Direct ALPSE, climbing to 9,000, unless coordinated']] },
    { id: 'zadon', d: 'dep', v: 'dep', l: 'ZAD', n: 'ZADON', a: [47.562, -121.74, 47.555, -121.33], lab: [10, -10, 'start'], chip: ['+120'], z: ['31'], t: 'A',
      rt: 'ZIRAN', dct: 'ZELAK', rows: [['Filed', '+120', '']] },
    { id: 'normy', d: 'dep', v: 'dep', l: 'T', n: 'NORMY', a: [47.43, -121.72, 47.423, -121.31], lab: [10, 2, 'start'], chip: ['+120'], z: ['31'], t: 'A',
      rt: 'SEA 072 radial, V120, J12, J70, J90, CASHS, STEVS', dct: 'MODDA', rows: [['Filed', '+120', '']] },
    { id: 'vamps', d: 'dep', v: 'dep', l: 'M', n: 'VAMPS', a: [47.33, -121.83, 47.215, -121.32], lab: [10, 8, 'start'], chip: ['090/230'], z: ['01'], t: 'A',
      rt: 'V2, V298, T268', dct: 'BANDR', rows: [['Filed', '090/230', '']] },
    { id: 'summa', d: 'dep', v: 'dep', l: 'A', n: 'SUMMA', a: [46.98, -122.13, 46.66, -122.01], lab: [12, 2, 'start'], chip: ['+100'], z: ['32'], t: 'Y in south flow, A in north flow',
      rt: 'SUMMA SID, J5, SEA 146 radial', dct: 'SUMMA', rows: [['Filed', '+100', ''], ['From Paine', '', 'May be stacked above Seattle departures over SUMMA, whatever they filed']] },
    { id: 'buwzo', d: 'dep', v: 'dep', l: 'Q', n: 'BUWZO', a: [47.02, -122.31, 46.68, -122.31], lab: [8, 16, 'start'], chip: [], z: ['32'], t: 'Y',
      rt: 'HELNS STAR or KRATR STAR', rows: [['Portland arrivals', '', 'Every P80 arrival goes out this gate']] },
    { id: 'alder', d: 'dep', v: 'dep', l: 'E', n: 'ALDER', a: [46.98, -122.44, 46.66, -122.50], lab: [-8, 18, 'end'], chip: ['100/230'], z: ['32'], t: 'Y',
      rt: 'V495, J1', dct: 'ALDER', rows: [['Filed', '100/230', '']] },
    { id: 'elmaa', d: 'dep', v: 'dep', l: 'Z', n: 'ELMAA', a: [47.25, -123.02, 47.14, -123.42], lab: [-6, 18, 'end'], chip: ['+100'], z: ['02'], t: 'Y',
      rt: 'ELMAA SID, J70, SEA 230 radial', dct: 'ELMAA', rows: [['Filed', '+100', ''], ['From Paine in south flow', '', 'May be stacked above Seattle departures over HAROB or ELMAA, whatever they filed']] },
    { id: 'harob', d: 'dep', v: 'dep', l: 'ZFM', n: 'HAROB', a: [47.32, -122.98, 47.27, -123.38], lab: [-8, -4, 'end'], chip: ['+100'], z: ['02'], t: 'Y',
      rt: 'HAROB SID, Q1', dct: 'HAROB', rows: [['Filed', '+100', '']] },
    { id: 'bangr', d: 'dep', v: 'dep', l: 'YFM', n: 'BANGR', a: [47.60, -122.90, 47.70, -123.30], lab: [-8, 12, 'end'], chip: ['+100'], z: ['03'], t: 'Y',
      rt: 'BANGR SID', dct: 'ARRIE', rows: [['Filed', '+100', '']] },
    { id: 'arrie', d: 'dep', v: 'dep', l: 'Y', n: 'ARRIE', a: [47.69, -122.92, 47.83, -123.34], lab: [-8, -6, 'end'], chip: ['+100'], z: ['03'], t: 'Y',
      rt: 'J523, SEA 281 radial', dct: 'ARRIE', rows: [['Filed', '+100', '']] },

    { id: 'glasr', d: 'arr', v: 'arr', n: 'GLASR', a: [47.87, -121.10, 47.88, -121.60], lab: [8, -12, 'start'], chip: ['via'], z: ['31'], t: 'E', hdg: [180, 290],
      rt: 'GLASR STAR, Groups A and B', rows: [['To SEA', 'via', 'Descend via'], ['To BFI or RNT', '=100 or =110', 'Cross JAKSN. In north flow hand off to S46 A']] },
    { id: 'devyn', d: 'arr', v: 'arr', n: 'DEVYN', a: [48.10, -121.50, 48.02, -121.86], lab: [8, -10, 'start'], chip: ['-100'], z: ['31'], t: 'E', hdg: [180, 290],
      rt: 'DEVYN STAR to the Paine area whenever possible', rows: [['Can take the STAR', '', 'Clear via the DEVYN STAR'], ['Cannot, and north of the PAE 090 radial', '-100', 'Direct PAE, cross 35 NM east of PAE. Hand off to S46 E']] },
    { id: 'skyko', d: 'arr', v: 'arr', n: 'SKYKO', a: [47.69, -121.10, 47.70, -121.58], lab: [8, 2, 'start'], chip: ['=100', '=110'], z: ['31'], t: 'E', hdg: [180, 290],
      rt: 'SKYKO STAR, Groups B, C and D. Never a DH8D', rows: [['Enter S46', '=100 or =110', ''], ['Medevac direct KBFI', '=100', 'Hand off to S46 A, released for control']] },
    { id: 'bandr', d: 'arr', v: 'arr', n: 'V2, V298, T268', a: [47.17, -121.06, 47.30, -121.62], lab: [8, 6, 'start'], chip: ['=100', '=080'], z: ['01'], t: 'E', hdg: [220, 310],
      rt: 'V2, V298 or T268, Groups C and D', rows: [['Cross the S46 boundary', '=100 or =080', ''], ['BANDR direct, Seattle and Paine airports', '=080', 'Groups C and D']] },
    { id: 'chins', d: 'arr', v: 'arr', n: 'CHINS', a: [47.0745, -121.5162, 47.24, -121.87], lab: [12, 4, 'start'], chip: ['via'], z: ['01'], t: 'E', hdg: [220, 310],
      rt: 'CHINS STAR, everyone', rows: [['CHINS STAR', 'via', 'Descend via'], ['Medevac direct KBFI', '=100', 'Hand off to S46 A, released for control']] },
    { id: 'raddy', d: 'arr', v: 'arr', n: 'RADDY direct TCM', a: [46.97, -121.52, 47.02, -121.92], lab: [10, 10, 'start'], chip: ['=100'], z: ['01'], t: 'N', hdg: [220, 310],
      rt: 'RADDY direct TCM, landing in the Olympia area', rows: [['Cross the S46 boundary', '=100', 'South of TCM may go RADDY direct destination']] },
    { id: 'v204', d: 'arr', v: 'arr', n: 'V204', a: [46.62, -121.86, 46.77, -122.24], lab: [12, 12, 'start'], chip: ['-100'], z: ['32'], t: 'N',
      rt: 'Within the confines of V204', rows: [['Cross the S46 boundary', '-100', 'Everyone']] },
    { id: 'hawkz', d: 'arr', v: 'arr', n: 'HAWKZ', a: [46.52, -122.72, 46.87, -122.64], lab: [10, 18, 'start'], chip: ['via'], z: ['02'], t: 'W', hdg: [310, 40],
      rt: 'HAWKZ STAR, Group A', rows: [['South flow', 'via', 'Descend via, or direct PIKEZ and comply with the STAR'], ['North flow', 'via', 'Descend via']] },
    { id: 'olm', d: 'arr', v: 'arr', n: 'OLM STAR', a: [46.50, -122.93, 46.86, -122.90], lab: [-8, 20, 'end'], chip: ['via'], z: ['02'], t: 'W', hdg: [310, 40],
      rt: 'OLM STAR, Groups A and B', rows: [['South flow', 'via', 'Descend via, or direct ARVAD within 15 DME of OLM and comply with the STAR'], ['North flow', 'via', 'Descend via'], ['Groups C and D to Seattle or Paine', '-100', 'Cross the Olympia boundary, hand off to S46 N, not routed over SEA'], ['Olympia area arrivals', '-100', 'Cross the Olympia boundary, hand off to S46 N']] },
    { id: 's04', d: 'arr', v: 'arr', n: 'From S04', a: [46.55, -123.36, 46.83, -123.20], lab: [-8, 12, 'end'], chip: ['-090'], z: ['04'], t: 'N',
      rt: 'Low altitude from the south', rows: [['Olympia area arrivals', '-090', 'Enter level'], ['Seattle and Paine arrivals', '-090', 'Enter level, not routed over SEA'], ['Overflights', '-090', 'T355, V165, V287, or within V165 (OLM to DIGGN)']] },
    { id: 'emden', d: 'arr', v: 'arr', n: 'EMDEN', a: [47.62, -123.40, 47.34, -123.12], lab: [-10, -4, 'end'], chip: ['=100'], z: ['03'], t: 'N', hdg: [90, 160],
      rt: 'OLM 315 radial, landing in the Olympia area', rows: [['Cross EMDEN (OLM 30 DME)', '=100', 'Everyone']] },
    { id: 'jawbn', d: 'arr', v: 'arr', n: 'JAWBN, MARNR', a: [48.24, -123.18, 47.97, -122.84], lab: [-8, -10, 'end'], chip: ['via'], z: ['03'], t: 'W', hdg: [90, 160],
      rt: 'JAWBN or MARNR STAR, Group A', rows: [['Either flow', 'via', 'Descend via']] },

    { id: 'v27', d: 'dep', v: 'oly', l: 'Z', n: 'V27', a: [47.22, -123.08, 47.09, -123.56], lab: [-6, 20, 'end'], chip: ['+040'], z: ['02'], t: 'K',
      rt: 'CARRO, V27', rows: [['Filed', '+040', '']] },
    { id: 'docra', d: 'dep', v: 'oly', n: 'DOCRA', a: [46.968, -123.12, 46.96, -123.54], lab: [-4, 20, 'end'], chip: ['+060'], z: ['02'], t: 'N',
      rt: 'V204 westbound', rows: [['Filed', '+060', '']] },
    { id: 'v187', d: 'dep', v: 'oly', l: 'I', n: 'V187', a: [46.84, -123.06, 46.63, -123.31], lab: [-10, 12, 'end'], chip: ['+050'], z: ['04', '02'], t: 'N',
      rt: 'OLM, V187 to AST', dct: 'AST', rows: [['Filed', '+050', 'S04 has 090 and below, S02 has 100 and above']] },
    { id: 'zolgi', d: 'dep', v: 'oly', n: 'T355', a: [46.72, -123.22, 46.46, -123.44], lab: [-10, 14, 'end'], chip: ['+050'], z: ['04', '02'], t: 'N',
      rt: 'ZOLGI, T355', rows: [['Filed', '+050', 'S04 has 090 and below, S02 has 100 and above']] },
    { id: 'v165', d: 'dep', v: 'oly', l: 'U', n: 'V165', a: [46.80, -122.97, 46.54, -123.07], lab: [-2, 24, 'middle'], chip: ['+070'], z: ['04', '02'], t: 'N',
      rt: 'OLM, V165 to ATASY', dct: 'ATASY', rows: [['Filed', '+070', 'S04 has 090 and below, S02 has 100 and above']] },
    { id: 'v287', d: 'dep', v: 'oly', l: 'L', n: 'V287', a: [46.80, -122.857, 46.52, -122.775], lab: [2, 24, 'middle'], chip: ['+070'], z: ['04', '02'], t: 'N',
      rt: 'OLM, V287 to BTG', dct: 'COUGA', rows: [['Filed', '+070', 'S04 has 090 and below, S02 has 100 and above']] },
    { id: 'v23', d: 'dep', v: 'oly', l: 'F', n: 'V23', a: [46.80, -122.59, 46.54, -122.66], lab: [0, 24, 'middle'], chip: ['070/090'], z: ['04'], t: 'N',
      rt: 'MCKEN, V23 to BTG', dct: 'COUGA', rows: [['Filed', '070/090', '']] },
    { id: 'v495', d: 'dep', v: 'oly', l: 'E', n: 'V495, J1', a: [46.80, -122.417, 46.53, -122.455], lab: [6, 24, 'start'], chip: ['100/230'], z: ['32'], t: 'Y',
      rt: 'ALDER, V495 or J1', dct: 'ALDER', rows: [['Filed', '100/230', '']] },
    { id: 'mocaa', d: 'dep', v: 'oly', n: 'MOCAA', a: [46.77, -122.29, 46.655, -122.06], lab: [10, 14, 'start'], chip: ['+100'], z: ['32'], t: 'N',
      rt: 'MOCAA SID', rows: [['Filed', '+100', '']] },
    { id: 'v204e', d: 'dep', v: 'oly', l: 'D', n: 'V204', a: [46.82, -122.30, 46.735, -122.02], lab: [10, -8, 'start'], chip: [], z: ['32'], t: 'N',
      rt: 'V204 or heading 110', dct: 'ALDER', rows: [['From Olympia area airports', '', 'Join V204 or fly heading 110']] },
    { id: 'olyeast', d: 'dep', v: 'oly', l: 'A', n: 'SUMMA, J5, J54', a: [46.93, -122.12, 46.86, -121.84], lab: [10, -6, 'start'], chip: [], z: ['32'], t: 'N',
      rt: 'J5 or J54', dct: 'SUMMA', rows: [['From Olympia area airports', '', 'Direct SUMMA approved']] },
    { id: 'olywest', d: 'dep', v: 'oly', l: 'Z', n: 'ELMAA', a: [47.10, -123.18, 47.02, -123.58], lab: [-8, 4, 'end'], chip: [], z: ['02'], t: 'N',
      rt: 'Heading 250 or the SEA 230 radial', dct: 'ELMAA', rows: [['From Olympia area airports', '', 'Direct ELMAA approved']] }
  ],
  release: [
    { d: 'dep', from: 'S46', to: 'Center', climb: 1, turn: 30, speed: 1, note: 'Center can also level Group A at 15,000, and Groups B, C and low performance jets at or above 13,000.' },
    { d: 'dep', v: 'oly', from: 'S46', to: 'Center', title: 'Leaving the side of the Olympia area, filed 9,000 or lower', turn: 30, speed: 1, note: 'No climb.' },
    { d: 'dep', v: 'oly', from: 'S46', to: 'Center', title: 'Olympia departures filed higher, sent at 9,000 into S03 or S32', climb: 1, speed: 1, note: 'No turns.' },
    { d: 'arr', from: 'Center', to: 'S46', descend: 1, speed: 40, hdg: 1, note: 'Speeds up to 40 knots. Headings depend on the sector: open a gate to see its range. Change frequency by 40 DME from SEA.' },
    { d: 'arr', from: 'Center', to: 'S46', title: 'Entering the Olympia area', descend: 1, turn: 30, speed: 40 }
  ],
  rules: [
    ['arr', 'Jets on a STAR: at least 5 miles in trail.'],
    ['arr', 'DH8Ds and low performance jets go on the jet arrivals with the jet restrictions.'],
    ['arr', 'North flow: S31 arrivals landing BFI or RNT are handed to S46 A.'],
    ['arr', 'Group A may enter at 250 knots.'],
    ['arr', 'In north flow, Center coordinates anything on T317.'],
    ['dep', 'Give Center 3 miles increasing to 5 or more.'],
    ['dep', 'Coordinate speeds between departures on the same course.'],
    ['dep', 'Same-gate Seattle departures may be stacked between 12,000 and 15,000: Group A over other Group A from a different airport (higher filed on top), or Group A over Groups B, C and D.'],
    ['oly', 'Olympia area departures filed above 9,000 that stay out of the Seattle and Tacoma areas are assigned 9,000.'],
    ['oly', 'Crossing the Olympia area at 9,000 or lower on T355, V187, V165, V287 or V23: even northbound, odd southbound.'],
    ['oly', 'Chehalis arrivals: coordinate with S04 before the approach clearance, then hand off to S04.'],
    ['oly', 'R-6703 above 9,000 needs notice to Center first.'],
    ['oly', 'VFR on top at 9,500 or lower may stay on course.']
  ]
},

/* ------------------------------------------------------------------ P80 */
p80: {
  name: 'Portland TRACON', id: 'P80', doc: 293,
  map: { geo: 'columbia', c: [45.53, -122.56], rot: 15, nmW: 118, nmH: 108, outline: 'P80ring' },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out'], ['more', 'Other routes']],
  gates: [
    { id: 'helns', d: 'arr', v: 'arr', n: 'HELNS gate', a: [46.33, -122.33, 45.98, -122.42], ring: [[46.0977, -122.49], [46.1, -122.2833], [46.035, -122.21]], lab: [12, 4, 'start'], chip: ['100/120'], z: ['32'], t: 'N',
      rt: 'From the north', rows: [['KRATR STAR to PDX', 'via', 'Descend via'], ['HELNS STAR to PDX', '', 'Published restrictions and speeds'], ['Jets via BTG', '=120', 'Not on the HELNS or KRATR'], ['Everyone else via BTG', '=100', 'Not on the HELNS or KRATR']] },
    { id: 'hhood', d: 'arr', v: 'arr', n: 'HHOOD gate', a: [45.53, -121.28, 45.53, -121.86], ring: [[45.6167, -121.7333], [45.4917, -121.7111], [45.38, -121.82]], lab: [-6, -14, 'start'], chip: ['080/150'], z: ['34'], t: 'N',
      rt: 'From the east', rows: [['HHOOD STAR to PDX', 'via', 'Descend via'], ['HHOOD direct PDX', '=080', 'For arrivals that cannot hold 250 knots'], ['HHOOD direct TTD', '=080', 'Cross HHOOD'], ['HHOOD direct EMZEY', '=160', 'Not landing PDX or TTD']] },
    { id: 'moxee', d: 'arr', v: 'arr', n: 'MOXEE gate', a: [44.66, -122.74, 45.09, -122.71], ring: [[44.962, -122.58], [45.0, -122.725], [45.055, -122.717]], lab: [12, 10, 'start'], chip: ['080/150'], z: ['06'], t: 'D',
      rt: 'From the south', rows: [['TMBRS STAR, jets and DH8D to PDX', 'via', 'Descend via'], ['OCITY STAR, jets to HIO or TTD', '=120', '250 knots or less at VANTZ'], ['OCITY STAR, others to HIO, TTD or PDX', '=100', '250 knots or less at VANTZ'], ['Via BTG, jets', '=120', '250 knots or less at the gate'], ['Via BTG, turboprops', '=100', '250 knots or less at the gate'], ['Via BTG, props', '=080', '250 knots or less at the gate'], ['Via UAO, landing UAO', '=060', '']] },

    { id: 'olmg', d: 'dep', v: 'dep', n: 'OLM gate', a: [45.98, -122.80, 46.30, -122.88], ring: [[45.955, -123.15], [46.0, -123.075], [46.093, -122.60]], lab: [-12, -2, 'end'], chip: ['-150'], z: ['04', '02'], t: 'N',
      rt: 'North and northwest', rows: [['Assign', '-150', '15,000 or filed, whichever is lower'], ['V495 or J1 northbound filed 16,000 or above', '', 'Hand off to S32, who points out to S02']] },
    { id: 'pdtg', d: 'dep', v: 'dep', n: 'PDT gate', a: [45.80, -122.10, 45.93, -121.62], ring: [[45.985, -122.15], [45.8667, -121.9833], [45.64, -121.756]], lab: [10, -6, 'start'], chip: ['-150'], z: ['34'], t: 'N',
      rt: 'East and northeast', rows: [['Assign', '-150', '15,000 or filed, whichever is lower']] },
    { id: 'rdmg', d: 'dep', v: 'dep', n: 'RDM gate', a: [45.22, -122.12, 45.02, -121.78], ring: [[45.30, -121.885], [45.1833, -122.0], [44.985, -122.25]], lab: [10, 12, 'start'], chip: ['-150'], z: ['05'], t: 'D',
      rt: 'Southeast', rows: [['Assign', '-150', '15,000 or filed, whichever is lower']] },
    { id: 'lmtg', d: 'dep', v: 'dep', n: 'LMT gate', a: [45.05, -122.36, 44.72, -122.37], ring: [[44.965, -122.29], [44.935, -122.4778]], lab: [10, 18, 'start'], chip: ['140/150'], z: ['06'], t: 'D',
      rt: 'South', rows: [['Assign', '140/150', 'S06 owns above 13,000 here, S05 is underneath']] },
    { id: 'ubgg', d: 'dep', v: 'dep', n: 'UBG gate', a: [45.25, -123.03, 44.99, -123.28], ring: [[45.07, -122.77], [45.16, -123.10], [45.3, -123.2167], [45.38, -123.26]], lab: [-10, 14, 'end'], chip: ['-150'], z: ['06'], t: 'D or V',
      rt: 'Southwest', rows: [['Assign', '-150', 'Odd altitudes, since they enter S06'], ['Landing SLE', '=050', '']] },
    { id: 'astg', d: 'dep', v: 'dep', n: 'AST gate', a: [45.70, -123.18, 45.76, -123.66], ring: [[45.49, -123.327], [45.722, -123.3636], [45.8672, -123.3033], [45.93, -123.20]], lab: [-6, -14, 'middle'], chip: ['-150'], z: ['04'], t: 'N or D',
      rt: 'West and northwest', rows: [['Assign', '-150', '15,000 or filed, whichever is lower']] },

    { id: 'keiko', d: 'arr', v: 'more', n: 'V112 at KEIKO', a: [46.02, -123.56, 45.90, -123.05], lab: [-4, -14, 'middle'], chip: ['=110', '=050'], z: ['04'], t: 'N',
      rt: 'V112 eastbound', rows: [['Jets', '=110', 'Cross KEIKO'], ['Others', '=050', ''], ['From Alaska via KEIKO, BTG', '=110', 'Cross KEIKO']] },
    { id: 'v23s', d: 'arr', v: 'more', n: 'V23 southbound', a: [46.33, -122.67, 45.98, -122.62], lab: [-12, 6, 'end'], chip: ['=050'], z: ['04'], t: 'N',
      rt: 'V23 southbound', rows: [['Not jets', '=050', '']] },
    { id: 'v165s', d: 'arr', v: 'more', n: 'V165 or HIO', a: [46.24, -123.14, 45.92, -123.02], lab: [-14, 0, 'end'], chip: ['=110', '=070'], z: ['04', '02'], t: 'N',
      rt: 'V165 southbound not landing PDX, and anything landing HIO', rows: [['Jets', '=110', ''], ['Others', '=070', '']] },
    { id: 'ubgn', d: 'arr', v: 'more', n: 'UBG northbound', a: [44.80, -123.10, 45.20, -123.00], lab: [-12, 14, 'end'], chip: ['=060'], z: ['06'], t: 'V',
      rt: 'Direct UBG', rows: [['Not jets (DH8D and E120 excepted)', '=060', 'Cleared to destination via UBG direct']] },
    { id: 'ocean', d: 'arr', v: 'more', n: 'Oceanic via UBG', a: [45.10, -123.72, 45.27, -123.22], lab: [-2, 24, 'middle'], chip: ['=100'], z: ['06'], t: 'D',
      rt: 'Northeast-bound oceanic, UBG direct', rows: [['Cross the boundary', '=100', '250 knots or less']] },
    { id: 'timbr', d: 'arr', v: 'more', n: 'TIMBR military', a: [45.66, -123.74, 45.735, -123.24], lab: [-2, 24, 'middle'], chip: ['=130'], z: ['04'], t: 'D',
      rt: 'Back from W-570 or the EEL MOA', rows: [['Runway 10 flow', '=130', 'TIMBR direct, 300 knots'], ['Runway 28 flow', '=130', 'TIMBR, BTG']] },
    { id: 'elkes', d: 'arr', v: 'more', n: 'ELKES military', a: [44.68, -122.16, 44.98, -122.33], lab: [14, 8, 'start'], chip: ['=130'], z: ['05'], t: 'D',
      rt: 'Back from the JUNIPER, HART or REDHAWK MOAs', rows: [['Runway 10 flow', '=130', 'ELKES, OSWEG'], ['Runway 28 flow', '=130', 'ELKES, ICEAX, 300 knots'], ['Released', '', 'Right turns up to 90 degrees']] }
  ],
  release: [
    { d: 'dep', from: 'P80', to: 'Center', turn: 'any', climb: 'at 15,000', note: 'Turns within the airspace of the sector handing off. Climb only once the aircraft is assigned 15,000.' },
    { d: 'arr', v: 'arr', from: 'Center', to: 'P80', descend: 1, turn: 30 },
    { d: 'arr', v: 'more', from: 'Center', to: 'P80', descend: 1, turn: 30, note: 'Over ELKES: up to 90 degrees to the right.' }
  ],
  rules: [
    ['arr', 'Everyone is level at the assigned altitude before the boundary, unless the table says otherwise.'],
    ['arr', 'Turboprops may use the jet routes with the restrictions that go with them.'],
    ['dep', 'Send every departure through the gate for its route, on course.'],
    ['dep', 'Into S06: odd altitudes. Landing Salem: 5,000.'],
    ['dep', 'VFR on top through an arrival gate: 9,500 or lower.'],
    ['more', 'Overflights northbound: V287 or V495, UBG, V165 at an even altitude. T276 at 8,000.'],
    ['more', 'Overflights southbound: V165, UBG, V287 or V295 at an odd altitude. V495, BTG, then V23, V182, V495 or V287 at 15,000. T276 at 7,000. T355 odd, 9,000 or higher.']
  ]
},

/* ------------------------------------------------------------------ GEG */
geg: {
  name: 'Spokane Approach', id: 'GEG', doc: 325, sub: 'Spokane, Pasco and Yakima',
  map: { geo: 'pnw', c: [47.04, -118.74], rot: 15, nmW: 226, nmH: 214, outlines: ['GEG', 'PSC', 'YKM', 'MWH'], labels: [['GEG', 47.98, -117.72, 'Spokane', '-120'], ['PSC', 46.10, -118.90, 'Pasco', '-100'], ['YKM', 46.40, -120.65, 'Yakima', '-100']] },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out']],
  gates: [
    { id: 'zoomr', d: 'arr', v: 'arr', n: 'ZOOMR', a: [47.36, -119.05, 47.49, -118.32], lab: [-4, -14, 'middle'], chip: ['=130', '=090'], z: ['18'], t: 'W',
      rt: 'Between the GEG 213 and 276 radials: ZOOMR STAR to GEG, SFF and SKA', rows: [['Jets at 13,000 or above', '=130', 'Then cross the side boundary at or below 16,000'], ['Everyone else at 9,000 or above', '=090', ''], ['Over Moses Lake airspace', '=110', 'Also V112']] },
    { id: 'gegany', d: 'arr', v: 'arr', n: 'Any other side', a: [48.54, -117.02, 48.16, -117.30], lab: [12, -2, 'start'], chip: ['=130', '=090'], z: ['18', '08'], t: 'E or W',
      rt: 'On course', rows: [['Jets at 13,000 or above', '=130', ''], ['Everyone else at 9,000 or above', '=090', ''], ["Coeur d'Alene jets north of the GEG 100 radial", '=100', '']] },
    { id: 'pertt', d: 'arr', v: 'arr', n: 'V298 or PERTT', a: [47.14, -121.18, 46.88, -120.62], lab: [6, -12, 'start'], chip: ['=110', '=090'], z: ['01'], t: 'Y',
      rt: 'Between the YKM 266 and 310 radials: V298, or direct PERTT then V298', rows: [['Jets at 11,000 or above', '=110', ''], ['Everyone else', '=090', '']] },
    { id: 'pscarr', d: 'arr', v: 'arr', n: 'Pasco and Yakima', a: [45.42, -119.90, 45.86, -119.56], lab: [-8, 18, 'middle'], chip: ['=110', '=090'], z: ['09'], t: 'P or Y',
      rt: 'On course', rows: [['Jets at 11,000 or above', '=110', ''], ['Everyone else', '=090', '']] },
    { id: 'alwpdt', d: 'arr', v: 'arr', n: 'PDT and ALW', a: [45.88, -117.36, 45.99, -117.98], lab: [6, 20, 'middle'], chip: ['=090'], z: ['08'], t: 'P',
      rt: 'Between the ALW 357 radial (V444) and the PDT 261 radial, clockwise', rows: [['Pendleton and Walla Walla arrivals', '=090', '']] },

    { id: 'v120', d: 'dep', v: 'dep', n: 'West, on or north of V120', a: [47.52, -118.26, 47.46, -119.02], lab: [-2, -14, 'middle'], chip: ['-120'], z: ['18'], t: 'W',
      rt: 'Between the GEG 222 and 257 radials, above 10,000', rows: [['V120 or north', '', 'On or north of the GEG 257 radial, heading 260']] },
    { id: 'sv120', d: 'dep', v: 'dep', n: 'Southwest, south of V120', a: [47.15, -118.20, 46.86, -118.70], lab: [4, 22, 'middle'], chip: ['-120'], z: ['18', '09'], t: 'W',
      rt: 'Between the GEG 222 and 257 radials, above 10,000', rows: [['South of V120', '', 'On or south of the GEG 222 radial, heading 215']] },
    { id: 'gegout', d: 'dep', v: 'dep', n: 'Any other side', a: [48.12, -117.34, 48.50, -117.04], lab: [12, 0, 'start'], chip: ['-120'], z: ['18', '08'], t: 'E or W',
      rt: 'On course', rows: [['Assign', '-120', 'Expect filed altitude in 5 minutes']] },
    { id: 'pscout', d: 'dep', v: 'dep', n: 'Pasco and Yakima', a: [45.92, -119.48, 45.48, -119.70], lab: [-10, 10, 'end'], chip: ['-100'], z: ['09'], t: 'P or Y',
      rt: 'On course', rows: [['Assign', '-100', 'Expect filed altitude in 5 minutes'], ['PDT departures between the PDT 096 and 256 radials', '', 'Coordinate first. An alias message is fine'], ['Yakima on V448 southwest', '', 'Coordinate first']] }
  ],
  release: [
    { d: 'dep', from: 'Spokane', to: 'Center', climb: 'at top altitude', turn: 30, note: 'Climb for aircraft assigned 12,000 (Spokane) or 10,000 (Pasco and Yakima). VFR on top is exempt.' },
    { d: 'arr', from: 'Center', to: 'Spokane', descend: 1, turn: 30 }
  ],
  rules: [
    ['arr', 'Sandpoint: Center keeps control. Accepting the handoff approves the LOC/DME-A or RNAV (GPS)-B, and Spokane clears the approach.'],
    ['arr', 'Spokane tells S18 the runways in use at GEG and SKA. Center tells Spokane the status of R-6714.'],
    ['dep', '5 miles, or 3 increasing to 5 when diverging or when the lead is faster.'],
    ['dep', 'Radio callsign is Spokane Approach on every sector.']
  ]
},

/* ------------------------------------------------------------------ EUG + MFR */
eug: {
  name: 'Cascade Approach, Eugene', id: 'EUG', doc: 277, sub: 'Open 0600 to 2330 local. Closed: S06 has it',
  map: { geo: 'pnw', c: [44.10, -123.16], rot: 15, nmW: 118, nmH: 104, outlines: ['EUG'], labels: [['EUG', 44.02, -123.38, 'Eugene', '-090']] },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out']],
  gates: [
    { id: 'eugn', d: 'arr', v: 'arr', n: 'From S06', a: [44.88, -122.76, 44.48, -122.98], lab: [12, 0, 'start'], chip: ['=100'], z: ['06'], t: 'E',
      rt: 'Direct EUG', rows: [['EUG arrivals at 10,000 or above', '=100', 'Cross the EUG 35 DME arc'], ['EUG arrivals below 10,000', '=070 or =050', ''], ['Corvallis arrivals, EUG 320 to 020 radials', '=050', 'On V495 or direct CVO'], ['Other airports at 10,000 or above', '=100', ''], ['Other airports below', '=070', '']] },
    { id: 'eugs', d: 'arr', v: 'arr', n: 'From S36', a: [43.28, -123.10, 43.70, -123.16], lab: [12, 14, 'start'], chip: ['=100'], z: ['36'], t: 'E',
      rt: 'From the south', rows: [['At 10,000 or above, south flow', '=100', ''], ['At 10,000 or above, north flow', '=100', 'Between the EUG 125 and 180 radials, cross 30 NM southeast of EUG at 10,000'], ['Below 10,000', '=080', '']] },
    { id: 'eugnd', d: 'dep', v: 'dep', n: 'To S06', a: [44.44, -123.05, 44.86, -122.92], lab: [12, 0, 'start'], chip: ['-090'], z: ['06'], t: 'E',
      rt: 'Preferred route', rows: [['Filed 10,000 or above', '=090', 'Expect filed in 5 minutes'], ['Below 10,000', '', 'Even altitudes'], ['Landing SLE', '=040', 'On course']] },
    { id: 'eugsd', d: 'dep', v: 'dep', n: 'To S36', a: [43.72, -123.14, 43.30, -123.10], lab: [12, 14, 'start'], chip: ['-090'], z: ['36'], t: 'E',
      rt: 'Between the EUG 140 and 170 radials: direct RBG', rows: [['Filed 10,000 or above', '=090', 'Expect filed in 5 minutes'], ['Below 10,000', '', 'Odd altitudes']] }
  ],
  release: [
    { d: 'dep', from: 'Eugene', to: 'Center', climb: 'at 9,000', turn: 30, note: 'Climb once assigned 9,000. Center has full control on contact for aircraft landing RBG, OTH or SLE.' },
    { d: 'arr', from: 'Center', to: 'Eugene', descend: 1, turn: 30 }
  ],
  rules: [
    ['dep', '5 miles between departures entering Center.'],
    ['arr', 'Only the tower open: S06 gives inbound information by 20 miles and switches frequency between 15 and 5 miles. IFR departures need a release.'],
    ['arr', 'IR-346: coordinate 3 minutes ahead.']
  ]
},
mfr: {
  name: 'Cascade Approach, Medford', id: 'MFR', doc: 278, sub: 'Open 0600 to 2330 local. Closed: S36 has it',
  map: { geo: 'pnw', c: [42.42, -122.92], rot: 14, nmW: 118, nmH: 100, outlines: ['MFR'], labels: [['MFR', 42.36, -123.12, 'Medford', '-110']] },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out']],
  gates: [
    { id: 'mfrhi', d: 'arr', v: 'arr', n: 'At 12,000 or above', a: [43.16, -122.60, 42.80, -122.74], lab: [12, -2, 'start'], chip: ['=120'], z: ['36', '10', '30'], t: 'M',
      rt: 'Any direction', rows: [['South flow', '=120', ''], ['North flow', '=120', 'Between the OED 120 and 180 radials, cross 35 NM southeast of OED']] },
    { id: 'mfrlow36', d: 'arr', v: 'arr', n: 'Below 12,000 from S36', a: [43.10, -123.30, 42.76, -123.14], lab: [-10, -2, 'end'], chip: ['=090'], z: ['36'], t: 'M',
      rt: 'From the north', rows: [['Below 12,000', '=090', '']] },
    { id: 'mfrlow10', d: 'arr', v: 'arr', n: 'Below 12,000 from S10 or S30', a: [41.78, -122.60, 42.10, -122.76], lab: [10, 16, 'start'], chip: ['=100'], z: ['10', '30'], t: 'M',
      rt: 'From the east or south', rows: [['Below 12,000', '=100', '']] },
    { id: 'mfrout', d: 'dep', v: 'dep', n: 'Any direction', a: [42.70, -122.80, 43.06, -122.66], lab: [12, 0, 'start'], chip: ['-110'], z: ['36', '10', '30'], t: 'M',
      rt: 'On course', rows: [['Filed 12,000 or above', '=110', 'Expect filed in 5 minutes'], ['Below 12,000', '', 'As filed']] },
    { id: 'v122', d: 'dep', v: 'dep', n: 'V122 to LMT', a: [42.44, -122.42, 42.34, -121.94], lab: [6, 20, 'middle'], chip: ['-110'], z: ['10'], t: 'M',
      rt: 'Between the OED 060 and 090 radials: V122 to LMT', rows: [['Assign', '-110', '']] }
  ],
  release: [
    { d: 'dep', from: 'Medford', to: 'Center', climb: 'at 11,000', turn: 30, note: 'Climb once assigned 11,000. Turns after the handoff and frequency change.' },
    { d: 'arr', from: 'Center', to: 'Medford', descend: 1, turn: 30, note: 'Within 40 NM of MFR.' }
  ],
  rules: [['dep', '5 miles between departures entering Center.']]
},

/* ------------------------------------------------------------------ MWH, LMT, RDM */
mwh: {
  name: 'Grant County Approach', id: 'MWH', doc: 290, sub: 'Open 0600 to 2200 local. Closed: S18 has it',
  map: { geo: 'pnw', c: [47.25, -119.32], rot: 15, nmW: 112, nmH: 88, outlines: ['MWH'], labels: [['MWH', 47.02, -119.22, 'Moses Lake', '-100']] },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out']],
  gates: [
    { id: 'mwhin', d: 'arr', v: 'arr', n: 'Any direction', a: [47.52, -118.42, 47.40, -118.90], lab: [6, -14, 'middle'], chip: ['=110'], z: ['18'], t: 'A',
      rt: 'On course', rows: [['At 11,000 or above', '=110', ''], ['Below 11,000', '', 'As is']] },
    { id: 'mwhout', d: 'dep', v: 'dep', n: 'Any direction', a: [47.40, -118.90, 47.52, -118.42], lab: [6, -14, 'middle'], chip: ['-100'], z: ['18'], t: 'A',
      rt: 'On course', rows: [['Assign', '-100', 'Expect filed altitude 5 minutes after departure']] },
    { id: 'mwheat', d: 'dep', v: 'dep', n: 'To Wenatchee', a: [47.36, -119.72, 47.42, -120.18], lab: [0, -14, 'middle'], chip: [], z: ['18'], t: 'A',
      rt: 'KEAT arrivals', rows: [['Landing EAT', '', 'Center may descend and turn up to 30 degrees']] }
  ],
  release: [
    { d: 'dep', from: 'Moses Lake', to: 'Center', turn: 30, unclear: 'climb', note: 'The LOA says these are released for "descent" and turns up to 30 degrees. It almost certainly means climb. Confirm before you use it.' },
    { d: 'arr', from: 'Center', to: 'Moses Lake', descend: 1, turn: 30 }
  ],
  rules: [['dep', '5 miles between aircraft before Center airspace, unless vertical.'], ['arr', 'R-6714 is not part of the delegation when it is active. Center keeps Moses Lake informed.']]
},
lmt: {
  name: 'Kingsley Approach', id: 'LMT', doc: 284, sub: 'Open Monday to Friday 0800 to 1600 local. Closed: S10 has it',
  map: { geo: 'pnw', c: [42.16, -121.90], rot: 14, nmW: 112, nmH: 88, outlines: ['LMT'], labels: [['LMT', 42.12, -121.92, 'Klamath Falls', '-110']] },
  views: [['arr', 'Arrivals in'], ['dep', 'Departures out']],
  gates: [
    { id: 'lmtin', d: 'arr', v: 'arr', n: 'Any direction', a: [42.62, -121.10, 42.42, -121.46], lab: [10, -8, 'start'], chip: ['=120'], z: ['10'], t: 'L', rt: 'On course', rows: [['Everyone', '=120', 'Anything else is coordinated']] },
    { id: 'lmtout', d: 'dep', v: 'dep', n: 'Any direction', a: [42.42, -121.46, 42.62, -121.10], lab: [10, -8, 'start'], chip: ['-110'], z: ['10'], t: 'L', rt: 'Enroute aircraft on course', rows: [['Filed 11,000 or above', '=110', 'Expect filed in 5 minutes'], ['Below', '', 'As filed']] }
  ],
  release: [
    { d: 'dep', from: 'Kingsley', to: 'Center', climb: 1, turn: 30 },
    { d: 'arr', from: 'Center', to: 'Kingsley', descend: 1, turn: 30 }
  ],
  rules: []
},
rdm: {
  name: 'Redmond Tower', id: 'RDM', doc: 283, sub: 'Tower only. S35 is the radar',
  map: { geo: 'pnw', c: [44.25, -121.16], rot: 15, nmW: 90, nmH: 72, ringAt: [44.254, -121.15, 5], labels: [['RDM', 44.20, -121.22, 'Redmond', '-056']] },
  views: [['dep', 'Departures out'], ['arr', 'Arrivals in']],
  gates: [
    { id: 'rdmout', d: 'dep', v: 'dep', n: 'Redmond SID', a: [44.36, -121.05, 44.62, -120.78], lab: [10, -4, 'start'], chip: ['-140'], z: ['35'], t: 'Tower',
      rt: 'Redmond SID with a Center heading, or runway heading', rows: [['Every IFR departure', '-140', 'Call for release when ready, with destination and runway. Void after 3 minutes']] },
    { id: 'rdmin', d: 'arr', v: 'arr', n: 'IFR arrivals', a: [44.66, -121.52, 44.38, -121.27], lab: [-10, -4, 'end'], chip: [], z: ['35'], t: 'Tower',
      rt: 'Instrument or visual approach', rows: [['Inbound information', '', 'Center sends ID, type and approach by message'], ['Frequency change', '', 'No later than 8 miles'], ['Circling', '', 'Coordinate']] }
  ],
  release: [{ d: 'dep', from: 'Redmond', to: 'Center', call: 1, note: 'Call for release on every IFR departure. Tower may use visual separation within 20 miles, at or below 11,000.' }, { d: 'arr', from: 'Center', to: 'Redmond', none: 1, note: 'Nothing is released to the tower. Center works the arrival to the approach.' }],
  rules: []
},

/* ------------------------------------------------------------------ Other centers */
zoa: {
  name: 'Oakland Center', id: 'ZOA', doc: 217, sub: '132.200. Sectors 14, 36, 41 and 44',
  map: { geo: 'pnw', c: [41.32, -121.70], rot: 0, nmW: 380, nmH: 254, center: 1 },
  views: [['dep', 'South into Oakland'], ['arr', 'North into Seattle']],
  gates: [
    { id: 'labasin', d: 'dep', v: 'dep', n: 'LA basin direct limit', a: [41.7, -121.4, 39.6, -120.9], lab: [12, 20, 'start'], chip: [], z: [], t: 'Oakland',
      rt: 'LAX, BUR, VNY, SMO, SNA, LGB', rows: [['No farther than', '', 'ENI, LIN, FRA, REBRG or JAGWA']] },
    { id: 'reno', d: 'dep', v: 'dep', n: 'Reno area', a: [42.0, -119.9, 40.6, -119.7], lab: [12, 14, 'start'], chip: ['=300'], z: [], t: 'Oakland 44',
      rt: 'RNO, RTS, CXP, MEV, TRK, TVL', rows: [['Above FL300', '=300', 'Enter descending to FL300. Pilot discretion is fine'], ['Coordination', '', 'Point out to Oakland 41, hand off to Oakland 44']] },
    { id: 'coast', d: 'dep', v: 'dep', n: 'ACV, EKA, FOT', a: [42.05, -123.7, 41.3, -124.0], lab: [-10, 14, 'end'], chip: [], z: [], t: 'Oakland 41',
      rt: 'Coastal arrivals', rows: [['Released', '', 'Descent and turns up to 20 degrees']] },
    { id: 'sac', d: 'dep', v: 'dep', n: 'SMF, SAC, MHR', a: [41.9, -122.5, 40.5, -122.3], lab: [-10, 26, 'end'], chip: [], z: [], t: 'Oakland 36',
      rt: 'Sacramento area', rows: [['Released', '', 'Descent within 15 NM of the boundary, if it came from Oakland earlier']] },
    { id: 'zoasea', d: 'arr', v: 'arr', n: 'To SEA', a: [40.0, -121.6, 42.5, -121.7], lab: [12, 30, 'start'], chip: [], z: [], t: 'Center',
      rt: 'Direct limits', rows: [['No farther than', '', 'BLYTZ or KNGDM']] },
    { id: 'zoapdx', d: 'arr', v: 'arr', n: 'To PDX', a: [40.0, -122.9, 42.5, -122.9], lab: [-12, 30, 'end'], chip: [], z: [], t: 'Center',
      rt: 'Direct limits', rows: [['No farther than', '', 'MOXEE']] }
  ],
  release: [{ d: 'both', from: 'Either', to: 'other center', turn: 15, speed: 1, code: 1, note: 'On handoff and contact.' }],
  rules: [['dep', 'Course 020 to 199: odd. Course 200 to 019: even.'], ['dep', '5 miles at the boundary.'], ['dep', 'Oceanic: coordinate callsign, fix and altitude 15 minutes ahead, change frequency by 5 minutes, squawk 2000.'], ['arr', 'MOAs: Oakland tells S13 before Reno goes active. Center tells Oakland about Goose, Hart and Dolphin.']]
},
zlc: {
  name: 'Salt Lake Center', id: 'ZLC', doc: 218, sub: 'Combined on 120.270 (U33)',
  map: { geo: 'pnw', c: [45.35, -117.0], rot: 0, nmW: 440, nmH: 408, center: 1 },
  views: [['dep', 'East into Salt Lake'], ['arr', 'West into Seattle']],
  gates: [
    { id: 'boi', d: 'dep', v: 'dep', n: 'To Boise', a: [45.0, -118.3, 44.2, -117.0], lab: [10, 18, 'start'], chip: [], z: [], t: 'Salt Lake',
      rt: 'HOSTS PARMO, DEVLE KYANN, or SUMOQ or COLLR BEWTE arrivals', rows: [['No RNAV', '', 'Direct or airway BOI'], ['Descent released', '', 'From S18, S47 and S10']] },
    { id: 'slc', d: 'dep', v: 'dep', n: 'To Salt Lake City', a: [42.9, -118.0, 42.1, -116.4], lab: [8, 20, 'start'], chip: [], z: [], t: 'Salt Lake',
      rt: 'BYI or PIH SKEES arrival, or BVL WAATS arrival', rows: [['No RNAV', '', 'BEARR arrival, or BVL transition of the BVL arrival']] },
    { id: 'gpi', d: 'dep', v: 'dep', n: 'To Kalispell', a: [48.05, -117.4, 48.2, -115.7], lab: [-4, -14, 'middle'], chip: ['-230'], z: [], t: 'Salt Lake 19',
      rt: 'GPI arrivals', rows: [['Descend to', '-230', 'Salt Lake 19 has 30 degree turns']] },
    { id: 'zlcsea', d: 'arr', v: 'arr', n: 'To SEA, BFI, RNT', a: [47.6, -115.4, 47.7, -117.2], lab: [0, -14, 'middle'], chip: [], z: [], t: 'Center',
      rt: 'GLASR from Salt Lake 19 and 20. PDT CHINS from SLC, 30 and 41', rows: [['Direct no farther west than', '', 'TEMPL or SKYKO']] },
    { id: 'zlcgeg', d: 'arr', v: 'arr', n: 'To GEG', a: [46.9, -115.4, 47.2, -116.9], lab: [6, 20, 'middle'], chip: ['-280'], z: [], t: 'Center',
      rt: 'GEG arrivals', rows: [['At the transfer point', '-280', '']] },
    { id: 'zlcpdx', d: 'arr', v: 'arr', n: 'To PDX', a: [44.5, -115.8, 45.0, -117.7], lab: [6, 22, 'middle'], chip: [], z: [], t: 'Center',
      rt: 'HHOOD STAR, or IMB, LTJ, V520, BTG', rows: [['Direct', '', 'Not past the STAR transition']] }
  ],
  release: [{ d: 'both', from: 'Either', to: 'other center', turn: 15, code: 1, note: 'Within 30 NM of the boundary. Accepting the handoff approves climb or descent to the altitude shown.' }],
  rules: [['dep', 'Interim altitudes are fine.'], ['dep', 'Never clear direct past a STAR transition.'], ['dep', 'Descent is also released for MYL from S47 and S18, BNO from S05, and BKE at or below FL230 from S47, S10 and S18.'], ['arr', 'Descent is also released for PSC, LWS, RDM and BDN from Salt Lake 41, and LGD at or below FL230 from Salt Lake 30 and 31.']]
},
zvr: {
  name: 'Vancouver Center', id: 'ZVR', doc: 246, sub: '133.700, west split 132.900',
  map: { geo: 'pnw', c: [48.45, -122.95], rot: 0, nmW: 170, nmH: 146, center: 1 },
  views: [['dep', 'North into Vancouver'], ['arr', 'South into Seattle']],
  gates: [
    { id: 'egret', d: 'dep', v: 'dep', n: 'EGRET', a: [48.40, -122.42, 48.80, -122.56], lab: [12, 0, 'start'], chip: ['=120', '=100'], z: ['12'], t: 'Vancouver Arrival',
      rt: 'GRIZZ or PAINE arrival to CYVR and fields within 30 miles', rows: [['Jets', '=120', 'Cross EGRET'], ['Props', '=100', 'Cross EGRET'], ['Cannot fly the STAR', '=120', 'Direct YVR, at the boundary'], ['Hand off to', '', 'CYVR_APP']] },
    { id: 'disco', d: 'dep', v: 'dep', n: 'DISCO', a: [48.26, -123.02, 48.50, -123.28], lab: [-10, -4, 'end'], chip: ['=050'], z: ['12'], t: 'Victoria Terminal',
      rt: 'DISCO arrival to CYYJ', rows: [['Cross DISCO', '=050', ''], ['Cannot fly the STAR', '=050', 'Direct YYJ, at the boundary'], ['Hand off to', '', 'CYYJ_APP']] },
    { id: 'madee', d: 'dep', v: 'dep', n: 'MADEE', a: [48.12, -122.34, 48.40, -122.41], lab: [12, 14, 'start'], chip: ['=090'], z: ['12'], t: 'Victoria Terminal',
      rt: 'MADEE arrival to KBLI', rows: [['30 NM before Victoria Terminal', '=090', 'Hand off to CYYJ_APP'], ['Cannot fly the STAR', '=090', 'Direct HUH within V23']] },
    { id: 'clm', d: 'dep', v: 'dep', n: 'Port Angeles', a: [48.00, -123.42, 48.38, -123.72], lab: [-10, 8, 'end'], chip: ['+170'], z: ['12'], t: 'Vancouver West',
      rt: 'Seattle area northbound departures filed 17,000 or above', rows: [['Hand off near Port Angeles', '+170', 'To Vancouver West']] },
    { id: 'term', d: 'arr', v: 'arr', n: 'From Vancouver Terminal', a: [48.95, -123.05, 48.40, -122.95], lab: [12, -6, 'start'], chip: ['100/160'], z: ['12', '03'], t: 'Center',
      rt: 'MARNR to SEA with RNAV, JAWBN for everyone else, BFI and TCM', rows: [['Assign', '100/160', '10,000 or above, 16,000 at most'], ['Cannot fly the STAR', '', 'Direct JAWBN via YVR, YYJ or TOU']] },
    { id: 'west', d: 'arr', v: 'arr', n: 'From Vancouver West', a: [48.95, -124.15, 48.45, -123.70], lab: [-10, -2, 'end'], chip: ['+170'], z: ['03'], t: 'Center',
      rt: 'Same arrivals', rows: [['Not below', '+170', ''], ['Oceanic over TOU', '', 'Not descended before S03'], ['When metering', '', 'YYJ at or below FL280. 250 knots on request']] }
  ],
  release: [{ d: 'both', from: 'Either', to: 'other center', none: 1, note: 'This LOA does not list a standard release. Coordinate turns and climbs.' }],
  rules: [['dep', 'Direct: no farther than a STAR transition or 100 miles past the boundary, whichever is closer.'], ['dep', 'Bellingham: Victoria Terminal is the approach control and S12 has the tower and ground. If Vancouver is offline, S12 has all of it.'], ['arr', 'Vancouver to the San Francisco Bay area: J589, direct no farther than ELMAA.']]
}
};
ZSE.handoffOrder = ['s46', 'p80', 'geg', 'eug', 'mfr', 'mwh', 'lmt', 'rdm', 'zoa', 'zlc', 'zvr'];
