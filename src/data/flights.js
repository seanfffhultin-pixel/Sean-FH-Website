/**
 * Add one object per flight. Use airport IATA codes for `from` and `to`.
 * Example: { date: "2026-06-14", from: "LHR", to: "JFK", airline: "British Airways", flight: "BA117", aircraft: "A350-1000", registration: "G-XWBA", videoID: "YouTube ID (optional)" }
 * Add missing airport codes to AIRPORTS below with [longitude, latitude].
 */
export const flights = [];
flights.push({ date: "2026-10-30", from: "ZRH", to: "BRU", airline: "Brussels Airlines", flight: "SN2736", aircraft: "A319", registration: "OO-SSL" });
flights.push({ date: "2026-10-30", from: "BKK", to: "ZRH", airline: "SWISS", flight: "LX181", aircraft: "777-300/ER", registration: "HB-JNA" });
flights.push({ date: "2026-10-24", from: "MUC", to: "BKK", airline: "Lufthansa", flight: "LH772", aircraft: "A380-800", registration: "D-AIMM" });
flights.push({ date: "2026-10-24", from: "BRU", to: "MUC", airline: "Brussels Airlines", flight: "SN2651", aircraft: "A320", registration: "OO-SNQ" });
flights.push({ date: "2026-08-31", from: "DOH", to: "LHR", airline: "Qatar Airways", flight: "QR119", aircraft: "777-300/ER", registration: "A7-BAH" });
flights.push({ date: "2026-08-30", from: "SIN", to: "DOH", airline: "Qatar Airways", flight: "QR947", aircraft: "A350-1000", registration: "A7-ANN" });
flights.push({ date: "2026-08-30", from: "BKK", to: "SIN", airline: "AirAsia", flight: "FD357", aircraft: "A321neo", registration: "HS-EAC" });
flights.push({ date: "2026-08-21", from: "AUH", to: "BKK", airline: "Etihad", flight: "EY406", aircraft: "A350-1000", registration: "A6-XWL" });
flights.push({ date: "2026-08-20", from: "LHR", to: "AUH", airline: "Etihad", flight: "EY68", aircraft: "A380-800", registration: "A6-APD" });
flights.push({ date: "2026-04-12", from: "RUH", to: "CDG", airline: "Saudia", flight: "SV143", aircraft: "777-300/ER", registration: "HZ-AK26" });
flights.push({ date: "2026-04-11", from: "BKK", to: "RUH", airline: "Saudia", flight: "SV847", aircraft: "787-10", registration: "HZ-AR27" });
flights.push({ date: "2026-04-01", from: "BKK", to: "HKT", airline: "AirAsia", flight: "FD4122", aircraft: "A320", registration: "HS-ABW" });
flights.push({ date: "2026-03-29", from: "RUH", to: "BKK", airline: "Saudia", flight: "SV846", aircraft: "787-9", registration: "HZ-ARD" });
flights.push({ date: "2026-03-28", from: "CDG", to: "RUH", airline: "Saudia", flight: "SV144", aircraft: "777-300/ER", registration: "HZ-AK24" });
flights.push({ date: "2026-02-13", from: "STN", to: "CGN", airline: "Ryanair", flight: "FR2814", aircraft: "737 MAX 8", registration: "9H-VUX" });
flights.push({ date: "2026-01-06", from: "RTM", to: "LCY", airline: "British Airways", flight: "BA4453", aircraft: "E190", registration: "G-LCYP" });
flights.push({ date: "2026-01-05", from: "AUH", to: "AMS", airline: "Etihad", flight: "EY41", aircraft: "A350-1000", registration: "A6-XWC" });
flights.push({ date: "2026-01-05", from: "KUL", to: "AUH", airline: "Etihad", flight: "EY489", aircraft: "787-10", registration: "A6-BMFQ" });
flights.push({ date: "2026-01-04", from: "DMK", to: "KUL", airline: "AirAsia", flight: "AK885", aircraft: "A320neo", registration: "9M-RAB" });
flights.push({ date: "2025-12-27", from: "HKG", to: "BKK", airline: "Cathay Pacific", flight: "CX789", aircraft: "A330-300", registration: "B-LAL" });
flights.push({ date: "2025-12-25", from: "AUH", to: "HKG", airline: "Etihad", flight: "EY870", aircraft: "787-9", registration: "A6-BLZ" });
flights.push({ date: "2025-12-25", from: "BRU", to: "AUH", airline: "Etihad", flight: "EY58", aircraft: "777-300/ER", registration: "A6-ETI" });
flights.push({ date: "2025-12-20", from: "SEN", to: "AMS", airline: "EasyJet", flight: "U25707", aircraft: "A320neo", registration: "G-UZLA" });
flights.push({ date: "2025-11-02", from: "BOM", to: "LHR", airline: "IndiGo", flight: "6E1", aircraft: "787-9", registration: "LN-FNB" });
flights.push({ date: "2025-11-02", from: "BKK", to: "BOM", airline: "IndiGo", flight: "6E1052", aircraft: "A321neo", registration: "VT-NHB" });
flights.push({ date: "2025-10-28", from: "HKT", to: "BKK", airline: "Bangkok Airways", flight: "PG272", aircraft: "A320", registration: "HS-PPE" });
flights.push({ date: "2025-10-26", from: "BOM", to: "HKT", airline: "IndiGo", flight: "6E1071", aircraft: "A320neo", registration: "VT-IXO" });
flights.push({ date: "2025-10-25", from: "AMS", to: "BOM", airline: "IndiGo", flight: "6E22", aircraft: "787-9", registration: "LN-FNB" });
flights.push({ date: "2025-08-31", from: "OSL", to: "LHR", airline: "British Airways", flight: "BA763", aircraft: "A319", registration: "G-DBCH" });
flights.push({ date: "2025-08-31", from: "BKK", to: "OSL", airline: "Thai Airways", flight: "TG954", aircraft: "A350-900", registration: "HS-THM" });
flights.push({ date: "2025-08-15", from: "BKK", to: "CEI", airline: "Thai Airways", flight: "TG136", aircraft: "A320", registration: "HS-TXO" });
flights.push({ date: "2025-08-09", from: "OSL", to: "BKK", airline: "Thai Airways", flight: "TG955", aircraft: "A350-900", registration: "HS-THG" });
flights.push({ date: "2025-08-08", from: "LHR", to: "OSL", airline: "British Airways", flight: "BA766", aircraft: "A319", registration: "G-DBCJ" });
flights.push({ date: "2025-04-19", from: "ADD", to: "CDG", airline: "Ethiopian Airlines", flight: "ET734", aircraft: "A350-900", registration: "ET-AYB" });
flights.push({ date: "2025-04-18", from: "JNB", to: "ADD", airline: "Ethiopian Airlines", flight: "ET808", aircraft: "A350-900", registration: "ET-AWP" });
flights.push({ date: "2025-04-16", from: "DUR", to: "HLA", airline: "FlySafair", flight: "FA477", aircraft: "737-800", registration: "ZS-ZWY" });
flights.push({ date: "2025-04-11", from: "HLA", to: "DUR", airline: "FlySafair", flight: "FA478", aircraft: "737-800", registration: "ZS-FGK" });
flights.push({ date: "2025-04-06", from: "KGL", to: "JNB", airline: "Rwandair", flight: "WB108", aircraft: "737-800", registration: "9XRWG" });
flights.push({ date: "2025-04-05", from: "CDG", to: "KGL", airline: "Rwandair", flight: "WB700", aircraft: "A330-300", registration: "9XRWP" });
flights.push({ date: "2025-01-05", from: "IST", to: "LHR", airline: "Turkish Airlines", flight: "TK1983", aircraft: "A321neo", registration: "TC-LPK" });
flights.push({ date: "2025-01-05", from: "SIN", to: "IST", airline: "Turkish Airlines", flight: "TK209", aircraft: "A350-900", registration: "TC-LGD" });
flights.push({ date: "2025-01-03", from: "DMK", to: "SIN", airline: "AirAsia", flight: "FD357", aircraft: "A320", registration: "HS-BBU" });
flights.push({ date: "2024-12-23", from: "JED", to: "BKK", airline: "Saudia", flight: "SV844", aircraft: "787-10", registration: "HZ-AR27" });
flights.push({ date: "2024-12-22", from: "CDG", to: "JED", airline: "Saudia", flight: "SV126", aircraft: "787-10", registration: "HZ-AR25" });
flights.push({ date: "2024-12-21", from: "LHR", to: "CDG", airline: "British Airways", flight: "BA326", aircraft: "A321neo", registration: "G-TNEB" });
flights.push({ date: "2024-08-04", from: "ARN", to: "LHR", airline: "SAS", flight: "SK533", aircraft: "A320neo", registration: "EI-SCE", videoID: "HLEEFlKUwPM", });
flights.push({ date: "2024-07-19", from: "LHR", to: "OSL", airline: "British Airways", flight: "BA770", aircraft: "A319", registration: "G-DBCC", videoID: "vH9M518xGqU", });
flights.push({ date: "2024-06-02", from: "SZX", to: "LHR", airline: "Shenzhen Airlines", flight: "ZH9067", aircraft: "A330-300", registration: "B-1036" });
flights.push({ date: "2024-06-02", from: "BKK", to: "SZX", airline: "Shenzhen Airlines", flight: "ZH9006", aircraft: "A320", registration: "B-9908" });
flights.push({ date: "2024-05-25", from: "SZX", to: "BKK", airline: "Shenzhen Airlines", flight: "ZH9005", aircraft: "A320", registration: "B-6937", videoID: "WQeq393KUYo", });
flights.push({ date: "2024-05-24", from: "LHR", to: "SZX", airline: "Shenzhen Airlines", flight: "ZH9068", aircraft: "A330-300", registration: "B-1017", videoID: "WQeq393KUYo", });
flights.push({ date: "2024-04-14", from: "DTM", to: "STN", airline: "Ryanair", flight: "FR1789", aircraft: "737-800", registration: "EI-DCX", videoID: "vi7GYPa-lm4" });
flights.push({ date: "2024-04-12", from: "STN", to: "CGN", airline: "Ryanair", flight: "FR2814", aircraft: "737-800", registration: "EI-DLW" });
flights.push({ date: "2024-01-06", from: "PEK", to: "FRA", airline: "Air China", flight: "-", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2024-01-05", from: "BKK", to: "PEK", airline: "Air China", flight: "-", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2024-01-03", from: "SGN", to: "BKK", airline: "Pacific Airlines", flight: "BL/VN6801", aircraft: "A320", registration: "VN-A570" });
flights.push({ date: "2023-12-26", from: "BKK", to: "SGN", airline: "Vietnam Airlines", flight: "-", aircraft: "A321", registration: "VN-A612", videoID: "w_9nilyycew" });
flights.push({ date: "2023-12-22", from: "PEK", to: "BKK", airline: "Air China", flight: "CA979", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2023-12-21", from: "FRA", to: "PEK", airline: "Air China", flight: "CA932", aircraft: "747-8", registration: "B-2480", videoID: "1JyIdIvd9NE" });
flights.push({ date: "2023-10-20", from: "STN", to: "CGN", airline: "Ryanair", flight: "-", aircraft: "737-800", registration: "SP-RSR" });
flights.push({ date: "2023-06-01", from: "CGN", to: "STN", airline: "Ryanair", flight: "-", aircraft: "737-800", registration: "EI-EKW" });
flights.push({ date: "2023-05-26", from: "STN", to: "CGN", airline: "Ryanair", flight: "-", aircraft: "737-800", registration: "EI-EBA", videoID: "RhkQZDrB9ow" });
flights.push({ date: "2023-04-17", from: "CDG", to: "LHR", airline: "British Airways", flight: "-", aircraft: "A320", registration: "-" });
flights.push({ date: "2023-04-17", from: "BKK", to: "CDG", airline: "Thai Airways", flight: "-", aircraft: "777-300ER", registration: "HS-TKP", videoID: "WwvZjZQSXSc" });
flights.push({ date: "2023-04-03", from: "JED", to: "BKK", airline: "Saudia", flight: "SV844", aircraft: "787-10", registration: "HZ-AR26", videoID: "pmgRWupfQnQ" });
flights.push({ date: "2023-04-02", from: "GVA", to: "JED", airline: "Saudia", flight: "SV236", aircraft: "A320", registration: "-", videoID: "7FGtPm4heXE" });
flights.push({ date: "2023-04-01", from: "LHR", to: "BSL", airline: "British Airways", flight: "-", aircraft: "A320", registration: "-" });
flights.push({ date: "2022-11-20", from: "DTM", to: "STN", airline: "Ryanair", flight: "FR2641", aircraft: "737-800", registration: "-" });
flights.push({ date: "2022-11-18", from: "STN", to: "DTM", airline: "Ryanair", flight: "FR2640", aircraft: "737-800", registration: "EI-DYE", videoID: "qUUtFsDPJhI" });
flights.push({ date: "2022-08-28", from: "LAX", to: "LHR", airline: "United Airlines", flight: "-", aircraft: "787-9", registration: "-", videoID: "yb12b2faguQ" });
flights.push({ date: "2022-08-28", from: "SYD", to: "LAX", airline: "United Airlines", flight: "UA842", aircraft: "787-9", registration: "-", videoID: "yb12b2faguQ" });
flights.push({ date: "2022-08-26", from: "DRW", to: "SYD", airline: "Qantas", flight: "QF843", aircraft: "737-800", registration: "-" });
flights.push({ date: "2022-08-18", from: "SIN", to: "DRW", airline: "Singapore Airlines", flight: "-", aircraft: "737 MAX 8", registration: "9V-MBD", videoID: "uVS4w9s9FKk" });
flights.push({ date: "2022-08-17", from: "BKK", to: "SIN", airline: "Scoot", flight: "-", aircraft: "787-8", registration: "9V-OFB", videoID: "hOreOyfbssw" });
flights.push({ date: "2022-08-13", from: "CPH", to: "BKK", airline: "Thai Airways", flight: "-", aircraft: "777-300/ER", registration: "HS-TKM", videoID: "XZEjjQdpRgQ" });
flights.push({ date: "2022-08-12", from: "LHR", to: "CPH", airline: "British Airways", flight: "-", aircraft: "A320", registration: "-", videoID: "oYGTt106rQQ" });
flights.push({ date: "2022-04-17", from: "BKK", to: "CDG", airline: "Thai Airways", flight: "-", aircraft: "787-8", registration: "-" });
flights.push({ date: "2022-04-01", from: "CDG", to: "BKK", airline: "Thai Airways", flight: "-", aircraft: "787-8", registration: "-" });
flights.push({ date: "2022-01-08", from: "LIS", to: "LHR", airline: "TAP Air Portugal", flight: "TP1354", aircraft: "A320neo", registration: "-" });
flights.push({ date: "2022-01-07", from: "EWR", to: "LIS", airline: "TAP Air Portugal", flight: "TP202", aircraft: "A330-900neo", registration: "CS-TUE" });
flights.push({ date: "2022-01-07", from: "MIA", to: "EWR", airline: "American Airlines", flight: "AA655", aircraft: "-", registration: "-" });
flights.push({ date: "2021-12-29", from: "DCA", to: "JAX", airline: "American Airlines", flight: "AA1818", aircraft: "-", registration: "-" });
flights.push({ date: "2021-12-25", from: "LIS", to: "JFK", airline: "TAP Air Portugal", flight: "TP209", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2021-12-25", from: "LHR", to: "LIS", airline: "TAP Air Portugal", flight: "TP1351", aircraft: "A320neo", registration: "-" });
flights.push({ date: "2021-04-04", from: "FRA", to: "LHR", airline: "Lufthansa", flight: "LH908", aircraft: "-", registration: "-" });
flights.push({ date: "2021-04-03", from: "BKK", to: "FRA", airline: "Lufthansa", flight: "LH773", aircraft: "A350-900", registration: "-" });
flights.push({ date: "2021-03-30", from: "HKT", to: "BKK", airline: "Thai Airways", flight: "TG204", aircraft: "-", registration: "-" });
flights.push({ date: "2021-02-27", from: "ZRH", to: "BKK", airline: "SWISS", flight: "LX180", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2021-02-27", from: "LHR", to: "ZRH", airline: "SWISS", flight: "LX319", aircraft: "A220-300", registration: "-" });
flights.push({ date: "2020-01-13", from: "GVA", to: "LCY", airline: "British Airways", flight: "BA2282", aircraft: "E190", registration: "-" });
flights.push({ date: "2020-01-13", from: "PEK", to: "GVA", airline: "Air China", flight: "CA861", aircraft: "-", registration: "-" });
flights.push({ date: "2020-01-12", from: "BKK", to: "PEK", airline: "Air China", flight: "CA980", aircraft: "-", registration: "-" });
flights.push({ date: "2020-01-09", from: "HKT", to: "BKK", airline: "Thai Airways", flight: "TG216", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2020-01-02", from: "BKK", to: "HKT", airline: "Bangkok Airways", flight: "PG289", aircraft: "A320", registration: "-" });
flights.push({ date: "2019-12-27", from: "PEK", to: "BKK", airline: "Air China", flight: "CA959", aircraft: "-", registration: "-" });
flights.push({ date: "2019-12-26", from: "GVA", to: "PEK", airline: "Air China", flight: "CA862", aircraft: "-", registration: "-" });
flights.push({ date: "2019-12-22", from: "LHR", to: "DUS", airline: "British Airways", flight: "BA936", aircraft: "-", registration: "-" });
flights.push({ date: "2019-11-17", from: "DTM", to: "LTN", airline: "EasyJet", flight: "EZY2178", aircraft: "A320", registration: "G-EZO1" });
flights.push({ date: "2019-11-15", from: "LTN", to: "DTM", airline: "EasyJet", flight: "EZY2177", aircraft: "A320", registration: "-" });
flights.push({ date: "2019-10-30", from: "DUB", to: "SEN", airline: "Ryanair", flight: "FR2721", aircraft: "737-800", registration: "-" });
flights.push({ date: "2019-06-03", from: "JFK", to: "LHR", airline: "British Airways", flight: "BA176", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2019-06-03", from: "RSW", to: "PHL", airline: "American Airlines", flight: "AA1606", aircraft: "-", registration: "-" });
flights.push({ date: "2019-05-25", from: "PHL", to: "MCO", airline: "American Airlines", flight: "-", aircraft: "A321", registration: "N572UW" });
flights.push({ date: "2019-05-24", from: "LHR", to: "JFK", airline: "American Airlines", flight: "AA141", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2019-04-11", from: "STN", to: "CGN", airline: "Ryanair", flight: "FR2816", aircraft: "737-800", registration: "-" });
flights.push({ date: "2019-02-24", from: "CTU", to: "LGW", airline: "Air China", flight: "CA423", aircraft: "A330-200", registration: "-" });
flights.push({ date: "2019-02-23", from: "BKK", to: "CTU", airline: "Air China", flight: "CA472", aircraft: "A330-200", registration: "-" });
flights.push({ date: "2019-02-21", from: "HKT", to: "BKK", airline: "Thai Airways", flight: "TG927", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2019-02-10", from: "PEK", to: "BKK", airline: "Air China", flight: "CA757", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2019-02-08", from: "LHR", to: "PEK", airline: "Air China", flight: "CA938", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2019-01-01", from: "DUS", to: "LHR", airline: "British Airways", flight: "BA939", aircraft: "A320", registration: "-" });
flights.push({ date: "2018-12-26", from: "LHR", to: "DUS", airline: "British Airways", flight: "BA936", aircraft: "A320", registration: "-" });
flights.push({ date: "2018-11-05", from: "SEN", to: "CGN", airline: "FlyBe", flight: "BE6170", aircraft: "-", registration: "-" });
flights.push({ date: "2018-10-28", from: "DUB", to: "SEN", airline: "FlyBe", flight: "BE6256", aircraft: "-", registration: "-" });
flights.push({ date: "2018-10-27", from: "PVD", to: "DUB", airline: "Norwegian", flight: "D81822", aircraft: "-", registration: "-" });
flights.push({ date: "2018-10-20", from: "BFS", to: "PVD", airline: "Norwegian", flight: "D81801", aircraft: "-", registration: "-" });
flights.push({ date: "2018-10-20", from: "LPL", to: "BFS", airline: "EasyJet", flight: "EZY601", aircraft: "A320", registration: "G-EZUR" });
flights.push({ date: "2018-08-14", from: "CGN", to: "SEN", airline: "FlyBe", flight: "-", aircraft: "-", registration: "-" });
flights.push({ date: "2018-08-10", from: "SEN", to: "CGN", airline: "FlyBe", flight: "-", aircraft: "-", registration: "-" });
flights.push({ date: "2018-07-29", from: "MXP", to: "SEN", airline: "FlyBe", flight: "BE6131", aircraft: "-", registration: "-" });
flights.push({ date: "2018-07-26", from: "SEN", to: "MXP", airline: "FlyBe", flight: "BE6130", aircraft: "-", registration: "-" });
flights.push({ date: "2018-06-09", from: "PEK", to: "LHR", airline: "Air China", flight: "CA855", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2018-06-07", from: "BKK", to: "PEK", airline: "Air China", flight: "CA960", aircraft: "737 MAX 8", registration: "-" });
flights.push({ date: "2018-05-26", from: "PEK", to: "BKK", airline: "Air China", flight: "CA979", aircraft: "737 MAX 8", registration: "-" });
flights.push({ date: "2018-05-25", from: "LHR", to: "PEK", airline: "Air China", flight: "CA856", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2018-04-12", from: "SEN", to: "GLA", airline: "FlyBe", flight: "BE6166", aircraft: "E190/LR", registration: "G-FBEH" });
flights.push({ date: "2017-10-29", from: "EDI", to: "LCY", airline: "FlyBe", flight: "BE1337", aircraft: "-", registration: "-" });
flights.push({ date: "2017-10-28", from: "BDL", to: "EDI", airline: "Norwegian", flight: "D81609", aircraft: "-", registration: "-" });
flights.push({ date: "2017-10-21", from: "EDI", to: "BDL", airline: "Norwegian", flight: "D81608", aircraft: "-", registration: "-" });
flights.push({ date: "2017-09-02", from: "JFK", to: "LHR", airline: "American Airlines", flight: "-", aircraft: "777-300/ER", registration: "N729AN" });
flights.push({ date: "2017-08-30", from: "MSY", to: "PHL", airline: "American Airlines", flight: "AA1939", aircraft: "-", registration: "-" });
flights.push({ date: "2017-08-21", from: "PHL", to: "MSY", airline: "American Airlines", flight: "AA1891", aircraft: "-", registration: "-" });
flights.push({ date: "2017-08-20", from: "JER", to: "LGW", airline: "British Airways", flight: "BA2773", aircraft: "A320", registration: "-" });
flights.push({ date: "2017-08-20", from: "LGW", to: "JER", airline: "British Airways", flight: "BA2768", aircraft: "A319", registration: "G-DBCK" });
flights.push({ date: "2017-08-02", from: "MUC", to: "LHR", airline: "British Airways", flight: "BA957", aircraft: "A320", registration: "-" });
flights.push({ date: "2017-07-31", from: "LHR", to: "STR", airline: "British Airways", flight: "BA920", aircraft: "A320", registration: "-" });
flights.push({ date: "2017-07-29", from: "CGN", to: "SEN", airline: "FlyBe", flight: "-", aircraft: "BAE AVRO RJ85", registration: "-" });
flights.push({ date: "2017-07-21", from: "LCY", to: "RTM", airline: "British Airways", flight: "BA4459", aircraft: "E190", registration: "-" });
flights.push({ date: "2017-04-15", from: "BKK", to: "MXP", airline: "Thai Airways", flight: "TG940", aircraft: "747-400", registration: "-" });
flights.push({ date: "2017-04-01", from: "MXP", to: "BKK", airline: "Thai Airways", flight: "TG941", aircraft: "747-400", registration: "-" });
flights.push({ date: "2016-11-13", from: "FRA", to: "LCY", airline: "British Airways", flight: "BA8735", aircraft: "E190", registration: "-" });
flights.push({ date: "2016-11-11", from: "LCY", to: "FRA", airline: "British Airways", flight: "BA8738", aircraft: "E190", registration: "-" });
flights.push({ date: "2016-08-12", from: "BOS", to: "FRA", airline: "Lufthansa", flight: "LH421", aircraft: "747-400", registration: "D-ABVU" });
flights.push({ date: "2016-07-29", from: "FRA", to: "BOS", airline: "Lufthansa", flight: "LH420", aircraft: "-", registration: "-" });
flights.push({ date: "2016-07-28", from: "LHR", to: "FRA", airline: "British Airways", flight: "BA916", aircraft: "A320", registration: "-" });
flights.push({ date: "2016-06-27", from: "AMM", to: "LHR", airline: "Royal Jordanian", flight: "RJ111", aircraft: "-", registration: "-" });
flights.push({ date: "2016-06-27", from: "BKK", to: "AMM", airline: "Royal Jordanian", flight: "RJ183", aircraft: "-", registration: "-" });
flights.push({ date: "2016-06-19", from: "AMM", to: "BKK", airline: "Royal Jordanian", flight: "RJ182", aircraft: "A330", registration: "-" });
flights.push({ date: "2016-06-18", from: "LHR", to: "AMM", airline: "Royal Jordanian", flight: "RJ112", aircraft: "-", registration: "-" });
flights.push({ date: "2016-04-10", from: "CDG", to: "SEN", airline: "EasyJet", flight: "EZY7420", aircraft: "A320", registration: "-" });
flights.push({ date: "2016-04-09", from: "BKK", to: "CDG", airline: "Thai Airways", flight: "-", aircraft: "A380-800", registration: "-" });
flights.push({ date: "2016-03-28", from: "PEK", to: "BKK", airline: "Air China", flight: "CA979", aircraft: "-", registration: "-" });
flights.push({ date: "2016-03-27", from: "LHR", to: "PEK", airline: "Air China", flight: "CA856", aircraft: "A330-200", registration: "B-6073" });
flights.push({ date: "2016-03-27", from: "DUS", to: "LHR", airline: "British Airways", flight: "BA943", aircraft: "A320", registration: "-" });
flights.push({ date: "2016-03-24", from: "LCY", to: "FRA", airline: "British Airways", flight: "BA8738", aircraft: "E190", registration: "-" });
flights.push({ date: "2015-09-15", from: "FCO", to: "LHR", airline: "British Airways", flight: "BA547", aircraft: "A320", registration: "-" });
flights.push({ date: "2015-09-15", from: "AMM", to: "FCO", airline: "Royal Jordanian", flight: "RJ101", aircraft: "A319", registration: "-" });
flights.push({ date: "2015-09-15", from: "BKK", to: "AMM", airline: "Royal Jordanian", flight: "RJ181", aircraft: "A330", registration: "-" });
flights.push({ date: "2015-08-30", from: "AMM", to: "BKK", airline: "Royal Jordanian", flight: "RJ182", aircraft: "A330", registration: "-" });
flights.push({ date: "2015-08-29", from: "FCO", to: "AMM", airline: "Royal Jordanian", flight: "RJ102", aircraft: "A320", registration: "-" });
flights.push({ date: "2015-08-28", from: "LHR", to: "FCO", airline: "British Airways", flight: "BA554", aircraft: "A320", registration: "-" });
flights.push({ date: "2015-04-18", from: "CPH", to: "LHR", airline: "British Airways", flight: "BA821", aircraft: "A319", registration: "-" });
flights.push({ date: "2015-04-18", from: "LHR", to: "CPH", airline: "British Airways", flight: "BA818", aircraft: "A319", registration: "-" });
flights.push({ date: "2015-04-17", from: "CLT", to: "LHR", airline: "US Airways", flight: "-", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2015-04-17", from: "RSW", to: "CLT", airline: "US Airways", flight: "-", aircraft: "A320", registration: "-" });
flights.push({ date: "2015-04-08", from: "EWR", to: "MIA", airline: "American Airlines", flight: "AA1614", aircraft: "-", registration: "-" });
flights.push({ date: "2015-04-07", from: "LHR", to: "EWR", airline: "British Airways", flight: "-", aircraft: "777-300/ER", registration: "-" });
flights.push({ date: "2015-04-06", from: "LUX", to: "LHR", airline: "British Airways", flight: "BA419", aircraft: "A319", registration: "-" });
flights.push({ date: "2015-04-02", from: "LHR", to: "LUX", airline: "British Airways", flight: "BA418", aircraft: "-", registration: "-" });
flights.push({ date: "2015-02-13", from: "DUS", to: "LCY", airline: "British Airways", flight: "BA3274", aircraft: "E190", registration: "-" });
flights.push({ date: "2014-11-02", from: "CMB", to: "LHR", airline: "Sri Lankan", flight: "UL505", aircraft: "A340-300", registration: "-" });
flights.push({ date: "2014-11-01", from: "BKK", to: "CMB", airline: "Sri Lankan", flight: "UL423", aircraft: "A330-200", registration: "-" });
flights.push({ date: "2014-10-17", from: "CMB", to: "BKK", airline: "Sri Lankan", flight: "UL882", aircraft: "A330-200", registration: "-" });
flights.push({ date: "2014-10-16", from: "FCO", to: "CMB", airline: "Sri Lankan", flight: "UL582", aircraft: "A330-200", registration: "-" });
flights.push({ date: "2014-10-15", from: "LHR", to: "FCO", airline: "British Airways", flight: "BA558", aircraft: "A321", registration: "-" });
flights.push({ date: "2014-06-22", from: "DUS", to: "LHR", airline: "British Airways", flight: "BA941", aircraft: "A320", registration: "-" });
flights.push({ date: "2014-06-20", from: "LHR", to: "DUS", airline: "British Airways", flight: "BA942", aircraft: "A320", registration: "-" });
flights.push({ date: "2014-04-11", from: "CLT", to: "FRA", airline: "US Airways", flight: "US704", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2014-04-11", from: "MIA", to: "CLT", airline: "US Airways", flight: "US748", aircraft: "A320", registration: "-" });
flights.push({ date: "2014-03-31", from: "CLT", to: "MIA", airline: "US Airways", flight: "US2059", aircraft: "A320", registration: "-" });
flights.push({ date: "2014-03-31", from: "FRA", to: "CLT", airline: "US Airways", flight: "US707", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2014-01-26", from: "DUS", to: "LCY", airline: "British Airways", flight: "BA3276", aircraft: "Saab 2000", registration: "G-CDEB" });
flights.push({ date: "2014-01-24", from: "LCY", to: "DUS", airline: "British Airways", flight: "BA3275", aircraft: "Saab 2000", registration: "G-CDEB" });
flights.push({ date: "2013-12-22", from: "AUH", to: "DUS", airline: "Air Berlin", flight: "AB7461", aircraft: "-", registration: "-" });
flights.push({ date: "2013-12-22", from: "BKK", to: "AUH", airline: "Etihad", flight: "EY407", aircraft: "-", registration: "-" });
flights.push({ date: "2013-12-07", from: "AUH", to: "BKK", airline: "Etihad", flight: "EY408", aircraft: "-", registration: "-" });
flights.push({ date: "2013-12-06", from: "BRU", to: "AUH", airline: "Etihad", flight: "EY56", aircraft: "-", registration: "-" });
flights.push({ date: "2013-09-29", from: "DUS", to: "LCY", airline: "British Airways", flight: "BA3276", aircraft: "Saab 2000", registration: "G-CDEB" });
flights.push({ date: "2013-09-27", from: "LCY", to: "DUS", airline: "British Airways", flight: "BA3277", aircraft: "Saab 2000", registration: "-" });
flights.push({ date: "2013-09-21", from: "NCE", to: "LHR", airline: "British Airways", flight: "BA349", aircraft: "A320", registration: "-" });
flights.push({ date: "2013-09-14", from: "LHR", to: "NCE", airline: "British Airways", flight: "BA356", aircraft: "A320", registration: "-" });
flights.push({ date: "2013-04-18", from: "LHR", to: "BRU", airline: "British Airways", flight: "BA400", aircraft: "A320", registration: "-" });
flights.push({ date: "2012-08-04", from: "DUS", to: "LHR", airline: "British Airways", flight: "BA941", aircraft: "A320", registration: "-" });
flights.push({ date: "2012-07-27", from: "LHR", to: "DUS", airline: "British Airways", flight: "BA944", aircraft: "A320", registration: "-" });
flights.push({ date: "2012-06-17", from: "BKK", to: "LHR", airline: "Thai Airways", flight: "TG916", aircraft: "A340-600", registration: "-" });
flights.push({ date: "2012-06-10", from: "DPS", to: "BKK", airline: "Thai Airways", flight: "TG432", aircraft: "-", registration: "-" });
flights.push({ date: "2012-06-03", from: "BKK", to: "DPS", airline: "Thai Airways", flight: "TG431", aircraft: "-", registration: "-" });
flights.push({ date: "2012-06-01", from: "IST", to: "BKK", airline: "Turkish Airlines", flight: "TK64", aircraft: "-", registration: "-" });
flights.push({ date: "2012-06-01", from: "AMS", to: "IST", airline: "Turkish Airlines", flight: "TK1952", aircraft: "-", registration: "-" });
flights.push({ date: "2012-01-27", from: "LGW", to: "CGN", airline: "EasyJet", flight: "EZY5375", aircraft: "A320", registration: "-" });
flights.push({ date: "2012-01-10", from: "HKT", to: "BKK", airline: "Nok Air", flight: "DD7557", aircraft: "-", registration: "-" });
flights.push({ date: "2012-01-03", from: "BKK", to: "HKT", airline: "Nok Air", flight: "DD7556", aircraft: "-", registration: "-" });
flights.push({ date: "2011-06-24", from: "CAI", to: "BKK", airline: "Egyptair", flight: "MS960", aircraft: "A330-300", registration: "-" });
flights.push({ date: "2011-06-24", from: "LHR", to: "CAI", airline: "Egyptair", flight: "MS778", aircraft: "777-300ER", registration: "-" });





































































































































































// Coordinates are [longitude, latitude]. Add airports here as your log grows.
export const AIRPORTS = {
  LHR: { name: "London Heathrow", city: "London", coordinates: [-0.4543, 51.47] },
  LGW: { name: "London Gatwick", city: "London", coordinates: [-0.1903, 51.1537] },
  STN: { name: "London Stansted", city: "London", coordinates: [0.235, 51.885] },
  SEN: { name: "London Southend", city: "London", coordinates: [0.7167, 51.5792] },
  LCY: { name: "London City", city: "London", coordinates: [0.049, 51.5053] },
  LTN: { name: "London Luton", city: "London", coordinates: [-0.3683, 51.8747] },
  MAN: { name: "Manchester", city: "Manchester", coordinates: [-2.2749, 53.3537] },
  CDG: { name: "Charles de Gaulle", city: "Paris", coordinates: [2.55, 49.0097] },
  ZRH: { name: "Zurich", city: "Zurich", coordinates: [8.5492, 47.4581] },
  FRA: { name: "Frankfurt", city: "Frankfurt", coordinates: [8.5622, 50.0379] },
  AMS: { name: "Amsterdam Schiphol", city: "Amsterdam", coordinates: [4.7639, 52.3086] },
  DXB: { name: "Dubai International", city: "Dubai", coordinates: [55.3644, 25.2532] },
  AUH: { name: "Zayed International", city: "Abu Dhabi", coordinates: [54.6511, 24.433] },
  DOH: { name: "Hamad International", city: "Doha", coordinates: [51.6138, 25.2731] },
  RUH: { name: "King Khalid International", city: "Riyadh", coordinates: [46.6988, 24.9576] },
  JED: { name: "King Abdulaziz International", city: "Jeddah", coordinates: [39.1565, 21.6796] },
  SIN: { name: "Singapore Changi", city: "Singapore", coordinates: [103.9915, 1.3644] },
  BKK: { name: "Suvarnabhumi", city: "Bangkok", coordinates: [100.7501, 13.69] },
  DMK: { name: "Don Mueang", city: "Bangkok", coordinates: [100.6067, 13.9126] },
  HKG: { name: "Hong Kong International", city: "Hong Kong", coordinates: [113.9146, 22.308] },
  JFK: { name: "John F. Kennedy International", city: "New York", coordinates: [-73.7781, 40.6413] },
  LAX: { name: "Los Angeles International", city: "Los Angeles", coordinates: [-118.4085, 33.9416] },
  CPT: { name: "Cape Town International", city: "Cape Town", coordinates: [18.6017, -33.9706] },
  JNB: { name: "O. R. Tambo International", city: "Johannesburg", coordinates: [28.246, -26.1337] },
  BRU: { name: "Brussels", city: "Brussels", coordinates: [4.3517, 50.8367] },
  MUC: { name: "Munich", city: "Munich", coordinates: [11.7861, 48.3538] },
  HKT: { name: "Phuket International", city: "Phuket", coordinates: [98.306, 8.1132] },
  CGN: { name: "Cologne Bonn", city: "Cologne", coordinates: [6.9581, 50.8659] },
  RTM: { name: "Rotterdam", city: "Rotterdam", coordinates: [4.4778, 51.9225] },
  KUL: { name: "Kuala Lumpur International", city: "Kuala Lumpur", coordinates: [101.709, 2.7456] },
  BOM: { name: "Chhatrapati Shivaji International", city: "Mumbai", coordinates: [72.868, 19.088] },
  OSL: { name: "Oslo Gardermoen", city: "Oslo", coordinates: [11.1004, 60.1939] },
  CEI: { name: "Chiang Rai International", city: "Chiang Rai", coordinates: [99.882, 19.952] },
  ADD: { name: "Addis Ababa Bole International", city: "Addis Ababa", coordinates: [38.772, 8.977] },
  DUR: { name: "King Shaka International", city: "Durban", coordinates: [31.092, -29.614] },
  HLA: { name: "Lanseria International", city: "Johannesburg", coordinates: [27.926, -25.938] },
  KGL: { name: "Kigali International", city: "Kigali", coordinates: [30.139, -1.968] },
  IST: { name: "Istanbul", city: "Istanbul", coordinates: [28.815, 41.262] },
  ARN: { name: "Stockholm Arlanda", city: "Stockholm", coordinates: [17.9186, 59.6519] },
  SZX: { name: "Shenzhen Bao'an International", city: "Shenzhen", coordinates: [113.810, 22.639] },
  PEK: { name: "Beijing Capital International", city: "Beijing", coordinates: [116.587, 40.080] },
  DTM: { name: "Dortmund", city: "Dortmund", coordinates: [7.611, 51.518] },
  SGN: { name: "Tan Son Nhat International", city: "Ho Chi Minh City", coordinates: [106.660, 10.818] },
  BSL: { name: "EuroAirport Basel Mulhouse Freiburg", city: "Basel", coordinates: [7.529, 47.599] },
  GVA: { name: "Geneva", city: "Geneva", coordinates: [6.10895, 46.238098] },
  SYD: { name: "Sydney Kingsford Smith", city: "Sydney", coordinates: [151.177002, -33.946098] },
  DRW: { name: "Darwin", city: "Darwin", coordinates: [130.88185, -12.41497] },
  CPH: { name: "Copenhagen Kastrup", city: "Copenhagen", coordinates: [12.656, 55.617901] },
  LIS: { name: "Lisbon Humberto Delgado", city: "Lisbon", coordinates: [-9.136, 38.781] },
  EWR: { name: "Newark Liberty", city: "Newark", coordinates: [-74.16861, 40.6925] },
  MIA: { name: "Miami International", city: "Miami", coordinates: [-80.289751, 25.796011] },
  DCA: { name: "Ronald Reagan Washington National", city: "Washington", coordinates: [-77.037697, 38.8521] },
  JAX: { name: "Jacksonville International", city: "Jacksonville", coordinates: [-81.687813, 30.492469] },
  DUS: { name: "Düsseldorf", city: "Düsseldorf", coordinates: [6.76678, 51.289501] },
  DUB: { name: "Dublin", city: "Dublin", coordinates: [-6.262121, 53.428713] },
  RSW: { name: "Southwest Florida International", city: "Fort Myers", coordinates: [-81.752816, 26.534685] },
  PHL: { name: "Philadelphia International", city: "Philadelphia", coordinates: [-75.241096, 39.871899] },
  MCO: { name: "Orlando International", city: "Orlando", coordinates: [-81.308998, 28.429399] },
  CTU: { name: "Chengdu Shuangliu International", city: "Chengdu", coordinates: [103.945966, 30.558257] },
  PVD: { name: "Rhode Island T. F. Green", city: "Providence", coordinates: [-71.425668, 41.725038] },
  BFS: { name: "Belfast International", city: "Belfast", coordinates: [-6.21583, 54.6575] },
  LPL: { name: "Liverpool John Lennon", city: "Liverpool", coordinates: [-2.849637, 53.334863] },
  MXP: { name: "Milan Malpensa", city: "Milan", coordinates: [8.72811, 45.6306] },
  GLA: { name: "Glasgow", city: "Glasgow", coordinates: [-4.43306, 55.871899] },
  EDI: { name: "Edinburgh", city: "Edinburgh", coordinates: [-3.372288, 55.950145] },
  BDL: { name: "Bradley International", city: "Hartford", coordinates: [-72.688016, 41.938555] },
  MSY: { name: "Louis Armstrong New Orleans International", city: "New Orleans", coordinates: [-90.264673, 29.993401] },
  JER: { name: "Jersey", city: "Jersey", coordinates: [-2.19551, 49.207901] },
  STR: { name: "Stuttgart", city: "Stuttgart", coordinates: [9.22196, 48.689899] },
  BOS: { name: "Boston Logan", city: "Boston", coordinates: [-71.0079, 42.36197] },
  AMM: { name: "Queen Alia International", city: "Amman", coordinates: [35.993198, 31.722601] },
  FCO: { name: "Rome–Fiumicino Leonardo da Vinci", city: "Rome", coordinates: [12.251998, 41.804532] },
  CLT: { name: "Charlotte Douglas", city: "Charlotte", coordinates: [-80.9431, 35.214001] },
  LUX: { name: "Luxembourg-Findel", city: "Luxembourg", coordinates: [6.212134, 49.626845] },
  CMB: { name: "Bandaranaike International Colombo", city: "Colombo", coordinates: [79.884102, 7.18076] },
  NCE: { name: "Nice Côte d’Azur", city: "Nice", coordinates: [7.215, 43.665278] },
  DPS: { name: "I Gusti Ngurah Rai International", city: "Denpasar", coordinates: [115.169167, -8.7475] },
  CAI: { name: "Cairo International", city: "Cairo", coordinates: [31.40556, 30.12194] },
  
};
