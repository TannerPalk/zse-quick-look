/* Photos and data sources. Keep the names and licences if you reuse the site. */
window.ZSE = window.ZSE || {};
ZSE.credits = [
  { f: 'home-sea-rainier.jpg', t: 'Seattle-Tacoma airport with Mount Rainier behind it', a: 'Bernstea', l: 'CC BY-SA 4.0', lu: 'https://creativecommons.org/licenses/by-sa/4.0', u: 'https://commons.wikimedia.org/wiki/File:SeaTacMtRainier.jpg' },
  { f: 'sea-aerial.jpg', t: 'SEA runways from above, May 2012', a: 'Jelson25', l: 'CC BY-SA 3.0', lu: 'https://creativecommons.org/licenses/by-sa/3.0', u: 'https://commons.wikimedia.org/wiki/File:Aerial_KSEA_May_2012.JPG' },
  { f: 's46-c17.jpg', t: 'A McChord C-17 in front of Mount Rainier', a: 'US Air Force', l: 'public domain', lu: '', u: 'https://commons.wikimedia.org/wiki/File:446th_Airlift_Wing_-_Boeing_C-17A_Lot_XIV_Globemaster_III_02-1103.jpg' },
  { f: 'pdx-aerial.jpg', t: 'Portland International from the air, August 2022', a: 'Truflip99', l: 'CC BY-SA 4.0', lu: 'https://creativecommons.org/licenses/by-sa/4.0', u: 'https://commons.wikimedia.org/wiki/File:Portland_International_Airport_Aerial_August_2022.jpg' },
  { f: 'p80-hood.jpg', t: 'Mount Hood over the ramp at PDX, February 2018', a: 'Pi.1415926535', l: 'CC BY-SA 4.0', lu: 'https://creativecommons.org/licenses/by-sa/4.0', u: 'https://commons.wikimedia.org/wiki/File:Mount_Hood_over_PDX,_February_2018.JPG' },
  { f: 'center-cascades.jpg', t: 'Mount Rainier and the Cascades above a cloud layer', a: 'Dllu', l: 'CC BY-SA 4.0', lu: 'https://creativecommons.org/licenses/by-sa/4.0', u: 'https://commons.wikimedia.org/wiki/File:Mount_Rainier_and_other_Cascades_mountains_poking_through_clouds.jpg' },
  { f: 'bfi-dawn.jpg', t: 'Boeing Field at dawn, May 2026', a: '4300streetcar', l: 'CC BY 4.0', lu: 'https://creativecommons.org/licenses/by/4.0', u: 'https://commons.wikimedia.org/wiki/File:Boeing_Field_at_dawn_from_flight_May_2026_3.jpg', c: 'Cropped and brightened' },
  { f: 'geg-aerial.jpg', t: 'Spokane International from the air', a: 'Joe Mabel', l: 'CC BY-SA 3.0', lu: 'https://creativecommons.org/licenses/by-sa/3.0', u: 'https://commons.wikimedia.org/wiki/File:Aerial_-_Spokane_International_Airport_01_-_white_balanced_(9794007384).jpg' }
];
ZSE.dataCredits = [
  ['Overhead photos of every field', 'USGS National Map imagery', 'https://www.usgs.gov/programs/national-geospatial-program/national-map', 'Public domain. Taxiway and building names at BFI and PDX come from TJ Palk’s own airport maps', 'assets/fields'],
  ['Center and approach airspace shapes', 'VATGlasses data', 'https://github.com/lennycolton/vatglasses-data', 'CC BY-NC-SA 4.0. Not for commercial use, and share changes under the same licence', 'data/airspace-center.js'],
  ['S46 and P80 position shapes', 'vice, by Matt Pharr', 'https://github.com/mmp/vice', 'GPL-3.0', 'data/airspace-tracon.js'],
  ['Coastline, lakes, rivers, borders', 'Natural Earth and the US Census Bureau', 'https://www.naturalearthdata.com', 'Public domain', 'data/geo.js'],
  ['Runways, and Medford ground and tower frequencies', 'OurAirports', 'https://ourairports.com/data/', 'Public domain', 'data/runways.js'],
  ['Wake tables', 'FAA JO 7110.65BB', 'https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap5_section_5.html', 'US government', 'data/ops.js'],
  ['Live METARs, VATSIM ATIS and who is online', 'VATSIM', 'https://vatsim.dev', 'Read by your browser from the public feeds', 'js/wx.js'],
  ['Real D-ATIS for SEA and PDX', 'atis.info', 'https://atis.info/api', 'Free public feed. Not for real-world flying', 'js/wx.js'],
  ['Forecasts and Center Weather Advisories', 'National Weather Service', 'https://www.weather.gov/documentation/services-web-api', 'Public domain', 'js/wx.js'],
  ['Weather advisory and precipitation wording', 'FAA JO 7110.65BB', 'https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_6.html', 'US government', 'js/weather.js'],
  ['Typeface', 'B612, made for Airbus cockpits', 'https://fonts.google.com/specimen/B612', 'SIL Open Font License', 'assets/fonts']
];
