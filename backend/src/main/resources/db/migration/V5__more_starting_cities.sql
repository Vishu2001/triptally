-- 16 more cities to start from, so "Use my current location" works in more of India.
-- The site uses the newest saved catalog, not catalog.json, so they're added to a copy of that one.
-- Anything already there is skipped. An empty database gets them from catalog.json instead.
with newest as (
    select data, checked_on from catalog_version order by id desc limit 1
),
new_cities(list) as (values ('[
  {"key":"surat","name":"Surat","code":"STV","station":"ST"},
  {"key":"vadodara","name":"Vadodara","code":"BDQ","station":"BRC"},
  {"key":"rajkot","name":"Rajkot","code":"RAJ","station":"RJT"},
  {"key":"nashik","name":"Nashik","code":"ISK","station":"NK"},
  {"key":"coimbatore","name":"Coimbatore","code":"CJB","station":"CBE"},
  {"key":"visakhapatnam","name":"Visakhapatnam","code":"VTZ","station":"VSKP"},
  {"key":"vijayawada","name":"Vijayawada","code":"VGA","station":"BZA"},
  {"key":"ranchi","name":"Ranchi","code":"IXR","station":"RNC"},
  {"key":"raipur","name":"Raipur","code":"RPR","station":"R"},
  {"key":"jodhpur","name":"Jodhpur","code":"JDH","station":"JU"},
  {"key":"prayagraj","name":"Prayagraj","code":"IXD","station":"PRYJ"},
  {"key":"thiruvananthapuram","name":"Thiruvananthapuram","code":"TRV","station":"TVC"},
  {"key":"madurai","name":"Madurai","code":"IXM","station":"MDU"},
  {"key":"jabalpur","name":"Jabalpur","code":"JLR","station":"JBP"},
  {"key":"gwalior","name":"Gwalior","code":"GWL","station":"GWL"},
  {"key":"ludhiana","name":"Ludhiana","code":"LUH","station":"LDH"}
]'::jsonb)),
new_stations(list) as (values ('[
  {"code":"ST","name":"Surat","lat":21.2054,"lng":72.8407},
  {"code":"BRC","name":"Vadodara Junction","lat":22.3106,"lng":73.181},
  {"code":"RJT","name":"Rajkot Junction","lat":22.3126,"lng":70.8025},
  {"code":"NK","name":"Nashik Road","lat":19.9476,"lng":73.8421},
  {"code":"CBE","name":"Coimbatore Junction","lat":10.9967,"lng":76.9667},
  {"code":"VSKP","name":"Visakhapatnam Junction","lat":17.7221,"lng":83.2898},
  {"code":"BZA","name":"Vijayawada Junction","lat":16.5184,"lng":80.6196},
  {"code":"RNC","name":"Ranchi Junction","lat":23.3496,"lng":85.3347},
  {"code":"R","name":"Raipur Junction","lat":21.2568,"lng":81.6297},
  {"code":"JU","name":"Jodhpur Junction","lat":26.284,"lng":73.0226},
  {"code":"PRYJ","name":"Prayagraj Junction","lat":25.4453,"lng":81.8267},
  {"code":"TVC","name":"Thiruvananthapuram Central","lat":8.4874,"lng":76.9525},
  {"code":"MDU","name":"Madurai Junction","lat":9.9195,"lng":78.1106},
  {"code":"JBP","name":"Jabalpur Junction","lat":23.1646,"lng":79.9507},
  {"code":"GWL","name":"Gwalior Junction","lat":26.2163,"lng":78.1822},
  {"code":"LDH","name":"Ludhiana Junction","lat":30.912,"lng":75.848}
]'::jsonb))
insert into catalog_version (data, checked_on, note)
select data || jsonb_build_object(
           'cities', data -> 'cities' || (
               select coalesce(jsonb_agg(c), '[]') from new_cities, jsonb_array_elements(list) c
               where not data -> 'cities' @> jsonb_build_array(jsonb_build_object('key', c -> 'key'))),
           'stations', data -> 'stations' || (
               select coalesce(jsonb_agg(s), '[]') from new_stations, jsonb_array_elements(list) s
               where not data -> 'stations' @> jsonb_build_array(jsonb_build_object('code', s -> 'code')))),
       checked_on,
       '16 more cities to start from'
from newest;
