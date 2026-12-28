/* EVCar24 Alpen-Rallye 3D – eigenes WebGL-Rennspiel (three.js, MIT-Lizenz).
   Strecke, Gelände, Autos und Bodykits sind prozedural erzeugt – keine fremden Modelle oder Grafiken. */
import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices, mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

const cv = document.getElementById("g"), stage = cv.parentNode;
const $ = (id) => document.getElementById(id);
window.__r3d = true;

/* ---------- Daten: Autos, Teile, Profil (gleiche Speicherstände wie bisher) ---------- */
const CARS = [
  { id: "city", shape: "city", vid: "Nordal N30", name: "Volta City", note: "sparsam und wendig", price: 0, vmax: 50, acc: 6.2, use: 0.55, grip: 1.0 },
  { id: "suv", shape: "suv", vid: "Halden H6", name: "Volta Terra", note: "kräftiges SUV, braucht mehr Strom", price: 0, vmax: 58.3, acc: 7.2, use: 0.8, grip: 0.92 },
  { id: "erally", shape: "erally", vid: "Lumio Dot", name: "Volta E-Rallye", note: "Elektro-Rallyeauto mit Allrad, Werks-Beklebung und Lichtbalken", price: 0, vmax: 58.3, acc: 10.5, use: 0.8, grip: 1.22 },
  { id: "rally", hide: 1, shape: "rally", name: "Volta R", note: "Rallye-Kompakter mit Allrad", price: 900, vmax: 66.7, acc: 8.8, use: 0.85, grip: 1.12 },
  { id: "hyper", hide: 1, shape: "hyper", name: "Volta X", note: "Hypercar, brutal schnell und durstig", price: 2400, vmax: 91.7, acc: 12.5, use: 1.15, grip: 1.18 },
  /* Zukunft: eigene Konzeptfahrzeuge von EVCar24 (Fantasie-Werte, keine realen Autos) */
  { id: "aurora", hide: 1, shape: "aurora", fut: 1, name: "Volta Aurora", note: "Stromlinien-Gleiter mit Glaskuppel, extrem effizient", price: 1800, vmax: 75, acc: 9.5, use: 0.6, grip: 1.08 },
  { id: "blade", hide: 1, shape: "blade", fut: 1, name: "Volta Blade", note: "Keil-Hypercar mit Leuchtlinien", price: 3500, vmax: 100, acc: 14.5, use: 0.95, grip: 1.25 },
  { id: "proto", hide: 1, shape: "proto", fut: 1, name: "Volta LMP-E", note: "Langstrecken-Prototyp mit Haifischflosse", price: 3000, vmax: 94, acc: 13, use: 0.85, grip: 1.35 },
  { id: "retro", hide: 1, shape: "retro", own: 1, name: "Volta Retro 85", note: "Kultauto im Achtziger-Stil, elektrisch, mit Neon-Look", price: 1500, vmax: 62, acc: 8.5, use: 0.7, grip: 1.02 },
  { id: "gravel", hide: 1, shape: "gravel", own: 1, name: "Volta Gravel X", note: "Höhergelegtes Elektro-Raid-Auto: Dachträger, Reserverad, lange Federwege", price: 1400, vmax: 52.8, acc: 8.6, use: 0.84, grip: 1.12 },
  { id: "kamm", hide: 1, shape: "kamm", own: 1, name: "Volta Kamm GT", note: "Lange Haube, Fliessheck mit Abrisskante und Lamellen, Lichtband vorn und hinten", price: 2600, vmax: 86, acc: 12.2, use: 0.8, grip: 1.24 },
  { id: "velo", hide: 1, shape: "velo", own: 1, name: "Volta Velocity S", note: "Hyper-Limousine mit vier Türen und aktivem Heckspoiler", price: 3200, vmax: 97, acc: 15, use: 0.9, grip: 1.22 },
  /* Rallye-Ikonen, Supersportwagen, Hypercars: eigene seriennahe Entwürfe, erfundene Marken, Elektroantrieb */
  { id: "i-b4", shape: "b4", grp: "ikone", paint: "#E9EEF2", name: "Brannvik B4 Evo-E", note: "Rallye-Ikone im Stil der 80er: kantiges Coupé, Kotflügel-Backen, Lampenkanzel, Allrad", price: 1800, vmax: 63, acc: 9.8, use: 0.82, grip: 1.17 },
  { id: "i-wrc", shape: "wrc", grp: "ikone", paint: "#1f4d7a", name: "Ishida Ryūsei R", note: "Werks-Limousine im Stil der 90er: Haubenhutze, hoher Flügel, Allrad mit Sperren", price: 2000, vmax: 64, acc: 9.4, use: 0.8, grip: 1.18 },
  { id: "i-wedge", shape: "wedge", grp: "ikone", paint: "#E2483D", name: "Cordano Cuneo E", note: "Keil-Rallyeauto im Stil der 70er: kurz, giftig, Heckantrieb und Lampenkanzel", price: 1600, vmax: 61, acc: 9.2, use: 0.72, grip: 1.1 },
  { id: "s-saetta", shape: "saetta", grp: "super", paint: "#F2B33D", name: "Cordano Saetta E", note: "Supersportwagen mit Mittelmotor-Proportionen, Seitenkiemen und Allrad", price: 3000, vmax: 89, acc: 12.8, use: 0.86, grip: 1.24 },
  { id: "s-gtnord", shape: "gtnord", grp: "super", paint: "#3c5546", name: "Vestra GT Nord", note: "Langer Gran Turismo mit Powerdome und Heckantrieb – schnell, aber ehrlich", price: 2800, vmax: 87, acc: 11.8, use: 0.82, grip: 1.19 },
  { id: "s-kaze", shape: "kaze", grp: "super", paint: "#c9ced4", name: "Ishida Kaze GT", note: "Präziser Supersportler mit fliegenden C-Säulen und Torque-Vectoring-Allrad", price: 3200, vmax: 86, acc: 12.4, use: 0.8, grip: 1.25 },
  { id: "h-vortex", shape: "vortex", grp: "hyper", paint: "#16181b", name: "Brannvik Vortex", note: "Hypercar mit vier Motoren, Dach-Lufteinlass und Schwanenhals-Flügel – über 400 km/h", price: 5200, vmax: 114, acc: 17, use: 1.05, grip: 1.3, down: 0.12 },
  { id: "h-zenit", shape: "zenit", grp: "hyper", paint: "#263650", name: "Vestra Zenit", note: "Elegantes Elektro-Hypercar, aktive Aerodynamik, 1,9 s auf 100", price: 4800, vmax: 109, acc: 16, use: 0.95, grip: 1.28, down: 0.08 },
  { id: "h-tempesta", shape: "tempesta", grp: "hyper", paint: "#FF6FB5", name: "Cordano Tempesta", note: "Rennstrecken-Hypercar mit Haifischflosse und riesigem Flügel – Abtrieb ohne Ende", price: 6000, vmax: 99, acc: 16.5, use: 1.0, grip: 1.36, down: 0.3 },
  // Fünf Hypercars nach den Gestaltungsmerkmalen bekannter Vorbilder (Proportionen, Lichter, Aero) – Namen und Details erfunden, keine Logos
  { id: "h-nova", shape: "nova", grp: "hyper", paint: "#2f5f8f", name: "Adrion Nova R", note: "Elektro-Hypercar mit vier Motoren, schmalen Lichtfugen, Luftkanälen hinter den Türen und Aktivflügel – 1,85 s auf 100", price: 0, vmax: 114, acc: 17.5, use: 0.95, grip: 1.3, down: 0.09 },
  { id: "h-venturi", shape: "venturi", grp: "hyper", paint: "#f0b90b", name: "Aurel Venturi E", note: "Extrem flaches Elektro-Hypercar: Luft strömt durch zwei Tunnel in den hinteren Kotflügeln, die Rücklichter leuchten als Ringe darin", price: 0, vmax: 97, acc: 16.8, use: 0.9, grip: 1.33, down: 0.16 },
  { id: "h-arco", shape: "arco", grp: "hyper", paint: "#1f3a93", name: "Montaro Arco 16", note: "Luxus-Hypercar mit Hufeisen-Kühlergrill, je vier LED-Augen, verchromtem C-Bogen an der Flanke und Dachfinne – über 420 km/h", price: 0, vmax: 117, acc: 15.5, use: 1.1, grip: 1.25, down: 0.06 },
  { id: "h-jarl", shape: "jarl", grp: "hyper", paint: "#eceff1", name: "Skarn Jarl R", note: "Nordisches Rennstrecken-Hypercar mit Bumerang-Flügel an oben angesetzten Schwanenhälsen, Kotflügel-Kiemen und Riesendiffusor", price: 0, vmax: 120, acc: 16, use: 1.05, grip: 1.34, down: 0.25 },
  { id: "h-freccia", shape: "freccia", grp: "hyper", paint: "#46525e", name: "Orsan Freccia", note: "Tropfenförmiger Langheck-Hyper-GT mit Mittelsitz-Haube, abgedeckten Rädern und biegsamen Heckklappen – über 400 km/h und sehr sparsam", price: 0, vmax: 112, acc: 15, use: 0.8, grip: 1.2, down: 0.03 }
];
const PARTS = [
  { id: "motor", name: "Motor-Tuning", max: 3, price: [400, 900, 1600], note: "mehr Beschleunigung und Spitze, mehr Verbrauch" },
  { id: "batt", name: "Grössere Batterie", max: 2, price: [500, 1100], note: "weniger Verbrauch pro Kilometer" },
  { id: "light", name: "Leichtbau Carbon", max: 1, price: [700], note: "schneller beschleunigen, sparsamer" },
  { id: "wide", name: "Verbreiterung / Widebody", max: 2, price: [600, 1200], note: "Stufe 1: Kotflügelverbreiterung, Stufe 2: Widebody mit Seitenschwellern – breitere Spur, mehr Grip" },
  { id: "rims20", name: "Grosse Sportfelgen", max: 1, price: [350], note: "grössere Felgen mit flachen Reifen, etwas mehr Grip" },
  { id: "rimw", name: "Breite Felgen", max: 2, price: [300, 700], note: "Stufe 1: breitere Felgen und Reifen, Stufe 2: Deep-Dish mit tiefem Felgenbett, bündig zur Karosserie – mehr Grip" },
  { id: "wing", name: "GT-Heckflügel", max: 1, price: [450], note: "Abtrieb bei hohem Tempo, etwas weniger Spitze" },
  { id: "split", name: "Frontsplitter und Diffusor", max: 1, price: [250], note: "etwas mehr Grip" },
  { id: "low", name: "Tieferlegung", max: 1, price: [300], note: "tiefer Schwerpunkt, weniger Wanken" },
  { id: "glow", name: "Unterbodenbeleuchtung", max: 1, price: [150], note: "nur für die Optik" }
];
const REAL_PAINTS = ["#c9ced4", "#eef0f2", "#263650", "#585e66", "#16181b", "#6e1c22", "#3c5546", "#8f969e", "#1f4d7a"];
const PAINTS = ["#E2483D", "#2BB3C0", "#F2B33D", "#8E5BD9", "#E9EEF2", "#1C2733", "#3DDC84", "#FF6FB5"];
const RIMS = ["#C9D1D9", "#111111", "#F2B33D", "#2BB3C0"];
/* Serien-Elektroautos: Fahrwerte nach realen Vorbildern aus der EVCar24-Datenbank (Stand 20.11.2026).
   Marken- und Modellnamen sind frei erfunden, die Karosserie ist ein eigener Entwurf mit den Proportionen des Vorbilds. */
const REAL = [{"id":"velatto-alpa-e-1","b":"Velatto","m":"Alpa E","v":"Allrad · 400 kW · 113 kWh","body":"SUV","drv":"AWD","kw":400,"t":3.8,"vmax":250,"bat":113,"batT":"brutto","rng":653,"cyc":"WLTP (bis zu)","cons":null,"ver":"30.10.2026","shape":"suv"},{"id":"lumio-dot-1","b":"Lumio","m":"Dot","v":"Frontantrieb · 150 kW · 60 kWh","body":"Kompaktwagen","drv":"FWD","kw":150,"t":7.3,"vmax":160,"bat":60,"batT":"netto","rng":430,"cyc":"WLTP kombiniert","cons":16.4,"ver":"23.10.2026","shape":"city"},{"id":"lumio-dot-2","b":"Lumio","m":"Dot","v":"Frontantrieb · 150 kW · 60 kWh","body":"Kompaktwagen","drv":"FWD","kw":150,"t":7.3,"vmax":160,"bat":60,"batT":"netto","rng":430,"cyc":"WLTP kombiniert","cons":16.4,"ver":"23.10.2026","shape":"city"},{"id":"kronvik-blitz-1","b":"Kronvik","m":"Blitz","v":"Allrad · 1408 kW · 120 kWh","body":"Hypercar","drv":"AWD","kw":1408,"t":1.81,"vmax":412,"bat":120,"batT":"brutto","rng":489,"cyc":"WLTP","cons":null,"ver":"10.10.2026","shape":"hyper"},{"id":"ardent-vento-spyder-1","b":"Ardent","m":"Vento Spyder","v":"Allrad · 375 kW · 77 kWh","body":"Hypercar","drv":"AWD","kw":375,"t":3.2,"vmax":200,"bat":77,"batT":"brutto","rng":443,"cyc":"WLTP (GT)","cons":null,"ver":"10.10.2026","shape":"hyper"},{"id":"nordal-n40-1","b":"Nordal","m":"N40","v":"Allrad · 325 kW · 82 kWh","body":"SUV","drv":"AWD","kw":325,"t":4.6,"vmax":180,"bat":82,"batT":"brutto","rng":534,"cyc":"WLTP (bis)","cons":17.7,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-coupe-1","b":"Nordal","m":"N40 Coupé","v":"185 kW · 82 kWh","body":"SUV-Coupé","drv":"","kw":185,"t":7.3,"vmax":180,"bat":82,"batT":"brutto","rng":582,"cyc":"WLTP (bis)","cons":16.3,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-coupe-2","b":"Nordal","m":"N40 Coupé","v":"Allrad · 300 kW · 82 kWh","body":"SUV-Coupé","drv":"AWD","kw":300,"t":4.7,"vmax":180,"bat":82,"batT":"brutto","rng":550,"cyc":"WLTP (bis)","cons":17.3,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-coupe-3","b":"Nordal","m":"N40 Coupé","v":"Allrad · 325 kW · 82 kWh","body":"SUV-Coupé","drv":"AWD","kw":325,"t":4.6,"vmax":180,"bat":82,"batT":"brutto","rng":550,"cyc":"WLTP (bis)","cons":17.4,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-alpa-e-2","b":"Velatto","m":"Alpa E","v":"Allrad · 300 kW · 113 kWh","body":"SUV","drv":"AWD","kw":300,"t":4.8,"vmax":230,"bat":113,"batT":"brutto","rng":643,"cyc":"WLTP (bis)","cons":19.7,"ver":"09.10.2026","shape":"suv"},{"id":"sorai-tourer-7-1","b":"Sorai","m":"Tourer 7","v":"Heckantrieb · 310 kW · 75 kWh","body":"Shooting Brake","drv":"RWD","kw":310,"t":5.3,"vmax":210,"bat":75,"batT":"brutto","rng":519,"cyc":"WLTP (Zielwert, Homologation ausstehend)","cons":null,"ver":"23.10.2026","shape":"sedan"},{"id":"sorai-tourer-7-2","b":"Sorai","m":"Tourer 7","v":"Heckantrieb · 310 kW · 100 kWh","body":"Shooting Brake","drv":"RWD","kw":310,"t":5.3,"vmax":210,"bat":100,"batT":"brutto","rng":655,"cyc":"WLTP (Zielwert, Homologation ausstehend)","cons":null,"ver":"23.10.2026","shape":"sedan"},{"id":"sorai-tourer-7-3","b":"Sorai","m":"Tourer 7","v":"Allrad · 475 kW · 100 kWh","body":"Shooting Brake","drv":"AWD","kw":475,"t":3.3,"vmax":210,"bat":100,"batT":"brutto","rng":558,"cyc":"WLTP (Zielwert, Homologation ausstehend)","cons":null,"ver":"23.10.2026","shape":"sedan"},{"id":"qiro-strata-1","b":"Qiro","m":"Strata","v":"Heckantrieb · 180 kW · 61.7 kWh","body":"Limousine","drv":"RWD","kw":180,"t":6.9,"vmax":200,"bat":61.7,"batT":"brutto","rng":455,"cyc":"WLTP","cons":15.2,"ver":"09.10.2026","shape":"sedan"},{"id":"qiro-strata-2","b":"Qiro","m":"Strata","v":"Heckantrieb · 230 kW · 74.9 kWh","body":"Limousine","drv":"RWD","kw":230,"t":6.2,"vmax":200,"bat":74.9,"batT":"brutto","rng":530,"cyc":"WLTP","cons":16.4,"ver":"09.10.2026","shape":"sedan"},{"id":"qiro-strata-3","b":"Qiro","m":"Strata","v":"Allrad · 370 kW · 74.9 kWh","body":"Limousine","drv":"AWD","kw":370,"t":4.3,"vmax":200,"bat":74.9,"batT":"brutto","rng":500,"cyc":"WLTP","cons":17.4,"ver":"09.10.2026","shape":"sedan"},{"id":"aldor-vantis-1","b":"Aldor","m":"Vantis","v":"Heckantrieb · 260 kW · 85 kWh","body":"SUV","drv":"RWD","kw":260,"t":5.9,"vmax":210,"bat":85,"batT":"netto","rng":650,"cyc":"WLTP (bis)","cons":15,"ver":"09.10.2026","shape":"suv"},{"id":"aldor-vantis-2","b":"Aldor","m":"Vantis","v":"Allrad · 310 kW · 85 kWh","body":"SUV","drv":"AWD","kw":310,"t":4.7,"vmax":210,"bat":85,"batT":"netto","rng":616,"cyc":"WLTP (bis)","cons":15.9,"ver":"09.10.2026","shape":"suv"},{"id":"aldor-vantis-3","b":"Aldor","m":"Vantis","v":"Allrad · 360 kW · 94 kWh","body":"SUV","drv":"AWD","kw":360,"t":4.3,"vmax":210,"bat":94,"batT":"netto","rng":715,"cyc":"WLTP (bis)","cons":14.9,"ver":"09.10.2026","shape":"suv"},{"id":"aldor-line-1","b":"Aldor","m":"Liné","v":"Heckantrieb · 165 kW · 58 kWh","body":"Limousine","drv":"RWD","kw":165,"t":7.5,"vmax":210,"bat":58,"batT":"netto","rng":541,"cyc":"WLTP","cons":12.3,"ver":"09.10.2026","shape":"sedan"},{"id":"aldor-line-2","b":"Aldor","m":"Liné","v":"Heckantrieb · 200 kW · 71 kWh","body":"Limousine","drv":"RWD","kw":200,"t":6.7,"vmax":210,"bat":71,"batT":"netto","rng":673,"cyc":"WLTP","cons":12.4,"ver":"09.10.2026","shape":"sedan"},{"id":"aldor-line-3","b":"Aldor","m":"Liné","v":"Heckantrieb · 200 kW · 85 kWh","body":"Limousine","drv":"RWD","kw":200,"t":6.7,"vmax":210,"bat":85,"batT":"netto","rng":791,"cyc":"WLTP","cons":12.3,"ver":"09.10.2026","shape":"sedan"},{"id":"aldor-line-4","b":"Aldor","m":"Liné","v":"Allrad · 260 kW · 85 kWh","body":"Limousine","drv":"AWD","kw":260,"t":4.9,"vmax":210,"bat":85,"batT":"netto","rng":770,"cyc":"WLTP","cons":12.7,"ver":"09.10.2026","shape":"sedan"},{"id":"nordal-n30-1","b":"Nordal","m":"N30","v":"Heckantrieb · 200 kW · 51 kWh","body":"SUV","drv":"RWD","kw":200,"t":5.7,"vmax":180,"bat":51,"batT":"brutto","rng":337,"cyc":"WLTP (bis)","cons":17.1,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n30-2","b":"Nordal","m":"N30","v":"Heckantrieb · 200 kW · 69 kWh","body":"SUV","drv":"RWD","kw":200,"t":5.3,"vmax":180,"bat":69,"batT":"brutto","rng":475,"cyc":"WLTP (bis)","cons":17,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n30-3","b":"Nordal","m":"N30","v":"Allrad · 315 kW · 69 kWh","body":"SUV","drv":"AWD","kw":315,"t":3.6,"vmax":180,"bat":69,"batT":"brutto","rng":450,"cyc":"WLTP (bis)","cons":17.5,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-2","b":"Nordal","m":"N40","v":"175 kW · 70 kWh","body":"SUV","drv":"","kw":175,"t":7.3,"vmax":180,"bat":70,"batT":"brutto","rng":477,"cyc":"WLTP","cons":17.2,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-3","b":"Nordal","m":"N40","v":"185 kW · 82 kWh","body":"SUV","drv":"","kw":185,"t":7.3,"vmax":180,"bat":82,"batT":"brutto","rng":575,"cyc":"WLTP","cons":16.6,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-4","b":"Nordal","m":"N40","v":"Allrad · 300 kW · 82 kWh","body":"SUV","drv":"AWD","kw":300,"t":4.8,"vmax":180,"bat":82,"batT":"brutto","rng":540,"cyc":"WLTP","cons":17.5,"ver":"09.10.2026","shape":"suv"},{"id":"nordal-n40-coupe-4","b":"Nordal","m":"N40 Coupé","v":"175 kW · 70 kWh","body":"SUV-Coupé","drv":"","kw":175,"t":7.3,"vmax":180,"bat":70,"batT":"brutto","rng":486,"cyc":"WLTP","cons":16.7,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-lince-e-1","b":"Velatto","m":"Lince E","v":"265 kW · 100 kWh","body":"SUV-Coupé","drv":"","kw":265,"t":5.7,"vmax":220,"bat":100,"batT":"brutto","rng":638,"cyc":"WLTP","cons":16.8,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-lince-e-2","b":"Velatto","m":"Lince E","v":"300 kW · 100 kWh","body":"SUV-Coupé","drv":"","kw":300,"t":5.2,"vmax":220,"bat":100,"batT":"brutto","rng":608,"cyc":"WLTP","cons":17.8,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-lince-e-3","b":"Velatto","m":"Lince E","v":"380 kW · 100 kWh","body":"SUV-Coupé","drv":"","kw":380,"t":4.1,"vmax":240,"bat":100,"batT":"brutto","rng":609,"cyc":"WLTP","cons":17.7,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-lince-e-4","b":"Velatto","m":"Lince E","v":"420 kW · 100 kWh","body":"SUV-Coupé","drv":"","kw":420,"t":3.8,"vmax":250,"bat":100,"batT":"brutto","rng":583,"cyc":"WLTP","cons":18.6,"ver":"09.10.2026","shape":"suv"},{"id":"velatto-lince-e-5","b":"Velatto","m":"Lince E","v":"470 kW · 100 kWh","body":"SUV-Coupé","drv":"","kw":470,"t":3.3,"vmax":260,"bat":100,"batT":"brutto","rng":586,"cyc":"WLTP","cons":18.4,"ver":"09.10.2026","shape":"suv"},{"id":"halden-h6-1","b":"Halden","m":"H6","v":"340 kW · 75.8 kWh","body":"SUV","drv":"","kw":340,"t":5.1,"vmax":210,"bat":75.8,"batT":"netto","rng":662,"cyc":"WLTP","cons":null,"ver":"15.09.2026","shape":"suv"},{"id":"halden-h6-coupe-1","b":"Halden","m":"H6 Coupé","v":"340 kW · 75.8 kWh","body":"SUV-Coupé","drv":"","kw":340,"t":5.1,"vmax":210,"bat":75.8,"batT":"netto","rng":683,"cyc":"WLTP","cons":null,"ver":"15.09.2026","shape":"suv"},{"id":"qiro-strata-cross-1","b":"Qiro","m":"Strata Cross","v":"Heckantrieb · 190 kW · 66 kWh","body":"SUV-Coupé","drv":"RWD","kw":190,"t":6.6,"vmax":200,"bat":66,"batT":"brutto","rng":435,"cyc":"WLTP","cons":17.5,"ver":"09.10.2026","shape":"suv"},{"id":"mingtai-comet-ultra-1","b":"Mingtai","m":"Comet Ultra","v":"","body":"Limousine","drv":"","kw":null,"t":1.98,"vmax":350,"bat":null,"batT":"","rng":630,"cyc":"CLTC (nicht WLTP)","cons":null,"ver":"10.10.2026","shape":"sedan"}];
const accCache = {};
/* E-Motor: konstantes Drehmoment bis zur Eckdrehzahl, danach konstante Leistung, Abregelung bei vmax */
/* Verbrennungsmotoren: Autos, deren Vorbilder Benziner sind (Wunsch Iskender 2026-12-27) – Zylinder, Höchstdrehzahl, Gänge, Schaltzeit s, Bauart */
const ENG = {
  "i-b4": { n: "Reihen-4 Turbo", cyl: 4, red: 8000, idle: 950, g: 5, sh: 0.28, turbo: 1 }, "i-wrc": { n: "Reihen-4 Turbo", cyl: 4, red: 7500, idle: 900, g: 6, sh: 0.2, turbo: 1 },
  "i-wedge": { n: "V6", cyl: 6, red: 7800, idle: 900, g: 5, sh: 0.3 }, "s-saetta": { n: "V10", cyl: 10, red: 8700, idle: 1000, g: 7, sh: 0.1 },
  "s-gtnord": { n: "V8", cyl: 8, red: 7200, idle: 750, g: 8, sh: 0.14, burble: 1 }, "s-kaze": { n: "V6 Biturbo", cyl: 6, red: 7100, idle: 850, g: 7, sh: 0.1, turbo: 1 },
  "h-tempesta": { n: "V12", cyl: 12, red: 9200, idle: 1000, g: 7, sh: 0.08 }, "h-arco": { n: "W16 Quad-Turbo", cyl: 16, red: 6800, idle: 800, g: 7, sh: 0.1, turbo: 1 },
  "h-jarl": { n: "V8 Biturbo", cyl: 8, red: 8500, idle: 1000, g: 9, sh: 0.06, turbo: 1, burble: 1 }, "h-freccia": { n: "V8 Hybrid", cyl: 8, red: 8300, idle: 900, g: 7, sh: 0.08, turbo: 1 }
};
const gearTop = (E, g, vmax) => vmax * Math.pow(0.26, (E.g - g) / Math.max(1, E.g - 1)); // Geschwindigkeit bei Höchstdrehzahl im Gang g
const rpmAt = (E, g, v, vmax) => Math.max(E.idle, Math.min(E.red * 1.02, E.red * Math.max(0, v) / gearTop(E, g, vmax)));
const torqueK = (E, rpm) => { const x = rpm / E.red; return E.turbo ? (x < 0.3 ? 0.55 + x * 1.2 : x < 0.85 ? 0.95 + 0.05 * Math.sin((x - 0.3) * 5.7) : 1 - (x - 0.85) * 1.6) : 0.62 + 0.38 * Math.sin(Math.min(1, x / 0.82) * Math.PI / 2) - Math.max(0, x - 0.88) * 1.4; };
const driveK = (st, v) => { const E = st.eng; if (!E) return motorK(v, st.vmax); let g = 1; while (g < E.g && rpmAt(E, g, v, st.vmax) > E.red * 0.965) g++; return Math.min(1.15, motorK(v, st.vmax) * 1.08) * torqueK(E, rpmAt(E, g, v, st.vmax)) * (1 - E.sh * 0.35); }; // gemittelt fürs Zeitziel und 0–100
const motorK = (v, vmax) => { const vb = vmax * 0.33, u = Math.max(0, v) / vmax; return (v < vb ? 1 : vb / v) * Math.max(0, 1 - Math.pow(Math.min(1, u), 14)); };
const CDA = { gravel: 0.98, suv: 0.82, city: 0.64, erally: 0.7, rally: 0.68, sedan: 0.56, kamm: 0.55, hyper: 0.5, retro: 0.66, velo: 0.52, aurora: 0.42, blade: 0.48, proto: 0.46, torpedo: 0.6, b4: 0.72, wrc: 0.7, wedge: 0.66, saetta: 0.56, gtnord: 0.6, kaze: 0.56, vortex: 0.54, zenit: 0.5, tempesta: 0.66, nova: 0.5, venturi: 0.58, arco: 0.6, jarl: 0.68, freccia: 0.38 };
const aeroK = (shape, m) => 0.5 * 1.2 * (CDA[shape] || 0.65) / m;
function solveAcc(t100, vmax) {
  const key = t100 + "/" + vmax; if (accCache[key]) return accCache[key];
  let lo = 1, hi = 80;
  for (let it = 0; it < 36; it++) {
    const a = (lo + hi) / 2; let v = 0, t = 0;
    while (v < 27.78 && t < 30) { const acc = a * motorK(v, vmax) - 0.00028 * v * v - 0.12; if (acc <= 0) { t = 99; break; } v += acc * 0.004; t += 0.004; }
    if (t > t100) lo = a; else hi = a;
  }
  return (accCache[key] = (lo + hi) / 2);
}
const realName = (r) => r.b + " " + r.m + (r.kw ? " " + r.kw + " kW" : "");
function realBase(r) {
  const vmax = r.vmax / 3.6;
  return { id: "r:" + r.id, vid: r.b + " " + r.m, shape: r.shape, name: realName(r), price: 0, vmax, acc: solveAcc(r.t, vmax),
    use: 0.55 * 450 / r.rng * (r.shape === "hyper" ? 1.2 : 1), grip: 1.0 + (r.drv === "AWD" ? 0.07 : 0) + (r.shape === "hyper" ? 0.14 : 0) - (r.shape === "suv" ? 0.05 : 0), real: r };
}
let prof = { credits: 600, cars: { city: 1, suv: 1, erally: 1 }, sel: "erally", tune: {} };
try { const sv = JSON.parse(localStorage.getItem("evc24-garage") || "null"); if (sv && sv.cars) prof = sv; } catch (e) {}
// Alte Volta-Fantasiemodelle sind raus (Wunsch 14.12.): gekaufte werden voll erstattet, Auswahl fällt auf den E-Rallye zurück
{ let ch = false; for (const c of CARS) if (c.hide && prof.cars[c.id]) { delete prof.cars[c.id]; prof.credits += c.price || 0; ch = true; } const sc = CARS.find((c) => c.id === prof.sel); if (sc && sc.hide) { prof.sel = "erally"; ch = true; } if (ch) try { localStorage.setItem("evc24-garage", JSON.stringify(prof)); } catch (e) {} }
for (const c of CARS) if (!c.hide) prof.cars[c.id] = 1;
let best = {};
try { best = JSON.parse(localStorage.getItem("evc24-rallye3d") || "{}"); } catch (e) {}
let UNL = true; // alles frei: alle Autos und Tuning ohne Credits (Wunsch Iskender 2026-12-14)
try { const q = new URLSearchParams(location.search).get("credits"); if (q === "unendlich") localStorage.setItem("evc24-unl", "1"); if (q === "normal") localStorage.removeItem("evc24-unl");  } catch (e) {}
const saveProf = () => { try { localStorage.setItem("evc24-garage", JSON.stringify(prof)); } catch (e) {} };
const factoryPaint = (id) => id.startsWith("r:") ? REAL_PAINTS[[...id.replace(/-\d+$/, "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % REAL_PAINTS.length] : ((CARS.find((c) => c.id === id) || {}).paint || PAINTS[CARS.findIndex((c) => c.id === id)] || PAINTS[0]);
const paintList = (id) => { const f = factoryPaint(id), seen = {}; return [f, ...PAINTS, ...REAL_PAINTS].filter((p) => { const k = p.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }); };
function tune(id) {
  if (!prof.tune[id]) prof.tune[id] = { motor: 0, batt: 0, light: 0, wide: 0, wing: 0, split: 0, low: 0, glow: 0, paint: factoryPaint(id), rim: RIMS[0] };
  return prof.tune[id];
}
function stats(base, stock) {
  const u = stock ? Object.assign({}, tune(base.id), { motor: 0, batt: 0, light: 0, wide: 0, wing: 0, split: 0, low: 0, rims20: 0, rimw: 0 }) : tune(base.id);
  return {
    id: base.id, vid: base.vid || base.id, name: base.name, look: u, eng: ENG[base.id] || null, shape: base.shape || base.id, real: base.real || null, legend: base.legend || null,
    vmax: base.vmax * (1 + 0.06 * u.motor) * (1 - 0.02 * u.wing),
    acc: base.acc * (1 + 0.12 * u.motor + 0.1 * u.light),
    use: base.use * (1 + 0.1 * u.motor) * (1 - 0.06 * u.light) / (1 + 0.25 * u.batt),
    grip: base.grip + 0.06 * (u.wide || 0) + 0.02 * (u.rims20 || 0) + 0.025 * (u.rimw || 0) + 0.03 * u.split + 0.04 * u.low, down: (u.wing ? 0.25 : 0) + (base.down || 0)
  };
}
/* Elektro-Legende: historisches Fahrzeug von 1899, Hersteller seit über 100 Jahren erloschen.
   Werte nach Wikipedia (Stand 20.11.2026). Nicht überlieferte Werte (Beschleunigung, Reichweite) sind nur Spiel-Annahmen und werden nicht als Fakten angezeigt. */
const LEGENDS = [{ id: "jamais-contente", name: "La Jamais Contente (1899)", vmax: 105.882, kw: "2 × 25", mass: 1450, len: "3,80", wid: "1,56", hei: "1,40",
  facts: ["Erstes Strassenfahrzeug über 100 km/h: 105,882 km/h am 29. April oder 1. Mai 1899 in Achères bei Paris, gefahren von Camille Jenatzy", "Zwei Elektromotoren mit je 25 kW, Kettenantrieb auf die Hinterachse", "Torpedo-Karosserie aus Partinium (Leichtmetall-Legierung)", "Leergewicht 1450 kg, Länge 3,80 m, Breite 1,56 m, Höhe 1,40 m", "Heute im Musée national de la Voiture in Compiègne (Frankreich)"],
  src: "https://en.wikipedia.org/wiki/La_Jamais_Contente" }];
const legendBase = (l) => ({ id: "l:" + l.id, shape: "torpedo", name: l.name, price: 0, vmax: l.vmax / 3.6, acc: 2.6, use: 0.6, grip: 0.8, legend: l });
const selCar = () => {
  if (prof.sel && prof.sel.startsWith("l:")) { const l = LEGENDS.find((x) => "l:" + x.id === prof.sel); if (l) return legendBase(l); }
  if (prof.sel && prof.sel.startsWith("r:")) { const r = REAL.find((x) => "r:" + x.id === prof.sel); if (r) return realBase(r); }
  return CARS.find((c) => c.id === prof.sel) || CARS[0];
};
let car = stats(selCar());

/* ---------- Renderer, Szene, Licht, Himmel ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); }
catch (e) { fallback2d(); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.5;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let pixelCap = Math.min(matchMedia("(pointer:coarse)").matches ? 1.6 : 2, window.devicePixelRatio || 1);
renderer.setPixelRatio(pixelCap);
const scene = new THREE.Scene();
const HAZE = new THREE.Color(0xb3c4d6);
scene.fog = new THREE.Fog(HAZE, 700, 5600);
const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.25, 9000);

const sky = new Sky();
sky.scale.setScalar(20000);
const su = sky.material.uniforms;
su.turbidity.value = 5.5; su.rayleigh.value = 1.4; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.82;
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 24), THREE.MathUtils.degToRad(215));
su.sunPosition.value.copy(sunDir);
scene.add(sky);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); const sky2 = new Sky(); sky2.scale.setScalar(20000);
Object.keys(su).forEach((k) => { sky2.material.uniforms[k].value = su[k].value; }); envScene.add(sky2);
{ // Umgebung für Spiegelungen: dunkler Boden, Waldgürtel und Bergsilhouetten statt nur Himmel – Lack und Glas spiegeln so einen echten Horizont
  const ground = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a2d2a, side: THREE.BackSide, fog: false })); envScene.add(ground);
  const ring = (r, h0, h1, col, seed, n) => { const pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, hh = h0 + (h1 - h0) * (0.5 + 0.5 * Math.sin(a * 3 + seed) * Math.sin(a * 7.3 + seed * 2) + 0.25 * Math.sin(a * 23 + seed)); pos.push(Math.cos(a) * r, -40, Math.sin(a) * r, Math.cos(a) * r, Math.max(-20, hh), Math.sin(a) * r); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); envScene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false }))); };
  ring(800, 60, 260, 0x8d99a8, 1.3, 160); ring(700, 20, 110, 0x4f5c52, 4.1, 200); ring(600, 0, 38, 0x1d2a20, 0.4, 260);
}
scene.environment = pmrem.fromScene(envScene, 0.02).texture;

const sun = new THREE.DirectionalLight(0xfff1dc, 4.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x3a4a2a, 0.35); scene.add(hemi);
const showLight = new THREE.PointLight(0xffffff, 0, 14, 1.4); scene.add(showLight);

/* ---------- Rauschen ---------- */
function hash(x, y) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 5) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += vnoise(x * f, y * f) * a; n += a; a *= 0.5; f *= 2.03; } return s / n; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };

/* ---------- Strecke (Passstrasse mit Kehren, Lawinengalerie und Passhöhe) ---------- */
const HW = 4.6, LANE = 1.75, RAIL = HW + 0.8;
// [Länge m, Kurve in Grad (+ = rechts), Höhengewinn m] – eigener Fantasie-Pass, keine reale oder fremde Strecke
const PLAN = [[170, 0, 0], [120, 30, 4], [100, 0, 5], [140, -60, 10], [80, 0, 6], [130, 70, 12], [100, 0, 8], [160, -40, 14], [90, 0, 7], [120, 90, 12], [70, 0, 6],
  [48, -180, 4], [65, 0, 7], [48, 180, 4], [65, 0, 7], [48, -180, 4], [65, 0, 7], [48, 180, 4], [65, 0, 7], [48, -180, 4],
  [80, 0, 6], [150, -35, 10], [120, 0, 8], [130, 60, 9], [90, 0, 5], [110, -90, 8], [100, 0, 5], [120, 45, 6], [140, 0, 4], [100, -30, 2], [150, 0, 0]];
const TX = [], TY = [], TZ = [], TH = [], TK = [];
(function buildTrack() {
  let x = 0, y = 0, z = 0, th = 0;
  for (const [len, deg, climb] of PLAN) {
    const rad = deg * Math.PI / 180, kp = rad * Math.PI / (2 * len), y0 = y;
    for (let i = 0; i < len; i++) {
      const t = (i + 0.5) / len, k = kp * Math.sin(Math.PI * t);
      TX.push(x); TY.push(y); TZ.push(z); TH.push(th); TK.push(k);
      th -= k; x += Math.sin(th); z += Math.cos(th);
      y = y0 + climb * (1 - Math.cos(Math.PI * (i + 1) / len)) / 2;
    }
  }
  TX.push(x); TY.push(y); TZ.push(z); TH.push(th); TK.push(0);
})();
const TLEN = TX.length - 1, S_START = 14, S_END = TLEN - 45;
let sA = S_START, sB = S_END; // aktueller Prüfungsabschnitt (Karriere)
const SEG0 = []; { let s0 = 0; for (const p of PLAN) { SEG0.push(s0); s0 += p[0]; } }
const SERP = [SEG0[11] - 20, SEG0[20] + 10], GAL = [SEG0[21] + 18, SEG0[21] + 138];
function frame(s) {
  s = Math.max(0, Math.min(TLEN - 0.001, s));
  const i = Math.floor(s), f = s - i;
  const th = TH[i] + (TH[i + 1] - TH[i]) * f;
  return { x: TX[i] + (TX[i + 1] - TX[i]) * f, y: TY[i] + (TY[i + 1] - TY[i]) * f, z: TZ[i] + (TZ[i + 1] - TZ[i]) * f, th, k: TK[i], slope: TY[Math.min(TLEN, i + 1)] - TY[Math.max(0, i - 1 + 1)] };
}
const rightOf = (th) => [-Math.cos(th), Math.sin(th)];
function worldAt(s, d, h = 0) { const f = frame(s), r = rightOf(f.th); return new THREE.Vector3(f.x + r[0] * d, f.y + h, f.z + r[1] * d); }
const inR = (s, R, e) => smooth(R[0] - e, R[0], s) * (1 - smooth(R[1], R[1] + e, s));
/* Bergseite: +1 = rechts geht es bergauf, -1 = links. Weicher Verlauf entlang der Strecke. */
const UPS = new Float32Array(TLEN + 1);
for (let i = 0; i <= TLEN; i++) {
  let u = Math.max(-1, Math.min(1, (vnoise(i * 0.0045, 3.3) - 0.5) * 5));
  const g = inR(i, GAL, 30); u = u * (1 - g) - g;
  UPS[i] = u * (1 - inR(i, SERP, 40));
}

/* ---------- Texturen ---------- */
const aniso = renderer.capabilities.getMaxAnisotropy();
function canvasTex(w, h, draw, rep, data) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
// Asphalt: Körnung, Flickstellen, Risse, Fahrspuren, Randlinien und Mittellinie (CH: weiss)
function roadMarks(g, w, h, R = rnd) {
  [0.31, 0.69].forEach((u) => { const gr = g.createLinearGradient((u - 0.09) * w, 0, (u + 0.09) * w, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(12,12,14,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect((u - 0.09) * w, 0, 0.18 * w, h); });
  const lw = w * 0.15 / (2 * HW), wear = () => { for (let i = 0; i < 2600; i++) { g.fillStyle = "rgba(70,72,76,.5)"; g.fillRect(R() * w, R() * h, 1.5, 1.5); } };
  g.fillStyle = "#e6e6e0"; g.fillRect(w * 0.25 / (2 * HW), 0, lw, h); g.fillRect(w - w * 0.25 / (2 * HW) - lw, 0, lw, h);
  g.fillRect(w / 2 - lw / 2, 0, lw, h * 0.34); g.fillRect(w / 2 - lw / 2, h * 0.5, lw, h * 0.34);
  g.save(); g.beginPath(); g.rect(0, 0, w * 0.25 / (2 * HW) + lw + 2, h); g.rect(w - w * 0.25 / (2 * HW) - lw - 2, 0, lw + 4, h); g.rect(w / 2 - lw, 0, lw * 2, h); g.clip(); wear(); g.restore();
}
const roadTex = canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = "#45474b"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = rnd() * w, y = rnd() * h, rw = 40 + rnd() * 160, rh = 60 + rnd() * 260; g.fillStyle = `rgba(${44 + rnd() * 16 | 0},${46 + rnd() * 16 | 0},${50 + rnd() * 16 | 0},${0.18 + rnd() * 0.15})`; g.fillRect(x, y, rw, rh); if (y + rh > h) g.fillRect(x, y - h, rw, rh); }
  for (let i = 0; i < 52000; i++) { const v = 36 + rnd() * 70 | 0; g.fillStyle = `rgba(${v},${v + 1},${v + 4},${0.25 + rnd() * 0.5})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 1 + rnd() * 1.6); }
  g.strokeStyle = "rgba(18,18,20,.55)"; g.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - 0.5) * 26; y += rnd() * 22; g.lineTo(x, y); } g.stroke(); }
  [0.31, 0.69].forEach((u) => { const gr = g.createLinearGradient((u - 0.09) * w, 0, (u + 0.09) * w, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(12,12,14,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect((u - 0.09) * w, 0, 0.18 * w, h); });
  const lw = w * 0.15 / (2 * HW), wear = () => { for (let i = 0; i < 2600; i++) { g.fillStyle = "rgba(70,72,76,.5)"; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } };
  g.fillStyle = "#e6e6e0"; g.fillRect(w * 0.25 / (2 * HW), 0, lw, h); g.fillRect(w - w * 0.25 / (2 * HW) - lw, 0, lw, h);
  g.fillRect(w / 2 - lw / 2, 0, lw, h * 0.34); g.fillRect(w / 2 - lw / 2, h * 0.5, lw, h * 0.34);
  g.save(); g.beginPath(); g.rect(0, 0, w * 0.25 / (2 * HW) + lw + 2, h); g.rect(w - w * 0.25 / (2 * HW) - lw - 2, 0, lw + 4, h); g.rect(w / 2 - lw, 0, lw * 2, h); g.clip(); wear(); g.restore();
}, true);
const roadRough = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#e0e0e0"; g.fillRect(0, 0, w, h); [0.31, 0.69].forEach((u) => { g.fillStyle = "rgba(90,90,90,.5)"; g.fillRect((u - 0.05) * w, 0, 0.1 * w, h); }); for (let i = 0; i < 4000; i++) { const v = 150 + rnd() * 105 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, true, true);
const gravelTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#6d675d"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 70 + rnd() * 90 | 0; g.fillStyle = `rgb(${v + 6},${v + 2},${v - 6})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.6, 0, 7); g.fill(); } for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,90,40,${0.3 + rnd() * 0.4})`; g.fillRect(rnd() * w, rnd() * h, 1, 3 + rnd() * 4); } }, true);
const stoneTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = "#5b5852"; g.fillRect(0, 0, w, h);
  let y = 0; while (y < h) { const rh = 22 + rnd() * 26; let x = -rnd() * 40; while (x < w) { const rw = 36 + rnd() * 70, v = 120 + rnd() * 60 | 0; g.fillStyle = `rgb(${v},${v - 4 - rnd() * 8 | 0},${v - 12 - rnd() * 10 | 0})`; g.beginPath(); g.roundRect ? g.roundRect(x + 2, y + 2, rw - 4, rh - 4, 6) : g.rect(x + 2, y + 2, rw - 4, rh - 4); g.fill(); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.15})`; g.fillRect(x + rnd() * rw, y + rnd() * rh, 2, 2); } x += rw; } y += rh; }
}, true);
const concreteTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#a9a59d"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 140 + rnd() * 60 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 8},.45)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } for (let i = 0; i < 18; i++) { const x = rnd() * w; const gr = g.createLinearGradient(x, 0, x + 6, 0); gr.addColorStop(0, "rgba(60,55,50,0)"); gr.addColorStop(0.5, "rgba(60,55,50,.25)"); gr.addColorStop(1, "rgba(60,55,50,0)"); g.fillStyle = gr; g.fillRect(x, rnd() * h * 0.5, 6, h); } }, true);
const detTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60000; i++) { const v = 60 + rnd() * 140 | 0; g.fillStyle = `rgba(${v},${v},${v},.55)`; const x = rnd() * w, y = rnd() * h; g.fillRect(x, y, 1, 2 + rnd() * 4); }
  for (let i = 0; i < 220; i++) { const v = rnd() < 0.5 ? 70 : 170; const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, `rgba(${v},${v},${v},.35)`); gr.addColorStop(1, "rgba(128,128,128,0)"); g.save(); g.translate(rnd() * w, rnd() * h); g.fillStyle = gr; g.fillRect(-30, -30, 60, 60); g.restore(); }
}, true, true);
const rockTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { const v = 100 + (vnoise(0.3, y * 0.05) * 90) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(0, y + Math.sin(y) * 2, w, 2 + rnd() * 3); }
  g.strokeStyle = "rgba(30,30,30,.6)"; for (let i = 0; i < 70; i++) { let x = rnd() * w, y = rnd() * h; g.lineWidth = 0.6 + rnd() * 1.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 20000; i++) { const v = 70 + rnd() * 120 | 0; g.fillStyle = `rgba(${v},${v},${v},.4)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, true, true);
function glowTex(col) { return canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); }); }

/* ---------- Strassen-Geometrie ---------- */
function ribbon(d0, d1, h0, h1, vScale, step = 2, on) {
  const pos = [], uv = [], idx = [];
  let n = 0, prevOn = false;
  for (let s = 0; s <= TLEN; s += step) {
    const f = frame(s), r = rightOf(f.th), dd0 = typeof d0 === "function" ? d0(s) : d0, dd1 = typeof d1 === "function" ? d1(s) : d1, hh0 = typeof h0 === "function" ? h0(s) : h0, hh1 = typeof h1 === "function" ? h1(s) : h1;
    pos.push(f.x + r[0] * dd0, f.y + hh0, f.z + r[1] * dd0, f.x + r[0] * dd1, f.y + hh1, f.z + r[1] * dd1);
    uv.push(0, s / vScale, 1, s / vScale);
    const o = on ? on(s) : true;
    if (n && o && prevOn) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    prevOn = o; n++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughnessMap: roadRough, roughness: 0.95, metalness: 0, envMapIntensity: 0.55 });
const road = new THREE.Mesh(ribbon(-HW - 0.3, HW + 0.3, 0.03, 0.03, 12.5, 1), roadMat); road.receiveShadow = true; scene.add(road);
// Bankett aus Kies/Gras bis zur Leitplanke
const vergeMat = new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1, envMapIntensity: 0.3 }); gravelTex.repeat.set(1, 1);
[[-RAIL - 0.9, -HW - 0.3, -0.25, 0.03], [HW + 0.3, RAIL + 0.9, 0.03, -0.25]].forEach(([a, b, h0, h1]) => { const m = new THREE.Mesh(ribbon(a, b, h0, h1, 3, 1), vergeMat); m.receiveShadow = true; scene.add(m); });
const upAt = (s) => UPS[Math.max(0, Math.min(TLEN, Math.round(s)))];
// Leitplanken auf der Talseite, Natursteinmauer auf der Bergseite
const railMat = new THREE.MeshStandardMaterial({ color: 0xb9c0c6, metalness: 0.8, roughness: 0.38, side: THREE.DoubleSide, envMapIntensity: 0.9 });
const wallMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95, envMapIntensity: 0.35 }); stoneTex.repeat.set(1, 1);
const wallCap = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.9 });
const isWall = (s, sg) => upAt(s) * sg > 0.35 && !inR(s, GAL, 1);
const wallH = (s) => 0.7 + 1.6 * fbm(s * 0.02, 7.7, 2);
[-1, 1].forEach((sg) => {
  const d = sg * RAIL;
  { // Leitplanke: Profilband
    const pos = [], idx = []; let n = 0, prev = false;
    for (let s = 0; s <= TLEN; s += 2) {
      const f = frame(s), r = rightOf(f.th), x = f.x + r[0] * d, z = f.z + r[1] * d, on = !isWall(s, sg);
      pos.push(x, f.y + 0.42, z, x - r[0] * sg * 0.06, f.y + 0.61, z - r[1] * sg * 0.06, x, f.y + 0.8, z);
      if (n && on && prev) { const a = (n - 1) * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
      prev = on; n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, railMat); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  }
  // Mauer: Vorderseite + Deckel
  const front = new THREE.Mesh(ribbon(d + sg * 0.1, d + sg * 0.1, -0.3, (s) => wallH(s), 6, 2, (s) => isWall(s, sg)), wallMat);
  const geoF = front.geometry, uvF = geoF.attributes.uv; for (let i = 0; i < uvF.count; i++) uvF.setX(i, i % 2 ? wallH(i) / 2.4 : 0);
  front.castShadow = true; front.receiveShadow = true; scene.add(front);
  const cap = new THREE.Mesh(ribbon(d + sg * 0.1, d + sg * 0.75, (s) => wallH(s), (s) => wallH(s), 4, 2, (s) => isWall(s, sg)), wallCap); cap.receiveShadow = true; scene.add(cap);
  if (sg < 0) { front.geometry.index.array.reverse(); cap.geometry.index.array.reverse(); front.geometry.index.needsUpdate = cap.geometry.index.needsUpdate = true; front.geometry.computeVertexNormals(); cap.geometry.computeVertexNormals(); }
});
const postGeo = new THREE.BoxGeometry(0.1, 0.9, 0.16);
const posts = new THREE.InstancedMesh(postGeo, new THREE.MeshStandardMaterial({ color: 0x8d949b, metalness: 0.6, roughness: 0.5 }), Math.ceil(TLEN / 3) * 2 + 2);
{ let k = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1); for (let s = 0; s <= TLEN; s += 3) for (const sg of [-1, 1]) { if (isWall(s, sg)) continue; const p = worldAt(s, sg * (RAIL + 0.1), 0.42); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), frame(s).th); m.compose(p, q, one); posts.setMatrixAt(k++, m); } posts.count = k; }
posts.castShadow = true; scene.add(posts);
// Schneestangen (orange-schwarz) und Leitpfosten – typisch für Alpenpässe
{
  const poleTex = canvasTex(16, 128, (g, w, h) => { g.fillStyle = "#e8641e"; g.fillRect(0, 0, w, h); g.fillStyle = "#151515"; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32, w, 14); }, false);
  const pole = new THREE.CylinderGeometry(0.025, 0.03, 2.3, 6); pole.translate(0, 1.15, 0);
  const del = new THREE.BoxGeometry(0.1, 1.0, 0.12); del.translate(0, 0.5, 0);
  const PM = new THREE.InstancedMesh(pole, new THREE.MeshStandardMaterial({ map: poleTex, roughness: 0.6 }), 600), DM = new THREE.InstancedMesh(del, new THREE.MeshStandardMaterial({ color: 0xf1f1ec, roughness: 0.6 }), 600);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1); let a = 0, b = 0;
  for (let s = 6; s < TLEN && a < 600; s += 25) for (const sg of [-1, 1]) {
    const hiAlp = TY[Math.round(s)] > TY[SEG0[11]] - 10;
    const p = worldAt(s, sg * (RAIL + 0.55), isWall(s, sg) ? wallH(s) : 0); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), frame(s).th); m.compose(p, q, one);
    if (hiAlp && a < 600) PM.setMatrixAt(a++, m); else if (b < 600 && !isWall(s, sg)) DM.setMatrixAt(b++, m);
  }
  PM.count = a; DM.count = b; PM.castShadow = DM.castShadow = true; scene.add(PM, DM);
}
let galMat;
/* Lawinengalerie: Betondach, Stützen zur Talseite, Rückwand am Berg */
{
  const gm = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.92, envMapIntensity: 0.4 }), on = (s) => s >= GAL[0] && s <= GAL[1];
  galMat = gm;
  const parts = [ribbon(-RAIL - 0.8, RAIL + 1.1, 5.6, 5.6, 6, 2, on), ribbon(RAIL + 1.1, -RAIL - 0.8, 6.3, 6.3, 6, 2, on), ribbon(RAIL + 1.1, RAIL + 1.1, 5.6, 6.3, 6, 2, on), ribbon(-RAIL - 0.75, -RAIL - 0.75, 0, 5.7, 6, 2, on)];
  parts[2].index.array.reverse(); parts[2].computeVertexNormals();
  parts.forEach((g, i) => { const m = new THREE.Mesh(g, gm); m.material.side = THREE.DoubleSide; m.castShadow = true; m.receiveShadow = true; scene.add(m); });
  const pg = new THREE.BoxGeometry(0.6, 5.7, 0.8); pg.translate(0, 2.85, 0);
  for (let s = GAL[0]; s <= GAL[1]; s += 7) { const p = worldAt(s, RAIL + 0.85), m = new THREE.Mesh(pg, gm); m.position.copy(p); m.rotation.y = frame(s).th; m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  for (const s of [GAL[0], GAL[1]]) { const p = worldAt(s, 0, 6.0), f = frame(s); const b = new THREE.Mesh(new THREE.BoxGeometry(2 * RAIL + 2.2, 0.9, 0.5), gm); b.position.copy(p); b.rotation.y = f.th; b.castShadow = true; scene.add(b); }
}

/* ---------- Gelände: Strassenhang, Kehren-Hang und Alpengipfel ---------- */
let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
for (let i = 0; i <= TLEN; i++) { minX = Math.min(minX, TX[i]); maxX = Math.max(maxX, TX[i]); minZ = Math.min(minZ, TZ[i]); maxZ = Math.max(maxZ, TZ[i]); }
const PAD = 1300, GX0 = minX - PAD, GZ0 = minZ - PAD, GW = maxX - minX + 2 * PAD, GD = maxZ - minZ + 2 * PAD, CELL = 10;
const NX = Math.ceil(GW / CELL), NZ = Math.ceil(GD / CELL);
const ROAD_MAX = Math.max(...TY), SNOW = ROAD_MAX + 55, TREE_MAX = ROAD_MAX - 35;
const coarse = []; for (let i = 0; i <= TLEN; i += 6) coarse.push(i);
function refine(x, z, bi) { let bd = Infinity, b = bi; for (let i = Math.max(0, bi - 7); i <= Math.min(TLEN, bi + 7); i++) { const dx = TX[i] - x, dz = TZ[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; b = i; } } return [Math.sqrt(bd), b]; }
function nearest(x, z) {
  let bd = Infinity, bi = 0;
  for (const i of coarse) { const dx = TX[i] - x, dz = TZ[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } }
  return bd < 70 * 70 ? refine(x, z, bi) : [Math.sqrt(bd), bi];
}
function nearest2(x, z) {
  const [d1, i1] = nearest(x, z); let bd = Infinity, bj = -1;
  for (const i of coarse) { if (Math.abs(i - i1) < 50) continue; const dx = TX[i] - x, dz = TZ[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bj = i; } }
  if (bj < 0 || bd > 110 * 110) return [d1, i1, 1e9, i1];
  const [d2, i2] = refine(x, z, bj); return [d1, i1, d2, i2];
}
const ridged = (x, z) => { let s = 0, a = 0.5, f = 1, n = 0; for (let o = 0; o < 5; o++) { const v = 1 - Math.abs(2 * vnoise(x * f, z * f) - 1); s += v * v * a; n += a; a *= 0.5; f *= 2.1; } return s / n; };
function groundH(x, z) {
  const [d, i, d2, j] = nearest2(x, z);
  let ry = TY[i];
  if (d2 < 110) { const w = d / (d + d2) * (1 - smooth(70, 110, d2)); ry = TY[i] * (1 - w) + TY[j] * w; }
  const r = rightOf(TH[i]), sd = (x - TX[i]) * r[0] + (z - TZ[i]) * r[1], u = UPS[i], lat = Math.max(0, d - RAIL - 2), gal = inR(i, GAL, 25);
  const up = Math.tanh(sd / 12) * u;
  const latU = 130 * (1 - Math.exp(-lat / 130)) * (0.8 + gal * 1.4), latD = 80 * (1 - Math.exp(-lat / 80)) * 0.55;
  let far = ry + (up > 0 ? latU * up : latD * up) + (fbm(x * 0.012, z * 0.012, 4) - 0.5) * 34 * smooth(14, 150, d);
  const peaks = Math.pow(ridged(x * 0.0011 + 5.3, z * 0.0011 - 2.1), 1.7) * 1500 + fbm(x * 0.003, z * 0.003, 4) * 220;
  far += smooth(170, 900, d) * peaks;
  far = Math.max(far, ry - 180);
  const base = ry - 0.6;
  return { h: base + (far - base) * smooth(RAIL + 2 - gal * 1.5, RAIL + 32 - gal * 20, d), d, ry };
}
const TH_GRID = new Float32Array((NX + 1) * (NZ + 1));
function meshH(x, z) { // exakte Höhe der Geländedreiecke (für Bäume, Felsen, Häuser)
  const gx = (x - GX0) / CELL, gz = (z - GZ0) / CELL, ix = Math.max(0, Math.min(NX - 1, Math.floor(gx))), iz = Math.max(0, Math.min(NZ - 1, Math.floor(gz))), fx = gx - ix, fz = gz - iz, W = NX + 1;
  const ha = TH_GRID[iz * W + ix], hb = TH_GRID[(iz + 1) * W + ix], hc = TH_GRID[(iz + 1) * W + ix + 1], hd = TH_GRID[iz * W + ix + 1];
  return fx + fz <= 1 ? ha + (hd - ha) * fx + (hb - ha) * fz : hc + (hb - hc) * (1 - fx) + (hd - hc) * (1 - fz);
}
let terrainObj;
const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, envMapIntensity: 0.3 });
terrainMat.onBeforeCompile = (sh) => {
  sh.uniforms.tDet = { value: detTex }; sh.uniforms.tRock = { value: rockTex };
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D tDet; uniform sampler2D tRock;")
    .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 an = abs(normalize(vWN)); an /= (an.x + an.y + an.z);
      float st = 1.0 - clamp(normalize(vWN).y, 0.0, 1.0), rockM = smoothstep(0.2, 0.42, st);
      float g1 = texture2D(tDet, vWP.xz * 0.23).r, g2 = texture2D(tDet, vWP.xz * 0.027).r, g3 = texture2D(tDet, vWP.xz * 0.0033).r;
      float rk = texture2D(tRock, vWP.xy * 0.045).r * an.z + texture2D(tRock, vWP.zy * 0.045).r * an.x + texture2D(tRock, vWP.xz * 0.045).r * an.y;
      float rk2 = texture2D(tRock, vWP.xy * 0.006).r * an.z + texture2D(tRock, vWP.zy * 0.006).r * an.x + texture2D(tRock, vWP.xz * 0.006).r * an.y;
      float det = mix(g1 * 0.55 + g2 * 0.45, rk * 0.6 + rk2 * 0.4, rockM);
      diffuseColor.rgb *= (0.3 + det * 1.4) * (0.78 + g3 * 0.44) * mix(1.0, 0.75 + rk2 * 0.5, rockM);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.12, 0.75), (1.0 - rockM) * smoothstep(0.45, 0.7, g2) * 0.6);`);
};
{
  const g = new THREE.PlaneGeometry(NX * CELL, NZ * CELL, NX, NZ); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), dist = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + GX0 + NX * CELL / 2, z = p.getZ(i) + GZ0 + NZ * CELL / 2, r = groundH(x, z);
    p.setXYZ(i, x, r.h, z); dist[i] = r.d; TH_GRID[i] = r.h;
  }
  // Strasse freilegen: das 10-m-Gitter liess in den Kehren Gelände über die Fahrbahn ragen (Auto verschwand in Gras/Erde).
  // Jeden Punkt von Fahrbahn und Bankett prüfen und die drei Ecken des Dreiecks darüber minimal absenken.
  { const W = NX + 1, ER = RAIL + 0.9;
    for (let pass = 0; pass < 6; pass++) { let ch = 0;
      for (let si = 0; si <= TLEN; si += 1) { if (si > GAL[0] - 8 && si < GAL[1] + 8) continue; const f = frame(si), rr = rightOf(f.th);
        for (let d = -ER - 0.6; d <= ER + 0.61; d += 0.75) { const ad = Math.abs(d), x = f.x + rr[0] * d, z = f.z + rr[1] * d;
          const tgt = f.y + (ad <= HW + 0.3 ? 0.03 : 0.03 - 0.28 * Math.min(1, (ad - HW - 0.3) / (ER - HW - 0.3))) - 0.3, h = meshH(x, z); if (h <= tgt) continue;
          const gx = (x - GX0) / CELL, gz = (z - GZ0) / CELL, ix = Math.max(0, Math.min(NX - 1, Math.floor(gx))), iz = Math.max(0, Math.min(NZ - 1, Math.floor(gz))), fx = gx - ix, fz = gz - iz;
          const tri = fx + fz <= 1 ? [[iz * W + ix, 1 - fx - fz], [iz * W + ix + 1, fx], [(iz + 1) * W + ix, fz]] : [[(iz + 1) * W + ix + 1, fx + fz - 1], [(iz + 1) * W + ix, 1 - fx], [iz * W + ix + 1, 1 - fz]];
          const n2 = tri.reduce((a, t) => a + t[1] * t[1], 0), e = (h - tgt) / n2 + 0.02;
          for (const [k, w] of tri) { TH_GRID[k] -= e * w; p.setY(k, TH_GRID[k]); } ch++; } }
      if (!ch) break; } }
  g.computeVertexNormals();
  const nrm = g.attributes.normal, c = new THREE.Color(), rockC = new THREE.Color(), snowC = new THREE.Color(0.9, 0.93, 0.97), alpC = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), steep = 1 - nrm.getY(i), n = vnoise(p.getX(i) * 0.05, p.getZ(i) * 0.05), n2 = vnoise(p.getX(i) * 0.008, p.getZ(i) * 0.008);
    c.setRGB(0.17 + n * 0.06 + n2 * 0.05, 0.29 + n * 0.07, 0.09 + n * 0.03);
    alpC.setRGB(0.36 + n * 0.06, 0.4 + n * 0.05, 0.22); c.lerp(alpC, smooth(TREE_MAX - 30, ROAD_MAX + 40, y) * 0.7);
    { const gx = p.getX(i), gz = p.getZ(i), gul = ridged(gx * 0.012 + y * 0.004, gz * 0.012); const v = 0.17 + gul * 0.26 + n * 0.06; rockC.setRGB(v * 1.04, v, v * 0.94); }
    const rock = smooth(0.2, 0.4, steep) + smooth(SNOW + 50, SNOW + 260, y) * 0.8;
    c.lerp(rockC, Math.min(1, rock));
    c.lerp(snowC, smooth(SNOW - 20, SNOW + 70, y + (n2 - 0.5) * 120) * (1 - smooth(0.35, 0.62, steep) * 0.9));
    if (dist[i] < HW + 3) c.setRGB(0.3, 0.29, 0.27);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const terrain = new THREE.Mesh(g, terrainMat);
  terrain.receiveShadow = true; scene.add(terrain); terrainObj = terrain;
}
// Böschung unter dem Bankett: schräg nach unten ins Gelände, mit dem Gelände-Material (Erde oben, Gras/Fels unten).
// Ohne sie sieht man von unten auf die Kehren weiter oben eine Lücke: Strasse, Autos und Leitplanken schienen über dem Hang zu schweben.
[[-RAIL - 0.9, -RAIL - 7.5], [RAIL + 0.9, RAIL + 7.5]].forEach(([a, b]) => { const g = ribbon(a, b, -0.25, -6.5, 3, 2, (s) => !inR(s, GAL, 1)), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const top = i % 2 === 0, k = vnoise(i * 0.37, 1.3); col.set(top ? [0.3, 0.29, 0.27] : [0.22 + k * 0.06, 0.27 + k * 0.05, 0.15], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(g, terrainMat); m.receiveShadow = true; scene.add(m); });
let panoMat;
/* Alpenpanorama am Horizont (ohne Nebel, eigene Luftperspektive) */
{
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, R = 6800, SEGS = 512, pos = [], col = [], idx = [];
  const far = new THREE.Color(0x8ea4bd), snow = new THREE.Color(0xdfe7f0), base = new THREE.Color(0x9fb3c8);
  for (let i = 0; i <= SEGS; i++) {
    const a = i / SEGS * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
    const hgt = 500 + Math.pow(ridged(x * 2.2 + 11, z * 2.2 + 3), 1.4) * 1900 + vnoise(a * 30, 1) * 120;
    pos.push(cx + x * R, -200, cz + z * R, cx + x * R, hgt, cz + z * R);
    const sn = smooth(1300, 1700, hgt); const top = far.clone().lerp(snow, sn * 0.85);
    col.push(base.r, base.g, base.b, top.r, top.g, top.b);
    if (i) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  panoMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }); scene.add(new THREE.Mesh(g, panoMat));
}
/* Wald: Fichten aus mehreren hängenden Astetagen, Felsen, Chalets, Schilder */
const mkSpruce = (tiers, seg, hs, sp) => {
  // Fichte: viele dünne, hängende Astetagen mit gezackten Zweigspitzen, innen dunkel (Eigenschatten), oben heller – wirkt aus der Nähe wie echte Nadelbäume
  const parts = [];
  for (let t = 0; t < tiers; t++) {
    const f = t / tiers, y0 = 0.1 + f * 0.82, rad = Math.pow(1 - f, 0.92) * 0.4 + 0.025, hgt = (0.09 + (1 - f) * 0.05) * 16 / tiers * (tiers > 10 ? 1 : 0.75);
    const c = new THREE.ConeGeometry(rad, hgt, seg, hs, true); c.translate(0, y0 + hgt / 2, 0);
    const p = c.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), lowR = y < y0 + 0.01;
      if (lowR || y < y0 + hgt * 0.55) { const spike = 0.72 + 0.28 * Math.abs(Math.sin(a * sp + t * 1.7)) + (Math.random() - 0.5) * 0.18, k = lowR ? spike : 0.9 + (spike - 0.9) * 0.4; p.setX(i, x * k); p.setZ(i, z * k); if (lowR) p.setY(i, y - 0.035 - 0.035 * Math.random() - 0.02 * (1 - f)); } }
    parts.push(c.toNonIndexed());
  }
  const tip = new THREE.ConeGeometry(0.03, 0.12, 6, 1, true); tip.translate(0, 1.0, 0); parts.push(tip.toNonIndexed());
  const trunk = new THREE.CylinderGeometry(0.016, 0.04, 0.4, 7, 1, true); trunk.translate(0, 0.14, 0); parts.push(trunk.toNonIndexed());
  parts.forEach((g, k) => { const n = g.attributes.position.count, cl = new Float32Array(n * 3), tr = k === parts.length - 1;
    for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i), x = g.attributes.position.getX(i), z = g.attributes.position.getZ(i), rr = Math.hypot(x, z), maxR = Math.pow(Math.max(0, 1 - (y - 0.1) / 0.82), 0.92) * 0.4 + 0.025;
      const ao = 0.35 + 0.65 * Math.min(1, rr / maxR), v = (0.42 + y * 0.6) * ao; cl[i * 3] = tr ? 0.32 : v; cl[i * 3 + 1] = tr ? 0.22 : v; cl[i * 3 + 2] = tr ? 0.16 : v; }
    g.setAttribute("color", new THREE.BufferAttribute(cl, 3)); g.deleteAttribute("uv"); });
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
};
const spruceGeo = mkSpruce(13, 12, 2, 6).scale(0.84, 1, 0.84), spruceFar = mkSpruce(5, 7, 1, 3.5);
/* Zweige der nahen Fichten: hängende Nadelzweig-Karten (gemalte Nadeln mit Durchsicht) ragen über den Kegel hinaus – keine glatten Kegelkanten mehr */
const frondTex = canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = "round";
  const twig = (x0, y0, x1, y1, n, len, wd) => { const a = Math.atan2(y1 - y0, x1 - x0);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, L = len * (1 - t * 0.5) * (0.75 + Math.random() * 0.5);
      for (const sd of [-1, 1]) { const b = a + sd * (0.6 + Math.random() * 0.5) + 0.35, v = pass ? 95 + Math.random() * 80 | 0 : 40 + Math.random() * 30 | 0; g.strokeStyle = `rgb(${v * 0.5 | 0},${v},${v * 0.55 | 0})`; g.lineWidth = pass ? 2.2 + Math.random() * 1.2 : 4.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * L, y + Math.sin(b) * L); g.stroke(); } }
    g.strokeStyle = "rgb(62,46,32)"; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  for (let i = 0; i < 8; i++) { const y = h * (0.9 - i * 0.1), sd = i % 2 ? 1 : -1, L = (1 - i / 9) * w * 0.36; twig(w / 2, y, w / 2 + sd * L, y - L * 0.5, 14, 22, 2); }
  twig(w / 2, h, w / 2, 8, 40, 30, 3.5);
});
frondTex.wrapS = frondTex.wrapT = THREE.ClampToEdgeWrapping;
const frondGeo = (() => { const pos = [], uv = [], col = [], T = 9;
  for (let t = 0; t < T; t++) { const f = t / T, y0 = 0.14 + f * 0.76, rad = Math.pow(1 - f, 0.92) * 0.4 + 0.03, n = Math.max(4, Math.round(8 - f * 4));
    for (let i = 0; i < n; i++) { const a = (i + (t % 2) * 0.5) / n * 6.283 + Math.random() * 0.4, ca = Math.cos(a), sa = Math.sin(a), L = rad * (1.3 + Math.random() * 0.25), W = Math.max(0.06, rad * 0.75), dr = 0.06 + Math.random() * 0.05;
      const P0 = [0, y0 + 0.05, 0], P1 = [ca * L * 0.55, y0 + 0.02, sa * L * 0.55], P2 = [ca * L, y0 - dr, sa * L], px = -sa * W / 2, pz = ca * W / 2;
      const row = (P, v, k) => [[P[0] - px * k, P[1], P[2] - pz * k, 0, v], [P[0] + px * k, P[1], P[2] + pz * k, 1, v]], r0 = row(P0, 0, 0.35), r1 = row(P1, 0.55, 1), r2 = row(P2, 1, 0.8);
      for (const [A, B] of [[r0, r1], [r1, r2]]) for (const q of [A[0], B[0], B[1], A[0], B[1], A[1]]) { pos.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); const c = (0.75 + y0 * 0.7) * (0.6 + 0.7 * q[4]); col.push(c, c * 1.05, c * 0.9); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) { const x = pos[i * 3], z = pos[i * 3 + 2], l = Math.hypot(x, z) || 1; nn.setXYZ(i, x / l * 0.6, 0.8, z / l * 0.6); } // Normalen nach aussen-oben: Zweige leuchten weich wie Nadelkleid statt flach
  return g; })();
/* Bäume in 100-m-Kacheln: nahe Kacheln detailliert mit Schatten, alles weiter weg in einem einzigen billigen Instanz-Mesh ohne Schatten */
const TREE_R = 170, treeCells = [];
function treeLOD(cp) { for (const c of treeCells) { const d = Math.hypot(c.x - cp.x, c.z - cp.z); c.m.visible = d < TREE_R + 75; if (c.f) c.f.visible = d < 125; } } // Nadelzweige nur in den nächsten Kacheln
{
  const N = 4200, treeMat = (far) => { const fm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.2, side: THREE.DoubleSide });
  fm.onBeforeCompile = (sh) => {
    sh.uniforms.tDet = { value: detTex };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float dc = distance(ip.xz, cameraPosition.xz); if (" + (far ? "dc < " : "dc > ") + TREE_R.toFixed(1) + ") transformed *= 0.0; }\nvWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; uniform sampler2D tDet;").replace("#include <color_fragment>", "#include <color_fragment>\n float nd = texture2D(tDet, vWP.xy * 0.7).r * 0.5 + texture2D(tDet, vWP.zy * 0.7 + 0.3).r * 0.5; diffuseColor.rgb *= 0.35 + nd * 1.3;");
  }; fm.customProgramCacheKey = () => "tree" + far; return fm; };
  const frondMat = treeMat(false); frondMat.map = frondTex; frondMat.alphaTest = 0.42; frondMat.customProgramCacheKey = () => "frond";
  const A = new THREE.InstancedMesh(spruceFar, treeMat(true), N), nearMat = treeMat(false), cellM = new Map();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), c = new THREE.Color();
  let k = 0, tries = 0;
  while (k < N && tries < N * 8) {
    tries++;
    const near = rnd() < 0.6, s = rnd() * TLEN, side = rnd() < 0.5 ? -1 : 1, off = near ? RAIL + 7 + rnd() * 80 : RAIL + 25 + rnd() * 700;
    const p = worldAt(s, side * off), r = groundH(p.x, p.z);
    if (r.d < RAIL + 6 || r.h > TREE_MAX + (fbm(p.x * 0.01, p.z * 0.01, 2) - 0.5) * 60 || (s > GAL[0] - 10 && s < GAL[1] + 10 && r.d < 20)) continue;
    const g2 = groundH(p.x + 3, p.z), g3 = groundH(p.x, p.z + 3); if (Math.abs(g2.h - r.h) > 3.2 || Math.abs(g3.h - r.h) > 3.2) continue; // nicht in Felswände
    const hgt = 11 + rnd() * 16, rad = hgt * (0.5 + rnd() * 0.16); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28);
    ps.set(p.x, meshH(p.x, p.z) - 0.3, p.z); sc.set(rad, hgt, rad); m.compose(ps, q, sc); A.setMatrixAt(k, m);
    c.setHSL(0.37 + rnd() * 0.06, 0.3 + rnd() * 0.14, 0.1 + rnd() * 0.05); A.setColorAt(k, c);
    const ck = Math.floor(p.x / 100) + "," + Math.floor(p.z / 100); if (!cellM.has(ck)) cellM.set(ck, []); cellM.get(ck).push([m.clone(), c.clone()]);
    k++;
  }
  A.count = k; A.receiveShadow = true; A.frustumCulled = false; scene.add(A);
  for (const [ck, L] of cellM) { const M = new THREE.InstancedMesh(spruceGeo, nearMat, L.length); L.forEach(([mm, cc], i) => { M.setMatrixAt(i, mm); M.setColorAt(i, cc); });
    M.castShadow = true; M.receiveShadow = true; M.computeBoundingSphere(); M.visible = false; const [cx, cz] = ck.split(",").map(Number); const TC = { m: M, x: cx * 100 + 50, z: cz * 100 + 50 }; treeCells.push(TC); scene.add(M);
    const F = TC.f = new THREE.InstancedMesh(frondGeo, frondMat, L.length); F.instanceMatrix = M.instanceMatrix; F.instanceColor = M.instanceColor; F.receiveShadow = true; F.boundingSphere = M.boundingSphere; F.visible = false; M.add(F); F.matrixAutoUpdate = false; F.visible = true; }
  let rg = new THREE.IcosahedronGeometry(1, 3); rg.deleteAttribute("normal"); rg.deleteAttribute("uv"); rg = mergeVertices(rg); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); // Findling: abgeflachte Seiten (Bruchflächen) + feine Verwitterung
      let k2 = 0.82 + fbm(x * 1.3 + 9, y * 1.3 + z * 1.1, 4) * 0.42; for (const [a, b, c, o] of [[0.8, 0.2, 0.5, 0.78], [-0.5, 0.3, -0.8, 0.8], [0.1, -0.2, 0.95, 0.84]]) { const dp = (x * a + y * b + z * c) * k2; if (dp > o) k2 *= o / dp; }
      p.setXYZ(i, x * k2, Math.max(-0.35, y * k2 * 0.72), z * k2); } rg.computeVertexNormals(); }
  const rmat = new THREE.MeshStandardMaterial({ color: 0x8c8781, roughness: 0.93, envMapIntensity: 0.35 });
  rmat.onBeforeCompile = terrainMat.onBeforeCompile;
  const R = new THREE.InstancedMesh(rg, rmat, 420);
  let j = 0;
  for (let i = 0; i < 2400 && j < 420; i++) {
    const s = rnd() * TLEN, side = rnd() < 0.5 ? -1 : 1, p = worldAt(s, side * (RAIL + 2.5 + rnd() * 26)), r = groundH(p.x, p.z);
    if (r.d < RAIL + 2 || Math.abs(groundH(p.x + 2, p.z).h - r.h) > 1.2 || Math.abs(groundH(p.x, p.z + 2).h - r.h) > 1.2) continue;
    const z = 0.5 + rnd() * 1.8; q.setFromEuler(new THREE.Euler(rnd(), rnd() * 6, rnd())); ps.set(p.x, meshH(p.x, p.z) - z * 0.15, p.z); sc.set(z * (1 + rnd()), z, z * (1 + rnd() * 0.6)); m.compose(ps, q, sc); R.setMatrixAt(j, m);
    c.setRGB(0.95 + rnd() * 0.1, 0.95 + rnd() * 0.08, 0.95); R.setColorAt(j++, c);
  }
  R.count = j; R.castShadow = true; R.receiveShadow = true; scene.add(R);
}
const winMat = new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.2, metalness: 0.4, emissive: 0xffa94d, emissiveIntensity: 0 });
function chalet(s, side) {
  const f = frame(s), p = worldAt(s, side * (RAIL + 14)), gh = meshH(p.x, p.z), g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.85 }), stone = new THREE.MeshStandardMaterial({ color: 0xbfb8ad, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(10, 2.6, 8), stone); base.position.y = 1.3;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(10, 3.2, 8), wood); upper.position.y = 4.2;
  const rs = new THREE.Shape(); rs.moveTo(-6.4, 0); rs.lineTo(0, 3.6); rs.lineTo(6.4, 0); rs.lineTo(-6.4, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 10, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x3e2a1e, roughness: 0.8 })); roof.position.set(0, 5.8, -5); roof.rotation.y = 0;
  const snow = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 10, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.6 })); snow.scale.set(0.98, 0.25, 1); snow.position.set(0, 6.6, -5);
  g.add(base, upper, roof);
  for (const x of [-3, 0, 3]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.1), winMat); w.position.set(x, 4.3, 4.02); const fl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.4), new THREE.MeshStandardMaterial({ color: 0xc8323a })); fl.position.set(x, 3.55, 4.15); g.add(w, fl); }
  g.position.set(p.x, gh, p.z); g.rotation.y = f.th + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
}
[300, 760, 1105, 2290, 2700].forEach((s, i) => chalet(s, -Math.sign(upAt(s)) || 1));
const chevTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, w, h); g.strokeStyle = "#111"; g.lineWidth = 10; for (let i = 0; i < 4; i++) { const x = 30 + i * 60; g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 26, h / 2); g.lineTo(x, h - 10); g.stroke(); } });
{
  let s0 = 0;
  for (const [len, deg] of PLAN) {
    if (Math.abs(deg) >= 60) for (let k = 0; k < 4; k++) {
      const s = s0 + len * (0.25 + k * 0.15), side = deg > 0 ? -1 : 1, f = frame(s), p = worldAt(s, side * (RAIL + 0.5), 0);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: chevTex, roughness: 0.5, side: THREE.DoubleSide }));
      if (deg < 0) sign.scale.x = -1;
      sign.position.set(p.x, p.y + 1.1, p.z); sign.rotation.y = f.th + Math.PI;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), railMat); post.position.set(p.x, p.y + 0.5, p.z);
      scene.add(sign, post);
    }
    s0 += len;
  }
}
function gantry(s, label) {
  const f = frame(s), g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x20262d, metalness: 0.6, roughness: 0.4 });
  for (const d of [-RAIL - 0.6, RAIL + 0.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6, 0.35), mat); p.position.set(-d, 3, 0); g.add(p); }
  const tex = canvasTex(1024, 128, (c, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#111" : "#fff"; c.fillRect(i * w / 32, j * h / 4, w / 32, h / 4); } c.fillStyle = "#0b6d7a"; c.fillRect(w * 0.3, 0, w * 0.4, h); c.fillStyle = "#fff"; c.font = "bold 84px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 4); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2 * RAIL + 1.6, 1.1, 0.2), [mat, mat, mat, mat, new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })]);
  b.position.y = 5.6; g.add(b);
  g.position.set(f.x, f.y, f.z); g.rotation.y = f.th; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
gantry(S_START + 6, "START"); gantry(S_END, "ZIEL");

/* ---------- Kino-Look: Stimmungen, nasse Spiegelstrasse, Laternen mit Lichtkegeln, Gras, Regen ----------
   Alles prozedural. Vier Stimmungen: Tag, Abendsonne, Regen, Regennacht. Qualität Q: 3 = PC, 2 = Handy, 1 = ohne Spiegelung, 0 = ohne Nachbearbeitung. */
const TOUCH = matchMedia("(pointer:coarse)").matches;
let Q = TOUCH ? 2 : 3;
{ const m = /[?&]q=([0-3])/.exec(location.search); let sv = null; try { sv = sessionStorage.getItem("evc24-rq"); } catch (e) {} if (m) Q = +m[1]; else if (sv !== null && sv !== "") Q = Math.min(Q, +sv); if (!renderer.capabilities.isWebGL2) Q = 0; }
THREE.ShaderChunk.opaque_fragment += "\n gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(14.0));"; // einzelne extrem helle Bildpunkte kappen, sonst entstehen eckige Lichtflecken
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), COL = (h) => new THREE.Color(h);
const KU = { uT: { value: 0 }, uWet: { value: 0 }, uDrops: { value: 0 }, uLamp: { value: 0 }, uPs: { value: 0 }, uLampC: { value: COL(0xffb566) }, uHasR: { value: 0 }, tRefl: { value: null }, uRM: { value: new THREE.Matrix4() }, uPn: { value: V3(0, 1, 0) }, uP0: { value: V3(0, 0, 0) }, uRain: { value: 0 }, uCam: { value: V3(0, 0, 0) }, uVel: { value: V3(0, 0, 0) }, uCone: { value: 0 } };
const LAMP_D = 36, LAMP_H = 6.3;
const MOODS = {
  tag: { n: "☀️ Tag", exp: 0.6, sun: 4.2, sunC: 0xfff1dc, el: 24, hemi: 0.35, fog: 0xb3c4d6, near: 700, far: 5600, pan: 0xffffff, wet: 0, lamp: 0, dome: null, env: 1, g: { sat: 1.1, con: 1.05, lift: [0, 0.004, 0.012], gain: [1.03, 1.0, 0.96], vig: 0.34, bloom: 0.24, th: 0.92, rays: 0.1 } },
  abend: { n: "🌅 Abendsonne", exp: 0.6, sun: 4.6, sunC: 0xffa35c, el: 9, hemi: 0.4, fog: 0xd3a88b, near: 260, far: 4600, pan: 0xf0b896, wet: 0, lamp: 0.35, dome: null, env: 0.9, g: { sat: 1.1, con: 1.06, lift: [0, 0.008, 0.026], gain: [1.08, 1.0, 0.9], vig: 0.5, bloom: 0.32, th: 0.9, rays: 0.3 } },
  regen: { n: "🌧️ Regen", exp: 0.92, sun: 0.7, sunC: 0xdfe8f2, el: 50, hemi: 1.1, fog: 0x7d8993, near: 20, far: 2600, pan: 0x7d8790, wet: 1, lamp: 0.55, dome: [0x76838e, 0x98a4ad, 0x000000, 0], env: 0.8, g: { sat: 0.92, con: 1.1, lift: [0, 0.01, 0.02], gain: [0.96, 1.0, 1.03], vig: 0.6, bloom: 0.4, th: 0.95, rays: 0 } },
  nacht: { n: "🌙 Regennacht", exp: 1.2, sun: 0.5, sunC: 0x9db8e8, el: 42, hemi: 0.42, fog: 0x15181f, near: 20, far: 1100, pan: 0x18202c, wet: 1, lamp: 1, dome: [0x04060c, 0x1b222e, 0x3a2714, 1], env: 0.9, g: { sat: 1.1, con: 1.14, lift: [0, 0.008, 0.012], gain: [1.06, 1.0, 0.9], vig: 0.75, bloom: 0.5, th: 0.8, rays: 0 } }
};
let mood = "nacht"; try { const m = localStorage.getItem("evc24-mood"); if (MOODS[m]) mood = m; } catch (e) {}
{ const m = /[?&]mood=(\w+)/.exec(location.search); if (m && MOODS[m[1]]) mood = m[1]; }

/* PBR: Normalenkarte aus der Helligkeit einer Textur (Risse und Fugen liegen tiefer) */
function normalFrom(tex, k) {
  const src = tex.image, w = src.width, h = src.height, d = src.getContext("2d").getImageData(0, 0, w, h).data;
  return canvasTex(w, h, (g) => { const im = g.createImageData(w, h), o = im.data, L = (x, y) => d[(((y + h) % h) * w + (x + w) % w) * 4 + 1] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (L(x - 1, y) - L(x + 1, y)) * k, ny = (L(x, y + 1) - L(x, y - 1)) * k, l = 1 / Math.hypot(nx, ny, 1), i = (y * w + x) * 4; o[i] = (nx * l * 0.5 + 0.5) * 255; o[i + 1] = (ny * l * 0.5 + 0.5) * 255; o[i + 2] = (l * 0.5 + 0.5) * 255; o[i + 3] = 255; }
    g.putImageData(im, 0, 0); }, true, true);
}
const nScale = (v) => new THREE.Vector2(v, v);
roadMat.color.setScalar(1.5); roadMat.normalMap = normalFrom(roadTex, 1.6); roadMat.normalScale = nScale(0.8);
wallMat.normalMap = normalFrom(stoneTex, 2.6); wallMat.normalScale = nScale(0.6);
vergeMat.normalMap = normalFrom(gravelTex, 2.4);
{ const cn = normalFrom(concreteTex, 1.4); wallCap.normalMap = cn; galMat.normalMap = cn; }

/* Nässe, Laternenlicht und Spiegelung für Oberflächen entlang der Strecke. vs = Meter pro Textur-Wiederholung in Fahrtrichtung */
function wetMat(mat, vs, kind) {
  mat.onBeforeCompile = (sh) => {
    for (const k of ["uT", "uWet", "uLamp", "uPs", "uLampC", "uHasR", "tRefl", "uRM", "uPn", "uP0", "uRain"]) sh.uniforms[k] = KU[k];
    sh.uniforms.tDet = { value: detTex };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vKW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvKW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vKW; uniform float uT, uWet, uLamp, uPs, uHasR, uRain; uniform vec3 uLampC, uPn, uP0; uniform sampler2D tRefl, tDet; uniform mat4 uRM;
      float kPud; vec2 kRip;
      float kH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 kRing(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - 0.5; float r = kH(c), a = fract(t + r); f += (vec2(kH(c + 3.1), kH(c + 7.7)) - 0.5) * 0.4; float d = length(f), w = (d - a * 0.42) * 26.0; return f / max(d, 0.001) * sin(w) * exp(-w * w * 0.12) * (1.0 - a); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      { float a = texture2D(tDet, vKW.xz * 0.021).r, b = texture2D(tDet, vKW.zx * 0.0067 + 0.3).r;
        kPud = ${kind === "road" ? "smoothstep(0.47, 0.56, a * 0.55 + b * 0.45)" : "0.0"} * uWet; kRip = vec2(0.0);
        diffuseColor.rgb *= mix(1.0, mix(0.6, 0.36, kPud), uWet); }`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, mix(${kind === "road" ? "0.34" : "0.5"}, 0.07, kPud), uWet);`)
      .replace("#include <normal_fragment_maps>", `vec3 kGeoN = normal;
      #include <normal_fragment_maps>
      normal = normalize(mix(normal, kGeoN, max(kPud * 0.92, uWet * 0.35)));` + (kind === "road" ? `
      if (uRain > 0.0) { float kd = distance(vKW, cameraPosition); if (kd < 30.0) { kRip = (kRing(vKW.xz * 2.3, uT * 1.3) + kRing(vKW.zx * 3.1 + 5.0, uT * 1.7)) * uRain * (1.0 - kd / 30.0) * (0.25 + 0.75 * kPud); normal = normalize(normal + (viewMatrix * vec4(kRip.x, 0.0, kRip.y, 0.0)).xyz * 0.28); } }` : ""))
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      { float ks = vMapUv.y * ${vs.toFixed(2)}, kl = (floor(ks / ${LAMP_D.toFixed(1)}) + 0.5) * ${LAMP_D.toFixed(1)}, kd = ks - kl, kn = 1.0 - smoothstep(20.0, ${LAMP_D.toFixed(1)}, abs(kl - uPs));
        float q = ${(LAMP_H * LAMP_H).toFixed(1)} / (${(LAMP_H * LAMP_H).toFixed(1)} + kd * kd); reflectedLight.directDiffuse += BRDF_Lambert(material.diffuseColor) * uLampC * uLamp * 6.0 * q * q * (1.0 - kn); reflectedLight.directSpecular *= 1.0 - 0.7 * uWet; }`)
      .replace("#include <opaque_fragment>", (kind === "road" ? `if (uHasR > 0.0) {
        float off = dot(vKW - uP0, uPn); vec4 pc = uRM * vec4(vKW - uPn * off, 1.0); vec2 ru = pc.xy / pc.w;
        vec3 kv = normalize(cameraPosition - vKW); float fr = pow(1.0 - clamp(dot(kv, uPn), 0.0, 1.0), 4.0), kd = distance(vKW, cameraPosition);
        float g = texture2D(tDet, vKW.xz * 0.9).r - 0.5, sp = mix(0.018, 0.004, kPud);
        ru += kRip * 0.02 + vec2(g * 0.012, 0.0) * (1.0 - kPud * 0.8) + vec2(sin(vKW.x * 3.0 + uT * 2.0), 0.0) * 0.0015;
        float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; vec3 rc = vec3(0.0);
        for (int i = 0; i < 7; i++) { float o = (float(i) - 3.0 + j) * sp; rc += min(texture2D(tRefl, clamp(ru + vec2(o * 0.12, o), 0.002, 0.998)).rgb, vec3(12.0)); }
        float k = uHasR * uWet * mix(0.26 + 0.64 * fr, 0.46 + 0.54 * fr, kPud) * (1.0 - smoothstep(2.0, 7.0, abs(off)));
        outgoingLight = mix(outgoingLight, rc / 7.0, clamp(k, 0.0, 1.0)); }
      ` : "") + "#include <opaque_fragment>");
  };
  mat.customProgramCacheKey = () => "wet" + kind + vs; mat.needsUpdate = true;
}
wetMat(roadMat, 12.5, "road"); wetMat(vergeMat, 3, "verge");

/* Regentropfen auf dem Lack (im Körper-Koordinatensystem, wandern nicht mit) */
function dropPaint(mat) {
  mat.onBeforeCompile = (sh) => { sh.uniforms.uDrops = KU.uDrops;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = transformed;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP; uniform float uDrops;\nfloat dH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }")
      .replace("#include <clearcoat_normal_fragment_maps>", `#include <clearcoat_normal_fragment_maps>
      #ifdef USE_CLEARCOAT
      if (uDrops > 0.0) { float fd = 1.0 - smoothstep(5.0, 11.0, length(vViewPosition)); if (fd > 0.0) for (int i = 0; i < 2; i++) { vec3 q = vOP * (i == 0 ? 46.0 : 83.0), c = floor(q), f = fract(q) - 0.5; float h = dH(c); if (h > 0.62) { f += (vec3(dH(c + 1.0), dH(c + 2.0), dH(c + 3.0)) - 0.5) * 0.5; float r = 0.16 + 0.2 * fract(h * 17.0), l = length(f); if (l < r) clearcoatNormal = normalize(clearcoatNormal + (viewMatrix * vec4(f / r, 0.0)).xyz * uDrops * fd * 0.75); } } }
      #endif`);
  };
  mat.customProgramCacheKey = () => "drops";
}

/* Himmel für Regen und Nacht: Wolkendecke, Horizontschein, Sterne in den Lücken */
const DU = { uTop: { value: COL(0) }, uHor: { value: COL(0) }, uGlow: { value: COL(0) }, uStar: { value: 0 } };
const domeMat = new THREE.ShaderMaterial({ uniforms: DU, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `varying vec3 vD; uniform vec3 uTop, uHor, uGlow; uniform float uStar;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec3 d = normalize(vD); float e = max(d.y, 0.0); vec2 p = d.xz / (e + 0.12) * 1.4; float c = n(p) * 0.5 + n(p * 2.1 + 3.0) * 0.3 + n(p * 4.7) * 0.2;
      vec3 col = mix(uHor, uTop, pow(e, 0.45)); col *= 0.72 + c * 0.6; col += uGlow * exp(-e * 9.0) * (0.5 + 0.5 * c);
      float s = step(0.9975, h(floor(d.xz / (e + 0.3) * 160.0))) * smoothstep(0.42, 0.25, c) * smoothstep(0.1, 0.3, e); gl_FragColor = vec4(col + s * uStar * 0.7, 1.0); }` });
const dome = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 20), domeMat); dome.frustumCulled = false; dome.renderOrder = -5; scene.add(dome);
const dome2 = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 20), domeMat); envScene.add(dome2);
const envLamps = new THREE.Group(); // Lichtkanten im Lack bei Nacht
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, 2, 90), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.6, 2.6), fog: false })); m.position.set((i % 2 ? 1 : -1) * 90, 95 + (i % 3) * 14, -300 + i * 100); envLamps.add(m); }
envScene.add(envLamps);

/* Laternen: ein Mast-Modell, vielfach instanziert; Lichtkegel und Lichthof als eigene Instanzen */
const lamps = [], coneMat = new THREE.ShaderMaterial({ uniforms: { uCone: KU.uCone, uC: KU.uLampC }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: "varying float vH; varying vec3 vN, vV; varying float vD; void main(){ vH = uv.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vV = cameraPosition - w.xyz; vD = length(vV); gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: "varying float vH; varying vec3 vN, vV; varying float vD; uniform float uCone; uniform vec3 uC; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2) * pow(vH, 1.7) * smoothstep(1.5, 9.0, vD) * exp(-vD * 0.006); gl_FragColor = vec4(uC * a * uCone * 0.7, 1.0); }" });
const haloMat = new THREE.ShaderMaterial({ uniforms: { uCone: KU.uCone, uC: KU.uLampC }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec2 vP; varying float vD; void main(){ vP = position.xy; vec4 c = viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vD = -c.z; c.xy += position.xy * 5.5; c.z += 0.6; gl_Position = projectionMatrix * c; }",
  fragmentShader: "varying vec2 vP; varying float vD; uniform float uCone; uniform vec3 uC; void main(){ float r = length(vP); float a = pow(max(0.0, 1.0 - r), 2.6) * 0.85 + exp(-r * r * 260.0) * 5.0; gl_FragColor = vec4(uC * a * uCone * smoothstep(1.0, 12.0, vD) * exp(-vD * 0.0035), 1.0); }" });
const lampHead = new THREE.MeshStandardMaterial({ color: 0xfff2dc, emissive: 0xffc27a, emissiveIntensity: 0 });
let lampPole, lampBulb, lampCone, lampHalo;
{
  for (let s = LAMP_D / 2; s < TLEN; s += LAMP_D) { const sg = isWall(s, 1) ? -1 : isWall(s, -1) ? 1 : Math.round(s / LAMP_D) % 2 ? 1 : -1, gal = s > GAL[0] && s < GAL[1]; lamps.push({ s, sg, gal, p: worldAt(s, gal ? 0 : sg * 3.1, gal ? 5.4 : LAMP_H) }); }
  const L = lamps.filter((l) => !l.gal), a = new THREE.CylinderGeometry(0.06, 0.1, LAMP_H + 0.9, 8); a.translate(0, (LAMP_H - 0.5) / 2, 0);
  const len = RAIL + 0.5 - 3.1, arm = new THREE.CylinderGeometry(0.045, 0.055, len + 0.1, 6); arm.rotateZ(Math.PI / 2); arm.translate(-len / 2, LAMP_H + 0.2, 0);
  const hd = new THREE.BoxGeometry(0.75, 0.1, 0.26); hd.translate(-len, LAMP_H + 0.17, 0); const bb = new THREE.BoxGeometry(0.62, 0.03, 0.2); bb.translate(-len, LAMP_H + 0.1, 0);
  const cg = new THREE.CylinderGeometry(0.22, 3.5, LAMP_H, 72, 1, true); cg.translate(0, -LAMP_H / 2, 0);
  lampPole = new THREE.InstancedMesh(mergeGeometries([a, arm, hd]), new THREE.MeshStandardMaterial({ color: 0x2a2f35, metalness: 0.7, roughness: 0.45 }), L.length);
  lampBulb = new THREE.InstancedMesh(bb, lampHead, L.length); lampCone = new THREE.InstancedMesh(cg, coneMat, L.length); lampHalo = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), haloMat, lamps.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V3(1, 1, 1), up = V3(0, 1, 0);
  L.forEach((l, i) => { const f = frame(l.s), base = worldAt(l.s, l.sg * (RAIL + 0.5), 0); q.setFromAxisAngle(up, f.th + (l.sg > 0 ? Math.PI : 0)); m.compose(base, q, one); lampPole.setMatrixAt(i, m); lampBulb.setMatrixAt(i, m); m.compose(l.p, q, one); lampCone.setMatrixAt(i, m); });
  lamps.forEach((l, i) => { m.compose(l.p, q.identity(), one); lampHalo.setMatrixAt(i, m); });
  lampPole.castShadow = true; [lampPole, lampBulb, lampCone, lampHalo].forEach((o) => { o.frustumCulled = false; scene.add(o); }); lampCone.renderOrder = 4; lampHalo.renderOrder = 5;
  // Leuchtröhren an der Galeriedecke
  const tb = new THREE.BoxGeometry(0.22, 0.08, 2.6), n = Math.floor((GAL[1] - GAL[0] - 8) / 12) + 1, T = new THREE.InstancedMesh(tb, lampHead, n); for (let i = 0; i < n; i++) { const s = GAL[0] + 4 + i * 12; q.setFromAxisAngle(up, frame(s).th); m.compose(worldAt(s, 0, 5.5), q, one); T.setMatrixAt(i, m); } T.frustumCulled = false; scene.add(T);
}
/* Reflektoren an den Leitpfosten und Leitplanken: leuchten im Scheinwerferlicht */
const reflMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
{ const L = []; for (let s = 9; s < TLEN; s += 12) for (const sg of [-1, 1]) L.push([s, sg]); const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.13), reflMat, L.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V3(1, 1, 1);
  L.forEach(([s, sg], i) => { q.setFromAxisAngle(V3(0, 1, 0), frame(s).th + Math.PI); m.compose(worldAt(s, sg * (RAIL - 0.09), isWall(s, sg) ? 0.65 : 0.86), q, one); M.setMatrixAt(i, m); M.setColorAt(i, sg > 0 ? COL(0xffb14a) : COL(0xffffff)); }); M.frustumCulled = false; scene.add(M); }
/* Zwei echte Lichter wandern mit den nächsten Laternen mit (beleuchten Auto und Umgebung), dazu das Scheinwerferlicht */
const lampL = [0, 1].map(() => { const l = new THREE.PointLight(0xffb566, 0, 34, 2); scene.add(l); return l; });
const headL = new THREE.SpotLight(0xeaf2ff, 0, 130, 0.52, 1, 1.15); scene.add(headL, headL.target);
const beamMat = coneMat.clone(); beamMat.uniforms = { uCone: { value: 0 }, uC: { value: COL(0xcfe0ff) } };
const beam = (() => { const g = new THREE.CylinderGeometry(0.1, 2.6, 17, 24, 1, true); g.translate(0, -8.5, 0); g.rotateX(-Math.PI / 2); const M = new THREE.InstancedMesh(g, beamMat, 2); M.frustumCulled = false; M.renderOrder = 4; scene.add(M); return M; })();
const aiGF = new THREE.SpriteMaterial({ map: glowTex("rgba(235,243,255,0.95)"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }), aiGR = new THREE.SpriteMaterial({ map: glowTex("rgba(255,30,30,0.9)"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
function carGlow(o) { const S = o.userData.S; if (!S) return; for (const sx of [-1, 1]) { const a = new THREE.Sprite(aiGF); a.scale.set(1.3, 1.3, 1); a.position.set(sx * S.W * 0.34, S.b - 0.18, S.L / 2 + 0.3); const b = new THREE.Sprite(aiGR); b.scale.set(1.1, 1.1, 1); b.position.set(sx * S.W * 0.36, S.b - 0.14, -S.L / 2 - 0.25); o.add(a, b); (o.userData.gl || (o.userData.gl = [])).push(a, b); } }

/* Gras und Bergblumen am Strassenrand: Büschel-Instanzen in Kacheln, mit Wind, nur in Kameranähe sichtbar */
const grassCells = [];
{
  const pos = [], col = [], nor = [], B = 8;
  for (let i = 0; i < B; i++) { const a = i * 2.4, r = 0.05 + 0.2 * ((i * 0.618) % 1), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.55 + 0.45 * ((i * 0.37) % 1), w = 0.022, lx = Math.cos(a) * 0.16, lz = Math.sin(a) * 0.16, px = -Math.sin(a) * w, pz = Math.cos(a) * w, mx = x + lx * 0.35, mz = z + lz * 0.35;
    pos.push(x - px, 0, z - pz, x + px, 0, z + pz, mx + px * 0.7, h * 0.6, mz + pz * 0.7, x - px, 0, z - pz, mx + px * 0.7, h * 0.6, mz + pz * 0.7, mx - px * 0.7, h * 0.6, mz - pz * 0.7, mx - px * 0.7, h * 0.6, mz - pz * 0.7, mx + px * 0.7, h * 0.6, mz + pz * 0.7, x + lx, h, z + lz);
    for (const v of [0.35, 0.35, 0.8, 0.35, 0.8, 0.8, 0.8, 0.8, 1.25]) { col.push(v, v, v); nor.push(0, 1, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  gm.onBeforeCompile = (sh) => { sh.uniforms.uT = KU.uT; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec3 ip = instanceMatrix[3].xyz; float w = position.y * position.y; transformed.x += sin(uT * 2.1 + ip.x * 0.4 + ip.z * 0.3) * 0.13 * w; transformed.z += cos(uT * 1.7 + ip.z * 0.5) * 0.08 * w; transformed *= 1.0 - smoothstep(60.0, 95.0, distance(ip.xz, cameraPosition.xz)); }")
    .replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);"); sh.fragmentShader = sh.fragmentShader.replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection = 1.0;").replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;"); };
  const N = TOUCH ? 14000 : 36000, cells = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V3(1, 1, 1), up = V3(0, 1, 0), c = new THREE.Color();
  let sd = 99; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; return (sd >>> 0) / 4294967296; };
  for (let i = 0; i < N; i++) {
    const s = R() * TLEN, sg = R() < 0.5 ? -1 : 1, off = RAIL + 0.25 + Math.pow(R(), 1.6) * 15; if (s > GAL[0] - 6 && s < GAL[1] + 6) continue; if (isWall(s, sg) && off < RAIL + 1.1) continue;
    const p = worldAt(s, sg * off); if (nearest(p.x, p.z)[0] < RAIL + 0.2) continue;
    const h = off < RAIL + 1.2 ? Math.min(p.y - 0.12, Math.max(meshH(p.x, p.z), p.y - 0.3)) : meshH(p.x, p.z); if (h > SNOW || Math.abs(meshH(p.x + 1, p.z) - h) > 0.75 && off > RAIL + 1.2 || Math.abs(meshH(p.x, p.z + 1) - h) > 0.75 && off > RAIL + 1.2) continue;
    const z = 0.55 + R() * 0.75; q.setFromAxisAngle(up, R() * 6.28); sc.set(z * 1.5, z, z * 1.5); m.compose(p.setY(h - 0.03), q, sc);
    const k = R(); if (k < 0.04) c.setRGB(0.42, 0.38, 0.1); else if (k < 0.06) c.setRGB(0.34, 0.36, 0.3); else c.setRGB(0.17 + R() * 0.12, 0.27 + R() * 0.1, 0.07 + R() * 0.04);
    const ck = Math.floor(s / 50) * 2 + (sg > 0 ? 1 : 0); if (!cells.has(ck)) cells.set(ck, []); cells.get(ck).push([m.clone(), c.clone()]);
  }
  for (const L of cells.values()) { const M = new THREE.InstancedMesh(g, gm, L.length); L.forEach(([mm, cc], i) => { M.setMatrixAt(i, mm); M.setColorAt(i, cc); }); M.computeBoundingSphere(); M.receiveShadow = true; scene.add(M); grassCells.push(M); }
}

/* Regen: Streifen in einem Würfel, der mit der Kamera wandert */
const rain = (() => {
  const N = TOUCH ? 1300 : 2600, sd = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const a = [Math.random(), Math.random(), Math.random()]; sd.set([...a, ...a], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(sd, 3)); g.setAttribute("e", new THREE.BufferAttribute(e, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT: KU.uT, uCam: KU.uCam, uVel: KU.uVel, uRain: KU.uRain, uC: { value: COL(0xffffff) } }, transparent: true, depthWrite: false,
    vertexShader: "attribute float e; uniform float uT; uniform vec3 uCam, uVel; varying float vA; void main(){ vec3 B = vec3(30.0, 15.0, 30.0); vec3 p = mod(position * B + vec3(1.6, -13.0, 0.7) * uT * (0.85 + position.x * 0.3) - uCam, B) - B * 0.5 + uCam; vec3 v = vec3(1.6, -13.0, 0.7) - uVel; p -= v * 0.028 * e; float d = distance(p, uCam); vA = smoothstep(1.8, 4.0, d) * (1.0 - smoothstep(10.0, 15.0, d)) * (1.0 - e * 0.9); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }",
    fragmentShader: "varying float vA; uniform float uRain; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, vA * uRain * 0.5); }" });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); return o;
})();

/* Umgebungsbild (Spiegelungen im Lack) je Stimmung, einmal berechnet */
const envCache = {}, envBase = new Map(); envScene.children.forEach((o) => { if (o.isMesh && o.material.color && o !== dome2) envBase.set(o, o.material.color.clone()); });
function setSky(el) { sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - el), THREE.MathUtils.degToRad(215)); }
function applyMood(id) {
  mood = id; const M = MOODS[id]; setSky(M.el);
  const evening = id === "abend"; su.turbidity.value = evening ? 7 : 5.5; su.rayleigh.value = evening ? 2.6 : 1.4; su.sunPosition.value.copy(sunDir); Object.keys(su).forEach((k) => { sky2.material.uniforms[k].value = su[k].value; });
  sky.visible = sky2.visible = !M.dome; dome.visible = dome2.visible = !!M.dome; envLamps.visible = id === "nacht";
  if (M.dome) { DU.uTop.value.set(M.dome[0]); DU.uHor.value.set(M.dome[1]); DU.uGlow.value.set(M.dome[2]); DU.uStar.value = M.dome[3]; }
  if (!envCache[id]) { const k = id === "nacht" ? 0.09 : id === "regen" ? 0.5 : 1; envBase.forEach((c, o) => o.material.color.copy(c).multiplyScalar(k)); envCache[id] = pmrem.fromScene(envScene, id === "nacht" ? 0.01 : 0.02).texture; }
  scene.environment = envCache[id]; renderer.toneMappingExposure = 0.5;
  sun.color.set(M.sunC); sun.intensity = M.sun; hemi.intensity = M.hemi; hemi.color.set(id === "nacht" ? 0x5f7fb8 : 0xcfe2ff);
  scene.fog.color.set(M.fog); scene.fog.near = M.near; scene.fog.far = Q > 0 ? M.far : Math.min(M.far, 1600); panoMat.color.set(M.pan);
  KU.uWet.value = M.wet; KU.uLamp.value = M.lamp; KU.uCone.value = id === "nacht" ? 0.5 : id === "regen" ? 0.2 : id === "abend" ? 0.12 : 0; KU.uHasR.value = 0;
  lampCone.visible = lampHalo.visible = M.lamp > 0; lampHead.emissiveIntensity = M.lamp * 9; winMat.emissiveIntensity = M.lamp * 2.6;
  const n = id === "nacht", dim = n || id === "regen"; headL.visible = dim; beam.visible = dim; lampL.forEach((l) => { l.visible = M.lamp > 0; });
  headL.intensity = n ? 300 : 80; beamMat.uniforms.uCone.value = n ? 0.1 : 0.035; headMat.emissiveIntensity = n ? 4 : dim ? 3.5 : 2.2; aiGF.opacity = n ? 0.6 : dim ? 0.45 : 0; aiGR.opacity = n ? 0.85 : dim ? 0.5 : 0;
  reflMat.color.setScalar(n ? 1.5 : 0.5); rain.material.uniforms.uC.value.set(n ? 0x8f9bb0 : 0xc6d0da); rain.visible = M.wet > 0; vergeMat.envMapIntensity = 0.3;
  setGrade(M);
}
/* Spiegelung: Szene an der Fahrbahnebene beim Auto gespiegelt in eine kleine Textur rendern */
let mirRT = null, mirCount = 0; const mirCam = new THREE.PerspectiveCamera(), mirClip = new THREE.Plane(), mirHide = [];
function mirror(cam) {
  const n = KU.uPn.value, p0 = KU.uP0.value, a = worldAt(P.s - 3, 0), b = worldAt(P.s + 14, 0), r = rightOf(frame(P.s + 5).th);
  n.copy(b).sub(a).cross(V3(r[0], 0, r[1])).normalize(); if (n.y < 0) n.negate(); p0.copy(worldAt(P.s + 5, 0, 0.03));
  const dist = tmp.copy(cam.position).sub(p0).dot(n); if (dist < 0.15) { KU.uHasR.value = 0; return; }
  if (!mirRT) mirRT = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
  const v = renderer.getSize(new THREE.Vector2()), k = Q >= 3 ? 0.6 : 0.5, w = Math.max(16, Math.round(v.x * k)), h = Math.max(16, Math.round(v.y * k)); if (mirRT.width !== w || mirRT.height !== h) mirRT.setSize(w, h);
  cam.updateMatrixWorld();
  const refl = (p) => p.addScaledVector(n, -2 * (p.clone().sub(p0).dot(n))), dirv = (d) => d.addScaledVector(n, -2 * d.dot(n)), fw = V3(0, 0, -1).transformDirection(cam.matrixWorld), up = V3(0, 1, 0).transformDirection(cam.matrixWorld);
  mirCam.position.copy(refl(cam.position.clone())); mirCam.up.copy(dirv(up)); mirCam.lookAt(mirCam.position.clone().add(dirv(fw))); mirCam.near = cam.near; mirCam.far = cam.far; mirCam.updateMatrixWorld(); mirCam.projectionMatrix.copy(cam.projectionMatrix);
  KU.uRM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
  mirClip.setFromNormalAndCoplanarPoint(n, p0).applyMatrix4(mirCam.matrixWorldInverse); // schräge Nahebene: nichts unter der Strasse spiegeln
  const c = mirClip, e = mirCam.projectionMatrix.elements, qx = (Math.sign(c.normal.x) + e[8]) / e[0], qy = (Math.sign(c.normal.y) + e[9]) / e[5], qw = (1 + e[10]) / e[14], sc = 2 / (c.normal.x * qx + c.normal.y * qy - c.normal.z + c.constant * qw);
  e[2] = c.normal.x * sc; e[6] = c.normal.y * sc; e[10] = c.normal.z * sc + 1; e[14] = c.constant * sc; mirCam.projectionMatrixInverse.copy(mirCam.projectionMatrix).invert();
  const vis = mirHide.map((o) => o.visible); mirHide.forEach((o) => { o.visible = false; }); const gv = grassCells.map((o) => o.visible); grassCells.forEach((o) => { o.visible = false; });
  const tv = Q < 3 ? treeCells.map((o) => o.m.visible) : null; if (tv) treeCells.forEach((o) => { o.m.visible = false; });
  const far = AI.filter((a2) => a2.obj && a2.obj.visible && a2.obj.position.distanceTo(cam.position) > (Q >= 3 ? 160 : 90)).map((a2) => a2.obj); far.forEach((o) => { o.visible = false; });
  const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; KU.uHasR.value = 0; dome.position.copy(mirCam.position);
  renderer.setRenderTarget(mirRT); renderer.clear(); renderer.render(scene, mirCam); renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = au; mirHide.forEach((o, i) => { o.visible = vis[i]; }); grassCells.forEach((o, i) => { o.visible = gv[i]; }); if (tv) treeCells.forEach((o, i) => { o.m.visible = tv[i]; });
  far.forEach((o) => { o.visible = true; });
  KU.tRefl.value = mirRT.texture; KU.uHasR.value = 1;
}
/* Pro Bild: Zeit, Regenrichtung, Laternenlichter, Scheinwerfer */
const kLast = V3(0, 0, 0), kM = new THREE.Matrix4(); let kNow = 0;
function kinoTick(cam) {
  const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0.001, now - kNow)); kNow = now; KU.uT.value = now % 1000; KU.uCam.value.copy(cam.position);
  if (kLast.distanceTo(cam.position) < 12) KU.uVel.value.lerp(tmp.copy(cam.position).sub(kLast).divideScalar(dt).clampLength(0, 60), 0.2); kLast.copy(cam.position); dome.position.copy(cam.position);
  const M = MOODS[mood], inGal = P.s > GAL[0] - 2 && P.s < GAL[1] + 2; KU.uRain.value += ((M.wet && !inGal ? 1 : 0) - KU.uRain.value) * 0.12; KU.uPs.value = P.s;
  for (const c of grassCells) { const b = c.boundingSphere; c.visible = b.center.distanceTo(cam.position) < 95 + b.radius; }
  if (M.lamp) { const i0 = Math.floor(P.s / LAMP_D - 0.5); lampL.forEach((l, k) => { const L = lamps[Math.max(0, Math.min(lamps.length - 1, i0 + k))], w = i0 + k < 0 || i0 + k >= lamps.length ? 0 : 1 - smooth(20, LAMP_D, Math.abs(L.s - P.s)); l.position.copy(L.p).y -= 0.35; l.intensity = 6 * LAMP_H * LAMP_H * M.lamp * w; }); }
  if (headL.visible && playerObj) { const o = playerObj, S = o.userData.S || { L: 4.2, W: 1.8, b: 0.8 }; o.updateMatrixWorld(true); headL.position.copy(o.localToWorld(V3(0, S.b - 0.1, S.L / 2 + 0.2))); headL.target.position.copy(o.localToWorld(V3(0, -0.6, S.L / 2 + 26))); headL.target.updateMatrixWorld();
    for (let i = 0; i < 2; i++) { kM.makeTranslation((i ? 1 : -1) * S.W * 0.33, S.b - 0.2, S.L / 2 + 0.1); kM.multiply(new THREE.Matrix4().makeRotationX(0.035)); beam.setMatrixAt(i, kM.premultiply(o.matrixWorld)); } beam.instanceMatrix.needsUpdate = true; }
}
/* Farbabstimmung je Stimmung */
const GR = { sat: 1, con: 1, lift: [0, 0, 0], gain: [1, 1, 1], vig: 0.32, bloom: 0.22, th: 0.92, rays: 0, exp: 0.5 }, GR_SHOW = Object.assign({}, GR);
function setGrade(M) { Object.assign(GR, M.g, { exp: M.exp }); }

/* ---------- Autos (prozedural) ---------- */
const KITW = { wrc: 0.34, vortex: 0.42, tempesta: 0.55, jarl: 0.47, nova: 0.15 }; // Höhe der Serienflügel über der Gürtellinie
const KITS = ["b4", "wrc", "wedge", "saetta", "gtnord", "kaze", "vortex", "zenit", "tempesta", "nova", "venturi", "arco", "jarl", "freccia"];
const SHAPE = {
  city: { L: 4.0, W: 1.8, H: 1.52, c: 0.17, b: 0.9, hl: 1.15, ws: 0.72, r0: 0.12, r1: 0.38, wr: 0.32, roofW: 0.8 },
  suv: { sx: 5, sy: 3.8, tp: 0.09, L: 4.72, W: 1.94, H: 1.67, c: 0.22, b: 1.1, hd: 0.1, clad: 1, hl: 1.34, ws: 0.88, r0: 0.18, r1: 0.74, wr: 0.385, roofW: 0.8 },
  suvc: { sx: 5, sy: 3.8, tp: 0.09, L: 4.75, W: 1.94, H: 1.63, c: 0.22, b: 1.08, hd: 0.12, clad: 1, hl: 1.34, ws: 0.92, r0: 0.3, r1: 1.32, wr: 0.385, roofW: 0.78 },
  hatch: { sx: 5, sy: 3.8, tp: 0.09, L: 4.27, W: 1.85, H: 1.56, c: 0.18, b: 0.96, hd: 0.14, hl: 1.14, ws: 0.84, r0: 0.12, r1: 0.48, wr: 0.345, roofW: 0.81 },
  wagon: { sx: 5, sy: 3.8, tp: 0.09, L: 4.79, W: 1.9, H: 1.44, c: 0.17, b: 0.9, hd: 0.16, hl: 1.4, ws: 0.98, r0: 0.2, r1: 0.7, wr: 0.36, roofW: 0.76 },
  erally: { L: 4.15, W: 1.86, H: 1.42, c: 0.2, b: 0.86, hl: 1.16, ws: 0.8, r0: 0.25, r1: 0.62, wr: 0.34, roofW: 0.8 },
  rally: { L: 4.25, W: 1.86, H: 1.42, c: 0.16, b: 0.84, hl: 1.2, ws: 0.78, r0: 0.2, r1: 0.6, wr: 0.33, roofW: 0.78 },
  hyper: { L: 4.7, W: 2.0, H: 1.18, c: 0.11, b: 0.82, hl: 1.55, ws: 0.95, r0: 0.8, r1: 1.45, wr: 0.35, roofW: 0.66 },
  sedan: { sx: 5, sy: 3.8, tp: 0.09, L: 4.8, W: 1.88, H: 1.45, c: 0.16, b: 0.88, hd: 0.17, hl: 1.4, ws: 1.0, r0: 0.38, r1: 1.28, wr: 0.355, roofW: 0.76 },
  retro: { L: 4.3, W: 1.86, H: 1.24, c: 0.15, b: 0.8, hl: 1.35, ws: 0.62, r0: 0.38, r1: 0.72, wr: 0.32, roofW: 0.82 },
  gravel: { L: 4.45, W: 2.02, H: 1.86, c: 0.5, b: 1.2, hl: 1.12, ws: 0.6, r0: 0.16, r1: 0.36, wr: 0.43, roofW: 0.84, fl: 0.1, tw: 0.32 },
  kamm: { L: 4.85, W: 1.98, H: 1.22, c: 0.13, b: 0.78, hl: 1.72, ws: 0.92, r0: 0.22, r1: 1.48, wr: 0.36, roofW: 0.74, fl: 0.07 },
  velo: { L: 5.0, W: 1.98, H: 1.38, c: 0.12, b: 0.8, hl: 1.35, ws: 1.0, r0: 0.45, r1: 1.4, wr: 0.36, roofW: 0.76 },
  b4: { sx: 7, sy: 5, tp: 0.05, hd: 0.06, L: 4.22, W: 1.84, H: 1.36, c: 0.2, b: 0.88, hl: 1.18, ws: 0.6, r0: 0.28, r1: 0.82, wr: 0.33, roofW: 0.82, fl: 0.09, ts: 2 },
  wrc: { sx: 5, sy: 3.8, tp: 0.1, hd: 0.13, L: 4.36, W: 1.78, H: 1.42, c: 0.17, b: 0.9, hl: 1.3, ws: 0.76, r0: 0.46, r1: 1.04, wr: 0.33, roofW: 0.8, fl: 0.05, ls: 0 },
  wedge: { sx: 4, sy: 3, tp: 0.2, hd: 0.26, L: 3.72, W: 1.76, H: 1.12, c: 0.16, b: 0.74, hl: 1.22, ws: 0.52, r0: 0.5, r1: 0.95, wr: 0.33, roofW: 0.8, fl: 0.06, ls: 3, ts: 3 },
  saetta: { sx: 4, sy: 2.6, tp: 0.17, hd: 0.24, L: 4.56, W: 2.0, H: 1.14, c: 0.11, b: 0.78, hl: 1.42, ws: 1.0, r0: 0.95, r1: 1.62, wr: 0.35, roofW: 0.66, ls: 3, ts: 3 },
  gtnord: { sx: 4.5, sy: 3, tp: 0.13, hd: 0.15, L: 4.66, W: 1.95, H: 1.27, c: 0.12, b: 0.83, hl: 1.98, ws: 0.88, r0: 0.22, r1: 1.18, wr: 0.36, roofW: 0.72, fl: 0.04, ls: 3, ts: 3 },
  kaze: { sx: 4, sy: 2.8, tp: 0.15, hd: 0.2, L: 4.5, W: 1.96, H: 1.2, c: 0.12, b: 0.8, hl: 1.5, ws: 0.95, r0: 0.72, r1: 1.45, wr: 0.35, roofW: 0.7, ls: 3, ts: 3 },
  vortex: { sx: 4, sy: 2.6, tp: 0.18, hd: 0.25, L: 4.75, W: 2.02, H: 1.2, c: 0.1, b: 0.8, hl: 1.58, ws: 1.05, r0: 0.9, r1: 1.6, wr: 0.36, roofW: 0.66, ls: 3, ts: 3 },
  zenit: { sx: 4.2, sy: 2.8, tp: 0.15, hd: 0.22, L: 4.75, W: 1.99, H: 1.21, c: 0.1, b: 0.82, hl: 1.55, ws: 1.05, r0: 0.55, r1: 1.5, wr: 0.36, roofW: 0.68, ls: 3, ts: 3 },
  tempesta: { sx: 4, sy: 2.5, tp: 0.22, hd: 0.26, L: 4.8, W: 2.04, H: 1.08, c: 0.09, b: 0.72, hl: 1.5, ws: 1.05, r0: 1.0, r1: 1.75, wr: 0.36, roofW: 0.6, ls: 3, ts: 3 },
  nova: { sx: 4.2, sy: 2.7, tp: 0.16, hd: 0.22, L: 4.75, W: 1.99, H: 1.21, c: 0.1, b: 0.8, hl: 1.5, ws: 1.05, r0: 0.62, r1: 1.5, wr: 0.36, roofW: 0.68, ls: 3, ts: 3 },
  venturi: { sx: 4, sy: 2.4, tp: 0.2, hd: 0.27, L: 4.46, W: 2.0, H: 1.12, c: 0.09, b: 0.72, hl: 1.42, ws: 1.0, r0: 0.78, r1: 1.55, wr: 0.36, roofW: 0.62, ls: 3, ts: 3 },
  arco: { sx: 3.8, sy: 2.6, tp: 0.14, hd: 0.19, L: 4.54, W: 2.04, H: 1.21, c: 0.11, b: 0.82, hl: 1.5, ws: 1.0, r0: 0.72, r1: 1.42, wr: 0.36, roofW: 0.68, ls: 3, ts: 3 },
  jarl: { sx: 4, sy: 2.6, tp: 0.17, hd: 0.24, L: 4.61, W: 2.03, H: 1.21, c: 0.1, b: 0.8, hl: 1.5, ws: 1.02, r0: 0.92, r1: 1.56, wr: 0.36, roofW: 0.64, ls: 3, ts: 3 },
  freccia: { sx: 3.6, sy: 2.4, tp: 0.2, hd: 0.28, tr: 0.42, trl: 1.7, rd: 0.24, or: 1.35, L: 5.14, W: 1.98, H: 1.12, c: 0.1, b: 0.76, hl: 1.42, ws: 1.15, r0: 0.6, r1: 1.95, wr: 0.36, roofW: 0.6, ls: 3, ts: 3, rs: 3 }
};
const darkMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.55, metalness: 0.2 });
const carbonMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1d22, roughness: 0.35, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
const tireMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.92 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x101a24, roughness: 0.03, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, transparent: true, opacity: 0.87, depthWrite: false });
const seatMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.9 });
const grilleMat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = "#08090b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2e3238"; g.lineWidth = 2; for (let y = 0; y < h + 8; y += 8) for (let x = (y / 8) % 2 * 7; x < w + 14; x += 14) { g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI * 2; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * 6, y + Math.sin(a) * 4); } g.stroke(); } }, true), roughness: 0.6, metalness: 0.4 });
const shadowTex = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(0,0,0,0.75)"); gr.addColorStop(0.6, "rgba(0,0,0,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f2ff, emissiveIntensity: 2.2 });
const plateMat = new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8323a"; g.fillRect(4, 4, 30, h - 8); g.fillStyle = "#111"; g.font = "bold 40px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ZH · 24 724", w / 2 + 14, h / 2 + 2); }), roughness: 0.4 });
const glowSprite = glowTex("rgba(43,179,192,0.9)");
const glowBar = new THREE.MeshBasicMaterial({ color: 0x7ff2ff, toneMapped: false });
const underGlowTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = "#14b8cc"; g.fillStyle = "#000"; g.shadowOffsetX = w * 2; for (const b of [60, 35]) { g.shadowBlur = b; g.globalAlpha = 0.75; g.fillRect(w * 0.27 - w * 2, h * 0.19, w * 0.46, h * 0.62); } });
function bodyShape(S, upper) {
  const L = S.L, hL = L / 2, sh = new THREE.Shape(), r = S.wr, ra = r + 0.07, xf = hL - 0.85, xr = -hL + 0.82;
  if (!upper) {
    sh.moveTo(-hL + 0.18, S.c);
    sh.lineTo(xr - ra, S.c); sh.lineTo(xr - ra, r); sh.absarc(xr, r, ra, Math.PI, 0, true); sh.lineTo(xr + ra, S.c);
    sh.lineTo(xf - ra, S.c); sh.lineTo(xf - ra, r); sh.absarc(xf, r, ra, Math.PI, 0, true); sh.lineTo(xf + ra, S.c);
    sh.lineTo(hL - 0.3, S.c); sh.quadraticCurveTo(hL, S.c, hL, S.c + 0.22);
    sh.lineTo(hL - 0.04, S.b - 0.16); sh.quadraticCurveTo(hL - 0.12, S.b - 0.04, hL - 0.5, S.b - 0.02);
    sh.lineTo(-hL + 0.25, S.b + 0.02); sh.quadraticCurveTo(-hL, S.b + 0.02, -hL, S.b - 0.16);
    sh.lineTo(-hL, S.c + 0.14); sh.quadraticCurveTo(-hL, S.c, -hL + 0.18, S.c);
  } else {
    const xw = hL - S.hl, xt = xw - S.ws, xb = -hL + S.r0, xrt = -hL + S.r1, y0 = S.b - 0.03, R = 0.12;
    sh.moveTo(xb, y0); sh.lineTo(xw, y0); sh.lineTo(xt + R * 0.6, S.H - R * 0.4); sh.quadraticCurveTo(xt, S.H, xt - R, S.H);
    sh.lineTo(xrt + R, S.H); sh.quadraticCurveTo(xrt, S.H, xrt - R * 0.3, S.H - R); sh.lineTo(xb, y0);
  }
  return sh;
}
function extrudeCar(shape, width, bevel, S, upper) {
  let g = new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.6, bevelSegments: 5, curveSegments: 16 });
  g.translate(0, 0, -(width - 2 * bevel) / 2); g.rotateY(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let k = 1;
    if (upper) k *= 1 - 0.17 * smooth(S.b, S.H, y);
    else { k *= 1 - 0.05 * smooth(S.b - 0.3, S.b + 0.05, y) - 0.05 * (1 - smooth(S.c, S.c + 0.22, y)); { const e = smooth(S.L / 2 - 0.8, S.L / 2 + 0.06, Math.abs(z)); k *= 1 - 0.17 * e * e; } }
    p.setX(i, x * k);
  }
  g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g;
}
const discMat = new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.45 });
const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb8232c, metalness: 0.3, roughness: 0.4 });
const barrelMat = new THREE.MeshStandardMaterial({ color: 0x2a2e33, metalness: 0.7, roughness: 0.5, side: THREE.DoubleSide });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 1, roughness: 0.15 });
const wheelGeo = {};
function makeWheel(r, tw, rimR, rimMat, side, dd, rimStyle) {
  dd = dd || 0;
  const key = r + "/" + tw + "/" + rimR;
  if (!wheelGeo[key]) {
    const h = tw / 2, ri = r * rimR, pts = [
      new THREE.Vector2(ri * 0.99, -h * 0.92), new THREE.Vector2(ri * 1.03, -h), new THREE.Vector2(r * 0.9, -h * 0.98), new THREE.Vector2(r * 0.98, -h * 0.75),
      new THREE.Vector2(r, -h * 0.4), new THREE.Vector2(r, h * 0.4), new THREE.Vector2(r * 0.98, h * 0.75), new THREE.Vector2(r * 0.9, h * 0.98), new THREE.Vector2(ri * 1.03, h), new THREE.Vector2(ri * 0.99, h * 0.92)];
    const tire = new THREE.LatheGeometry(pts, 40); tire.rotateZ(Math.PI / 2);
    const barrel = new THREE.CylinderGeometry(ri * 0.98, ri * 0.98, tw * 0.9, 32, 1, true); barrel.rotateZ(Math.PI / 2);
    const lip = new THREE.TorusGeometry(ri * 0.95, ri * 0.045, 8, 40); lip.rotateY(Math.PI / 2);
    const sp = new THREE.Shape(); const w0 = ri * 0.075, w1 = ri * 0.05;
    sp.moveTo(-w0, ri * 0.18); sp.lineTo(-w1, ri * 0.93); sp.lineTo(w1, ri * 0.93); sp.lineTo(w0, ri * 0.18); sp.lineTo(-w0, ri * 0.18);
    const spoke = new THREE.ExtrudeGeometry(sp, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 }); spoke.rotateY(Math.PI / 2);
    const hub = new THREE.CylinderGeometry(ri * 0.2, ri * 0.22, 0.05, 20); hub.rotateZ(Math.PI / 2);
    const cap = new THREE.CylinderGeometry(ri * 0.09, ri * 0.09, 0.02, 16); cap.rotateZ(Math.PI / 2);
    const disc = new THREE.CylinderGeometry(ri * 0.78, ri * 0.78, 0.03, 32); disc.rotateZ(Math.PI / 2);
    wheelGeo[key] = { tire, barrel, lip, spoke, hub, cap, disc, h, ri };
  }
  const G = wheelGeo[key], wh = new THREE.Group(), face = side * G.h * (0.84 - 0.3 * dd);
  wh.add(new THREE.Mesh(G.tire, tireMat), new THREE.Mesh(G.barrel, barrelMat));
  const lip = new THREE.Mesh(G.lip, dd > 1 ? chromeMat : rimMat); lip.position.x = side * G.h * 0.93; if (dd > 1) lip.scale.set(1.8, 1, 1); wh.add(lip);
  if (dd > 1) { const bed = new THREE.Mesh(new THREE.RingGeometry(G.ri * 0.9, G.ri * 0.98, 40), chromeMat); bed.rotation.y = side * Math.PI / 2; bed.position.x = face + side * 0.004; wh.add(bed); }
  const st = rimStyle || 0;
  if (st === 3) { const aero = new THREE.Mesh(new THREE.CircleGeometry(G.ri * 0.93, 32), rimMat); aero.rotation.y = side * Math.PI / 2; aero.position.x = face; wh.add(aero); for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5, sl = new THREE.Mesh(new THREE.BoxGeometry(0.012, G.ri * 0.34, G.ri * 0.1), darkMat); sl.position.set(face + side * 0.004, Math.cos(a) * G.ri * 0.6, Math.sin(a) * G.ri * 0.6); sl.rotation.x = a; wh.add(sl); } }
  else { const n = st === 2 ? 6 : 10; for (let k = 0; k < n; k++) { const m = new THREE.Mesh(G.spoke, rimMat); m.position.x = face - side * 0.015; m.rotation.x = st === 0 ? Math.floor(k / 2) * 2 * Math.PI / 5 + (k % 2 ? 0.16 : -0.16) : k * 2 * Math.PI / n; if (st === 2) m.scale.set(1, 1, 2.2); if (st === 1) m.scale.set(1, 1, 0.65); wh.add(m); } }
  const hub = new THREE.Mesh(G.hub, rimMat); hub.position.x = face; const cap = new THREE.Mesh(G.cap, chromeMat); cap.position.x = face + side * 0.03; wh.add(hub, cap);
  const disc = new THREE.Mesh(G.disc, discMat); disc.position.x = -side * G.h * 0.1; wh.add(disc);
  const holder = new THREE.Group(); holder.add(wh);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.07, G.ri * 0.5, G.ri * 0.32), caliperMat); cal.position.set(-side * G.h * 0.1 + side * 0.02, G.ri * 0.55, -G.ri * 0.35); holder.userData.spin = wh; holder.add(cal);
  return holder;
}
const vhash = (str) => { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const VR = (seed, i) => ((Math.imul(seed ^ Math.imul(i + 1, 2654435761), 1597334677) >>> 0) % 1000) / 1000;
const glossBlack = new THREE.MeshPhysicalMaterial({ color: 0x0e1114, metalness: 0.3, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
/* Elektro-Rallye: eigene Werks-Beklebung (Fantasie-Team, keine echten Sponsoren) und Rallye-Anbauteile */
const liveryTex = (num) => canvasTex(1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const sk = (x0, col, wd) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, h); g.lineTo(x0 + wd, h); g.lineTo(x0 + wd + 160, 0); g.lineTo(x0 + 160, 0); g.closePath(); g.fill(); };
  sk(560, "#0f1720", 120); sk(700, "#2BB3C0", 46); sk(760, "#F2B33D", 22);
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(360, 128, 86, 0, 7); g.fill(); g.strokeStyle = "#0f1720"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#0f1720"; g.font = "900 120px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(num, 360, 136);
  g.fillStyle = "#ffffff"; g.font = "800 64px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("EVCar24", 40, 70);
  g.font = "700 30px system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.92)"; g.fillText("VOLTA E-RALLYE TEAM", 40, 206);
  g.fillStyle = "#0f1720"; g.fillRect(40, 112, 150, 6); g.fillStyle = "#2BB3C0"; g.fillRect(40, 124, 110, 6);
}, false);
function rallyKit(body, S, paint, look, uppers) {
  const hL = S.L / 2, lt = liveryTex("24"), dm = new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.3, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const D = carDims(S), z0 = D.zr + D.Ra + 0.04, z1 = D.zf - D.Ra - 0.04, y0 = S.c + 0.12, y1 = S.b - 0.07, ym = (S.b + S.c) / 2, hh = (S.b - S.c) / 2;
  const sideX = (y) => { const q = (y - ym) / hh; return S.W / 2 * (q > 0 ? Math.pow(Math.max(0, 1 - Math.pow(q, 2.6)), 1 / 3) * (1 - 0.075 * q * q) : Math.pow(Math.max(0, 1 - Math.pow(-q, 7)), 1 / 7) * (1 - 0.035 * q * q)); };
  for (const s of [-1, 1]) {
    const pos = [], uv = [], idx = [], NZ = 20, NY = 8;
    for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NY; j++) { const z = z0 + (z1 - z0) * i / NZ, y = y0 + (y1 - y0) * j / NY; pos.push(s * (sideX(y) + flareAt(S, D, z, (y - ym) / hh) + 0.004), y, z); uv.push(s > 0 ? 1 - i / NZ : i / NZ, j / NY); }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, b = a + NY + 1; if (s > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    body.add(new THREE.Mesh(g, dm));
  }
  // Motorhaube: Streifen; Dach: Startnummer
  const hp = [], hi = []; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 4; j++) { const z = D.xw + 0.03 + (hL - 0.2 - D.xw) * i / 14, x = 0.15 + 0.34 * j / 4; hp.push(x, bodyY(S, D, z, x) + 0.006, z); if (i && j) { const a = (i - 1) * 5 + j - 1; hi.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3)); hg.setIndex(hi); hg.computeVertexNormals();
  const hood = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: 0x2BB3C0, roughness: 0.3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); body.add(hood);
  const podY = bodyTop(S, D, hL - 0.32) + 0.06;
  const roofN = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, w); g.fillStyle = "#0f1720"; g.font = "900 170px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("24", w / 2, w / 2 + 10); }), roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }));
  roofN.rotation.x = -Math.PI / 2; roofN.rotation.z = Math.PI; roofN.position.set(0, S.H + 0.03, (S.L / 2 - S.hl - S.ws + (-S.L / 2 + S.r1)) / 2); body.add(roofN); uppers.push(roofN);
  // Dachhutze, Lichtbalken, Heckflügel, Schmutzfänger, Abschlepphaken, Unterfahrschutz
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.32), paint); scoop.position.set(0, S.H + 0.05, S.L / 2 - S.hl - S.ws - 0.15); body.add(scoop); uppers.push(scoop);
  const pod = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.7, 0.16, 0.08), glossBlack); pod.position.set(0, podY, hL - 0.32); body.add(pod);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), headMat); l.rotation.x = Math.PI / 2; l.position.set((i - 1.5) * S.W * 0.17, podY, hL - 0.27); body.add(l); }
  const wz = -hL + 0.2, wy = S.b + 0.36;
  if (!look.wing) {
  const foil = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.94, 0.04, 0.3), carbonMat); foil.position.set(0, wy, wz); foil.rotation.x = -0.14; body.add(foil);
  for (const s of [-1, 1]) { const ep = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.36), paint); ep.position.set(s * S.W * 0.47, wy + 0.02, wz); const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.1), carbonMat); st.position.set(s * S.W * 0.3, S.b + 0.18, wz + 0.04); body.add(ep, st); }
  }
  const flapM = new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (const z of [hL - 0.85 - S.wr - 0.1, -hL + 0.82 - S.wr - 0.1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), flapM); f.position.set(s * (S.W / 2 - 0.2), 0.16, z); body.add(f); }
  const hook = new THREE.MeshStandardMaterial({ color: 0xd42a2a, roughness: 0.4 });
  for (const z of [hL + 0.08, -hL - 0.1]) { const hk = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), hook); hk.position.set(0.45, S.c + 0.12, z); body.add(hk); }
  const skid = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.7, 0.03, 0.6), new THREE.MeshStandardMaterial({ color: 0x8d949b, metalness: 0.8, roughness: 0.35 })); skid.position.set(0, S.c - 0.04, hL - 0.45); skid.rotation.x = 0.18; body.add(skid);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.5, 5), darkMat); ant.position.set(-0.3, S.H + 0.25, -0.5); body.add(ant); uppers.push(ant);
}
/* Cockpit: Armaturenbrett mit Display, Lenkrad, A-Säulen, Dachhimmel, Innenspiegel */
const dashMat = new THREE.MeshStandardMaterial({ color: 0x1d2126, roughness: 0.85, metalness: 0.05 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.7 });
function buildCockpit(root, body, S, uppers) {
  const hL = S.L / 2, xw = hL - S.hl, xt = xw - S.ws, dx = 0.37, cp = new THREE.Group(); cp.visible = false; body.add(cp);
  const ey = Math.min(S.b + 0.41, S.H - 0.13), ez = xw - 1.56, eye = new THREE.Vector3(dx, ey, ez), y0 = Math.min(S.b - 0.03, ey - 0.3); // Armaturenbrett immer deutlich unter Augenhöhe, damit man die Strasse sieht
  const hw = (y) => (S.W * S.roofW / 2) * (1 - 0.17 * smooth(S.b, S.H, y)), iw = hw(y0) - 0.05;
  const box = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); cp.add(m); return m; };
  const tube = (a, b, r, mat, parent = cp) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(m); return m; };
  const softMat = new THREE.MeshStandardMaterial({ color: 0x24282e, roughness: 0.78, metalness: 0.02 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.62 });
  const alu = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.32 });
  const accent = new THREE.MeshStandardMaterial({ color: new THREE.Color((car && car.look && car.look.paint) || "#2BB3C0"), roughness: 0.4, metalness: 0.2 });
  const head = new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: 0.96, side: THREE.DoubleSide, envMapIntensity: 0.3, emissive: 0x1c1e21 }); // heller Dachhimmel wie im Serienauto: wirkt nicht als schwarzer Balken
  const dzF = ez + 0.86; // Vorderkante Armaturenbrett (zum Fahrer hin)
  // Armaturenbrett: obere Fläche bis zur Scheibe, weiche gerundete Kante, Zierleiste, Lüftungsdüsen
  box(iw * 2, 0.07, xw - dzF + 0.05, softMat, 0, y0 + 0.1, (xw + dzF) / 2, 0.05);
  box(iw * 2, 0.26, 0.2, softMat, 0, y0 - 0.03, dzF + 0.08);
  box(iw * 2, 0.36, 0.12, softMat, 0, y0 - 0.33, dzF + 0.2, -0.25); // Knieverkleidung
  const carpet = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 1 });
  box(iw * 2, 0.02, 2.4, carpet, 0, y0 - 0.55, ez + 0.2); // Boden
  box(iw * 2 - 0.02, 0.012, dzF - (ez - 0.9), carpet, 0, y0 + 0.042, (dzF + ez - 0.9) / 2); // deckt die Karosserie-Oberkante im Innenraum ab
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, iw * 2, 20), softMat); edge.rotation.z = Math.PI / 2; edge.position.set(0, y0 + 0.07, dzF); cp.add(edge);
  box(iw * 2, 0.012, 0.012, accent, 0, y0 - 0.01, dzF - 0.02);
  for (const vx of [-iw + 0.16, -0.12, 0.12, iw - 0.16]) { box(0.17, 0.07, 0.02, darkMat, vx, y0 + 0.04, dzF - 0.07); for (let i = 0; i < 4; i++) box(0.16, 0.006, 0.025, alu, vx, y0 + 0.017 + i * 0.016, dzF - 0.08); }
  // Instrumententräger mit Hutze über dem Fahrer-Display
  const cv2 = document.createElement("canvas"); cv2.width = 320; cv2.height = 112; const dTex = new THREE.CanvasTexture(cv2); dTex.colorSpace = THREE.SRGBColorSpace;
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 24, 1, true, -Math.PI / 2, Math.PI), softMat); hood.rotation.set(Math.PI / 2, 0, 0); hood.scale.set(1, 1, 0.42); hood.position.set(dx, y0 + 0.13, dzF + 0.02); hood.material = softMat; hood.material.side = THREE.DoubleSide; cp.add(hood);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.115), new THREE.MeshBasicMaterial({ map: dTex, toneMapped: false })); disp.position.set(dx, y0 + 0.155, dzF + 0.05); disp.rotation.set(-0.12, Math.PI, 0); cp.add(disp);
  // Mittel-Touchscreen mit Karte
  const cv3 = document.createElement("canvas"); cv3.width = 256; cv3.height = 160; const mTex = new THREE.CanvasTexture(cv3); mTex.colorSpace = THREE.SRGBColorSpace;
  box(0.3, 0.2, 0.025, darkMat, 0, y0 + 0.1, dzF + 0.02, -0.25);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.17), new THREE.MeshBasicMaterial({ map: mTex, toneMapped: false })); scr.position.set(0, y0 + 0.1, dzF + 0.005); scr.rotation.set(0.25, Math.PI, 0); cp.add(scr);
  // Mittelkonsole mit Fahrstufen-Wählhebel
  box(0.28, 0.1, 0.95, softMat, 0, S.b + 0.06, dzF - 0.45);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), alu); knob.position.set(0, S.b + 0.15, dzF - 0.3); cp.add(knob); tube(new THREE.Vector3(0, S.b + 0.11, dzF - 0.3), new THREE.Vector3(0, S.b + 0.135, dzF - 0.3), 0.01, leather);
  // Lenkrad: Leder-Kranz, drei Speichen, Prallplatte, 12-Uhr-Markierung, Handschuhe auf 9 und 3 Uhr
  const wheel = new THREE.Group(); const wy = Math.max(ey - 0.33, y0 + 0.08); wheel.position.set(dx, wy, ez + 0.52); wheel.rotation.x = -0.36;
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.024, 12, 48), leather));
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.045, 24), leather); pad.rotation.x = Math.PI / 2; pad.position.z = 0.02; wheel.add(pad);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), accent); badge.position.z = -0.004; badge.rotation.y = Math.PI; wheel.add(badge);
  for (const a of [0, Math.PI, -Math.PI / 2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.014), alu); sp.position.set(Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.01); sp.rotation.z = a; wheel.add(sp); }
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.034, 0.05), new THREE.MeshBasicMaterial({ color: 0xF2B33D })); mark.position.set(0, 0.185, 0); wheel.add(mark);
  const glove = new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.85 });
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.07, 6, 12), glove); g.position.set(s * 0.185, 0.0, -0.012); wheel.add(g);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.32, 6, 12), glove); arm.position.set(s * 0.21, -0.07, -0.21); arm.rotation.set(1.25, 0, s * 0.25); wheel.add(arm); }
  cp.add(wheel);
  tube(new THREE.Vector3(dx, wy - 0.02, ez + 0.55), new THREE.Vector3(dx, y0 + 0.0, dzF + 0.05), 0.035, darkMat);
  // A-Säulen innen (Stoff), Dachhimmel, Sonnenblenden, Innenspiegel
  const ap = [];
  for (const s of [-1, 1]) ap.push(tube(new THREE.Vector3(s * hw(y0) * 0.96, y0 + 0.1, xw - 0.04), new THREE.Vector3(s * hw(S.H) * 0.93, S.H - 0.05, xt + 0.02), 0.034, head));
  const hd = new THREE.Mesh(new THREE.PlaneGeometry(hw(S.H) * 2, 1.9), head); hd.rotation.x = Math.PI / 2; hd.position.set(0, S.H - 0.04, xt - 0.92); cp.add(hd);
  box(hw(S.H) * 2, 0.05, 0.08, head, 0, S.H - 0.06, xt + 0.0);
  
  const my = Math.min(S.H - 0.08, Math.max(S.H - 0.15, ey + 0.07)); // Innenspiegel: bei flachen Autos höher, sonst verdeckt er die Kurve
  tube(new THREE.Vector3(0, S.H - 0.05, xt - 0.02), new THREE.Vector3(0, my + 0.03, xt - 0.06), 0.01, darkMat);
  box(0.25, 0.07, 0.03, darkMat, 0, my, xt - 0.07);
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.055), new THREE.MeshStandardMaterial({ color: 0x46505a, metalness: 1, roughness: 0.06, envMapIntensity: 0.8 })); rm.position.set(0, my, xt - 0.088); rm.rotation.y = Math.PI; cp.add(rm);
  // Türverkleidungen mit Fensterbrüstung, Griff und Lautsprecher; Aussenspiegel
  for (const s of [-1, 1]) {
    const x = s * (hw(y0) - 0.02), zc = (xw - 0.1 + ez - 0.7) / 2, len = xw - 0.1 - (ez - 0.7);
    box(0.04, 0.45, len, softMat, x, y0 - 0.2, zc);
    box(0.1, 0.035, len, leather, x - s * 0.04, y0 + 0.01, zc);
    box(0.06, 0.03, 0.32, alu, x - s * 0.05, y0 - 0.12, ez + 0.1);
    const spk = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), darkMat); spk.position.set(x - s * 0.025, y0 - 0.3, ez + 0.55); spk.rotation.y = -s * Math.PI / 2; cp.add(spk);
  }
  // Überrollkäfig bei den Rallye-Autos
  if (car && ["erally", "rally", "gravel"].includes(car.shape)) {
    const cage = new THREE.MeshStandardMaterial({ color: 0x5d636a, metalness: 0.55, roughness: 0.45, envMapIntensity: 0.4 });
    for (const s of [-1, 1]) { const a = new THREE.Vector3(s * (hw(y0) - 0.1), y0 - 0.25, xw - 0.25), b = new THREE.Vector3(s * (hw(S.H) - 0.1), S.H - 0.1, xt - 0.1), c = new THREE.Vector3(s * (hw(S.H) - 0.1), S.H - 0.1, ez - 0.5);
      tube(a, b, 0.022, cage); tube(b, c, 0.022, cage); tube(new THREE.Vector3(s * (hw(y0) - 0.08), y0 - 0.2, xw - 0.4), new THREE.Vector3(s * (hw(y0) - 0.08), y0 - 0.05, ez - 0.3), 0.022, cage); }
    tube(new THREE.Vector3(-(hw(S.H) - 0.1), S.H - 0.1, xt - 0.1), new THREE.Vector3(hw(S.H) - 0.1, S.H - 0.1, xt - 0.1), 0.022, cage);
  }
  // unsichtbares Dach, das im Cockpit trotzdem Schatten wirft (das echte Dach ist ausgeblendet, sonst flutet die Sonne den Innenraum)
  { const rf = new THREE.Mesh(new THREE.BoxGeometry(S.W * S.roofW * 1.02, 0.04, Math.max(0.6, xt - ez + 1.4)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    rf.position.set(0, S.H - 0.01, (xt + ez - 1.4) / 2 + 0.05); rf.castShadow = true; cp.add(rf);
    for (const s2 of [-1, 1]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.1, S.H - S.b, 0.12), rf.material); pl.position.set(s2 * hw(S.b) * 0.97, (S.H + S.b) / 2, (xw + xt) / 2); pl.rotation.x = -Math.atan2(xw - xt, S.H - S.b); pl.castShadow = true; cp.add(pl); } }
  cp.traverse((o) => { if (o.isMesh && o.material.colorWrite !== false) { o.receiveShadow = true; o.castShadow = false; if (o.material.envMapIntensity !== undefined && o.material !== darkMat) o.material.envMapIntensity = Math.min(o.material.envMapIntensity, 0.45); } });
  root.userData.cockpit = { g: cp, wheel, ctx: cv2.getContext("2d"), tex: dTex, mctx: cv3.getContext("2d"), mtex: mTex, eye, lastDraw: 0 };
}
function drawDash(ck) {
  const g = ck.ctx, W = 320, Hh = 112; g.fillStyle = "#04090d"; g.fillRect(0, 0, W, Hh);
  // Leistungsbogen links (kW, grün = Antrieb, blau = Rekuperation)
  const pw = Math.max(-1, Math.min(1, P.load || 0)); g.lineCap = "round"; g.lineWidth = 9; g.strokeStyle = "#16242c"; g.beginPath(); g.arc(60, 70, 40, Math.PI * 0.8, Math.PI * 2.2); g.stroke();
  g.strokeStyle = pw >= 0 ? "#3DDC84" : "#4aa3ff"; g.beginPath(); const a0 = Math.PI * 1.25; g.arc(60, 70, 40, pw >= 0 ? a0 : a0 + pw * Math.PI * 0.45, pw >= 0 ? a0 + pw * Math.PI * 0.95 : a0); g.stroke();
  g.fillStyle = "#8fb3bd"; g.font = "600 13px system-ui"; g.textAlign = "center"; g.fillText(pw >= 0 ? "kW" : "REKU", 60, 76);
  if (car.eng) { // Drehzahlmesser mit rotem Bereich und Gang statt Leistungsbogen
    g.fillStyle = "#04090d"; g.fillRect(8, 20, 110, 92); const E = car.eng, x = Math.min(1.02, (P.rpm || E.idle) / E.red); g.lineWidth = 9; g.strokeStyle = "#16242c"; g.beginPath(); g.arc(60, 70, 40, Math.PI * 0.8, Math.PI * 2.2); g.stroke();
    g.strokeStyle = "#6a1c1c"; g.beginPath(); g.arc(60, 70, 40, Math.PI * (0.8 + 1.4 * 0.86), Math.PI * 2.2); g.stroke();
    g.strokeStyle = x > 0.9 ? "#FF4D4D" : "#e9f6f8"; g.beginPath(); g.arc(60, 70, 40, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * Math.min(1, x))); g.stroke();
    g.fillStyle = "#e9f6f8"; g.font = "800 26px system-ui"; g.fillText(String(P.gear || 1), 60, 72); g.fillStyle = "#8fb3bd"; g.font = "600 11px system-ui"; g.fillText(Math.round((P.rpm || E.idle) / 100) * 100 + " U/min", 60, 104); }
  g.fillStyle = "#e9f6f8"; g.font = "800 56px system-ui"; g.textBaseline = "middle"; g.fillText(Math.round(P.v * 3.6), 165, 52);
  g.font = "600 14px system-ui"; g.fillStyle = "#8fb3bd"; g.fillText("km/h", 165, 92);
  g.textAlign = "left"; g.fillStyle = "#8fb3bd"; g.font = "600 13px system-ui"; g.fillText(car.eng ? "⛽" : "D", 232, 24); g.fillStyle = "#1b2a33"; g.fillRect(232, 46, 74, 12);
  g.fillStyle = P.bat > 30 ? "#3DDC84" : P.bat > 12 ? "#FFC23D" : "#FF4D4D"; g.fillRect(232, 46, 0.74 * Math.max(0, P.bat), 12);
  g.fillStyle = "#e9f6f8"; g.font = "700 15px system-ui"; g.fillText(Math.round(P.bat) + " %", 232, 76); g.fillStyle = "#8fb3bd"; g.font = "600 12px system-ui"; g.fillText(fmt(t), 232, 98);
  ck.tex.needsUpdate = true;
  if (!ck.mctx) return; const m = ck.mctx; m.fillStyle = "#0c1a22"; m.fillRect(0, 0, 256, 160);
  const X = (x) => 40 + x * 1.15, Y = (y) => y * 0.82;
  m.strokeStyle = "#3a4e5a"; m.lineWidth = 6; m.lineCap = m.lineJoin = "round"; m.beginPath(); mapPts.pts.forEach((q, i) => i ? m.lineTo(X(q[0]), Y(q[1])) : m.moveTo(X(q[0]), Y(q[1]))); m.stroke();
  m.strokeStyle = "#2BB3C0"; m.lineWidth = 2.5; m.stroke();
  const f = frame(P.s), fe = frame(sB); m.fillStyle = "#ffffff"; m.beginPath(); m.arc(X(10 + (fe.x - minX) * mapPts.sc), Y(10 + (fe.z - minZ) * mapPts.sc), 4, 0, 7); m.fill();
  m.fillStyle = "#FFD23F"; m.beginPath(); m.arc(X(10 + (f.x - minX) * mapPts.sc), Y(10 + (f.z - minZ) * mapPts.sc), 6, 0, 7); m.fill();
  m.fillStyle = "#e9f6f8"; m.font = "700 14px system-ui"; m.fillText("Alpenpass", 10, 150); m.textAlign = "right"; m.fillText(Math.max(0, Math.round(sB - P.s)) + " m", 246, 150); m.textAlign = "left";
  ck.mtex.needsUpdate = true;
}
/* ---------- Karosserie als Loft: gerundete Querschnitte, Radläufe, gewölbte Scheiben ---------- */
function loftGeo(stations, ring, closed, caps, flip) {
  const pos = [], idx = [], M = ring;
  stations.forEach((pts) => pts.forEach((p) => pos.push(p[0], p[1], p[2])));
  for (let i = 0; i < stations.length - 1; i++) for (let k = 0; k < (closed ? M : M - 1); k++) {
    const a = i * M + k, b = i * M + (k + 1) % M, c = (i + 1) * M + k, d = (i + 1) * M + (k + 1) % M;
    if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  if (caps) [0, stations.length - 1].forEach((si, e) => {
    const pts = stations[si], cx = pts.reduce((s, p) => s + p[0], 0) / M, cy = pts.reduce((s, p) => s + p[1], 0) / M, ci = pos.length / 3;
    pos.push(cx, cy, pts[0][2]);
    for (let k = 0; k < M; k++) { const a = si * M + k, b = si * M + (k + 1) % M; if (e) idx.push(ci, a, b); else idx.push(ci, b, a); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const sstep = (n, a, b) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); o.push(a + (b - a) * (0.35 * t + 0.65 * e)); } return o; };
function carDims(S) {
  const hL = S.L / 2, xw = hL - S.hl, xt = xw - S.ws, xb = -hL + S.r0, xrt = -hL + S.r1, y0 = S.b - 0.03;
  return { hL, xw, xt, xb, xrt, y0, zf: hL - 0.85, zr: -hL + (S.or || 0.82), Ra: S.wr + 0.075 };
}
/* Kotflügel-Backen: S.fl ab Werk, S.tf durch Widebody-Tuning (enger um das Rad) */
const flareAt = (S, D, z, q) => { if (!S.fl && !S.tf) return 0; const d = Math.min(Math.abs(z - D.zf), Math.abs(z - D.zr)), k = q < 0.25 ? 1 : Math.max(0, 1 - (q - 0.25) * 2.5); return ((S.fl || 0) * Math.exp(-((d / 0.8) ** 2)) + (S.tf || 0) * Math.exp(-((d / 0.55) ** 4))) * k; };
const bodyTop = (S, D, z) => z > D.xw ? S.b - (S.hd || 0.2) * Math.pow(Math.min(1, (z - D.xw) / (D.hL - D.xw)), 1.7) : z < D.xb ? S.b - (S.rd || 0.1) * Math.pow(Math.min(1, (D.xb - z) / (D.xb + D.hL)), 1.4) : S.b;
const taperK = (S, D, z) => { const r = z < 0 && S.tr !== undefined; return [smooth(D.hL - (r ? S.trl : 0.85), D.hL + 0.02, Math.abs(z)), r ? S.tr : (S.tp || 0.16)]; };
const bodyHalf = (S, D, z) => { const [e, tp] = taperK(S, D, z); return S.W / 2 * (1 - tp * e * e - 0.05 * e ** 4); };
// Kotflügel-Kuppe: bei flachen Autos wölbt sich das Blech über dem Rad nach oben, sonst schauen Reifen und Radhaus durch die Haube
const crownAt = (S, D, z) => { const d = Math.min(Math.abs(z - D.zf), Math.abs(z - D.zr)), zc = Math.abs(z - D.zf) < Math.abs(z - D.zr) ? D.zf : D.zr; return Math.max(0, S.wr + D.Ra + 0.085 - bodyTop(S, D, zc)) * Math.exp(-((d / 0.42) ** 4)); };
// Aussenhaut: x zu Höhe y, und Höhe der Haube zu x
function bodyX(S, D, z, y) {
  const top = bodyTop(S, D, z) + crownAt(S, D, z), ym = (top + S.c) / 2, hh = (top - S.c) / 2, q = Math.min(1, (y - ym) / hh), nx = S.sx || 3, ny = S.sy || 2.6;
  const k = q > 0 ? Math.pow(Math.max(0, 1 - Math.pow(q, ny)), 1 / nx) * (1 - 0.075 * q * q) : Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, -q), 7)), 1 / 7) * (1 - 0.035 * q * q);
  return bodyHalf(S, D, z) * k + flareAt(S, D, z, q);
}
function bodyY(S, D, z, x) {
  const top = bodyTop(S, D, z), ym = (top + S.c) / 2, hh = (top - S.c) / 2, cs = Math.pow(Math.min(1, Math.abs(x) / (bodyHalf(S, D, z) * 0.925)), (S.sx || 3) / 2);
  return ym + hh * Math.pow(Math.sqrt(Math.max(0, 1 - cs * cs)), 2 / (S.sy || 2.6));
}
// Radlauf-Leiste, die der Aussenhaut folgt (Widebody und SUV-Beplankung)
function archLip(S, D, zc, s2, w, out) {
  const N = 30, R0 = D.Ra - 0.012, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const th = -0.12 + i / N * (Math.PI + 0.24), row = [[R0, -0.05], [R0, out], [R0 + w * 0.6, out], [R0 + w, 0.001]];
    for (const [r, o] of row) { const z = zc + r * Math.cos(th), y = Math.max(S.c + 0.02, Math.min(S.wr + r * Math.sin(th), bodyTop(S, D, z) + crownAt(S, D, z) - 0.08)); pos.push(s2 * (bodyX(S, D, z, y) + o), y, z); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k, b = a + 4; if (s2 > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lowerLoft(S) {
  const D = carDims(S), M = 40, st = [];
  const RR = 0.17; // gerundete Stossfänger-Kanten statt flacher Endplatten
  const zs = [-D.hL, ...[1, 2, 3, 4, 5].map((i) => -D.hL + RR * (1 - Math.cos(i / 6 * Math.PI / 2))),
    ...sstep(10, -D.hL + RR, D.zr - D.Ra - 0.1).slice(0, -1), ...sstep(30, D.zr - D.Ra - 0.1, D.zf + D.Ra + 0.1).slice(0, -1), ...sstep(10, D.zf + D.Ra + 0.1, D.hL - RR), ...[5, 4, 3, 2, 1, 0].map((i) => D.hL - RR * (1 - Math.cos(i / 6 * Math.PI / 2)))];
  for (const z of zs) {
    const az = Math.abs(z), [e, tpz] = taperK(S, D, z), w = S.W / 2 * (1 - tpz * e * e - 0.05 * e * e * e * e);
    let top = S.b; if (z > D.xw) { const t = (z - D.xw) / (D.hL - D.xw); top = S.b - (S.hd || 0.2) * Math.pow(t, 1.7); } else if (z < D.xb) { const t = (D.xb - z) / (D.xb + D.hL); top = S.b - (S.rd || 0.1) * Math.pow(t, 1.4); }
    const cr = crownAt(S, D, z); top += cr;
    const bot = S.c + 0.12 * smooth(D.hL - 0.4, D.hL, az), ym = (top + bot) / 2, hh = (top - bot) / 2;
    const dzw = Math.min(Math.abs(z - D.zf), Math.abs(z - D.zr)), archY = dzw < D.Ra ? S.wr + Math.sqrt(D.Ra * D.Ra - dzw * dzw) : -1;
    const ring = [];
    for (let k = 0; k < M; k++) {
      const th = k / M * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), nx = sn >= 0 ? (S.sx || 3) : 7, ny = sn >= 0 ? (S.sy || 2.6) : 7;
      let x = w * Math.sign(cs) * Math.pow(Math.abs(cs), 2 / nx), y = ym + hh * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / ny);
      const q = (y - ym) / hh; x *= q > 0 ? 1 - 0.075 * q * q : 1 - 0.035 * q * q;
      x += Math.sign(x) * flareAt(S, D, z, q);
      if (cr && q > 0) y -= cr * q * (1 - smooth(0.42, 0.68, Math.abs(x) / w));
      if (archY > 0 && Math.abs(x) > w - 0.34 && y < archY) y = Math.min(archY, top - 0.08);
      const da = D.hL - az; if (da < RR) { const kq = 1 - Math.sqrt(Math.max(0, 1 - ((RR - da) / RR) ** 2)), ex = RR * 0.9 * kq; x *= Math.max(0.2, (w - ex) / w); y = ym + (y - ym) * Math.max(0.2, (hh - ex * 0.8) / hh); }
      ring.push([x, y, z]);
    }
    st.push(ring);
  }
  return loftGeo(st, M, true, true, true); // Flächen nach aussen orientieren
}
function cabinRing(S, D, z, part) {
  const hw = (y) => (S.W * S.roofW / 2) * (1 - 0.17 * smooth(S.b, S.H, y));
  let T;
  if (z >= D.xt) { const t = Math.min(1, (D.xw - z) / (D.xw - D.xt)); T = D.y0 + (S.H - D.y0) * (1 - Math.pow(1 - t, 1.35)); }
  else if (z <= D.xrt) { const t = Math.max(0, (z - D.xb) / (D.xrt - D.xb)); T = D.y0 + (S.H - D.y0) * (1 - Math.pow(1 - t, 1.6)); }
  else T = S.H;
  T = Math.max(D.y0, T); const ht = T - D.y0, rc = Math.min(0.09, ht * 0.45), pts = [];
  const side = (s, n, rev) => { const o = []; for (let i = 0; i <= n; i++) { const y = D.y0 + (ht - rc) * i / n; o.push([s * hw(y), y]); } return rev ? o.reverse() : o; };
  const hT = hw(T) - rc, corner = (s, n, rev) => { const o = []; for (let i = 1; i < n; i++) { const a = i / n * Math.PI / 2; o.push([s * (hT + rc * Math.cos(a)), T - rc + rc * Math.sin(a)]); } return rev ? o.reverse() : o; };
  const roofP = (n) => { const o = []; for (let i = 0; i <= n; i++) { const x = -hT + 2 * hT * i / n; o.push([x, T + 0.025 * (1 - (x / (hT + 1e-3)) ** 2) * Math.min(1, ht / 0.3)]); } return o; };
  const all = [...side(-1, 5), ...corner(-1, 4, true), ...roofP(8), ...corner(1, 4), ...side(1, 5, true)];
  return all.map((p) => [p[0], p[1], z]);
}
function cabinStrip(S, za, zb, i0, i1, off) {
  const D = carDims(S), st = [];
  for (const z of sstep(12, Math.max(D.xb, za), Math.min(D.xw, zb))) st.push(cabinRing(S, D, z).slice(i0, i1 + 1).map(([x, y, zz]) => [x * (1 + off), y + off * 0.5, zz]));
  const g = loftGeo(st, st[0].length, false, false); g.index.array.reverse(); g.computeVertexNormals(); return g;
}
function cabinLoft(S, part, off) {
  const D = carDims(S), st = []; let za = D.xb, zb = D.xw;
  if (part === "roof") { za = D.xrt + 0.02; zb = D.xt - 0.02; }
  const zs = sstep(30, za, zb);
  for (const z of zs) {
    let r = cabinRing(S, D, z);
    if (part === "roof") r = r.slice(8, 19);
    if (off) r = r.map(([x, y, zz]) => [x * (1 + off), y + off * 0.6, zz]);
    st.push(r);
  }
  return loftGeo(st, st[0].length, false, false);
}
/* Leuchten mit Gehäuse, klarer Abdeckung, Projektoren und Tagfahrlicht statt flacher weisser Kästen */
const lampHouse = new THREE.MeshPhysicalMaterial({ color: 0x1a1e24, metalness: 0.9, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02 });
const tailHouse = new THREE.MeshPhysicalMaterial({ color: 0x3a0508, metalness: 0.2, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.02 });
const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x6f7c88, metalness: 1, roughness: 0.05, envMapIntensity: 0.9 });
const projMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 3 });
function lampDetail(h) {
  h.geometry.computeBoundingBox(); const bb = h.geometry.boundingBox, w = bb.max.x - bb.min.x, ht = bb.max.y - bb.min.y, zf = bb.max.z * Math.sign(h.position.z) + 0.002, sg = Math.sign(h.position.z), [kind, side, tailM] = h.userData.lamp;
  const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (sg < 0) o.rotation.y = Math.PI; h.add(o); return o; };
  if (kind === "head") {
    const n = w > 0.3 ? 2 : 1, rr = Math.min(ht * 0.36, 0.045);
    for (let i = 0; i < n; i++) { const x = (n === 1 ? 0 : (i - 0.5) * w * 0.42) - side * w * 0.08; const c = add(new THREE.CylinderGeometry(rr, rr, 0.012, 20), projMat, x, -ht * 0.06, zf); c.rotation.x = Math.PI / 2; const ring = add(new THREE.TorusGeometry(rr * 1.25, rr * 0.22, 6, 20), chromeMat, x, -ht * 0.06, zf); }
    add(new THREE.BoxGeometry(w * 0.9, Math.max(0.01, ht * 0.14), 0.01), headMat, 0, ht * 0.36, zf); // Tagfahrlicht-Leiste
    const lens = add(new THREE.BoxGeometry(w * 1.02, ht * 1.04, 0.012), lensMat, 0, 0, zf + 0.008);
  } else {
    const segs = Math.max(3, Math.round(w / 0.09));
    for (let i = 0; i < segs; i++) { const x = -w / 2 + (i + 0.5) * w / segs; if (Math.abs(x) < w * 0.14) continue; add(new THREE.BoxGeometry(w / segs * 0.7, ht * 0.32, 0.01), tailM, x, ht * 0.12, zf); }
    add(new THREE.BoxGeometry(w * 0.96, ht * 0.12, 0.01), tailM, 0, -ht * 0.3, zf);
    add(new THREE.BoxGeometry(w * 1.02, ht * 1.04, 0.012), lensMat, 0, 0, zf + 0.008);
  }
}
const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 2 });
function fitEnds(body, S, skip) { // Lichter, Gitter, Stossfänger an die gerundete Front/Heck anpassen
  const hL = S.L / 2, bb = new THREE.Box3();
  for (const m of body.children) {
    if (!m.isMesh || skip.includes(m) || m.userData.keep || Math.abs(m.position.z) < hL - 0.2 || m.position.y > S.b + 0.02 || m.geometry.type === "BufferGeometry") continue;
    const sg = Math.sign(m.position.z), top = sg > 0 ? S.b - 0.2 : S.b - 0.1, bot = S.c + 0.12, ym = (top + bot) / 2, hh = (top - bot) / 2, q = (m.position.y - ym) / hh;
    const xf = q > 0 ? Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, q), 2.6)), 1 / 3) * (1 - 0.075 * q * q) : Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, -q), 7)), 1 / 7);
    const lim = S.W / 2 * 0.79 * xf * 0.95;
    m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox); const half = (bb.max.x - bb.min.x) / 2 * Math.abs(m.scale.x), dep = (bb.max.z - bb.min.z) / 2;
    if (Math.abs(m.position.x) + half > lim) { if (Math.abs(m.position.x) < 0.05) m.scale.x *= Math.max(0.2, lim / half); else m.position.x = Math.sign(m.position.x) * Math.max(half, lim - half); }
    if (Math.abs(m.position.z) > hL - 0.05) m.position.z = sg * (hL + Math.min(dep, 0.03) + 0.004);
  }
}
/* Eigene Designs: Rallye-Raid "Gravel X" und Fliessheck "Kamm GT" */
function gravelKit(body, S, paint, uppers, rimMat) {
  const D = carDims(S), tube = new THREE.MeshStandardMaterial({ color: 0x1b1e22, metalness: 0.6, roughness: 0.45 });
  // Dachträger mit Querstreben und Lichtleiste
  const rz0 = D.xrt + 0.05, rz1 = D.xt - 0.05, ry = S.H + 0.12, rw = S.W * S.roofW * 0.4;
  for (const sx of [-1, 1]) { const g = new THREE.CylinderGeometry(0.022, 0.022, rz1 - rz0, 8); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, tube); m.position.set(sx * rw, ry, (rz0 + rz1) / 2); body.add(m); uppers.push(m); }
  for (let k = 0; k <= 4; k++) { const g = new THREE.CylinderGeometry(0.016, 0.016, rw * 2, 6); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, tube); m.position.set(0, ry, rz0 + (rz1 - rz0) * k / 4); body.add(m); uppers.push(m); }
  for (const sx of [-1, 1]) for (const z of [rz0, rz1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), tube); m.position.set(sx * rw, S.H + 0.06, z); body.add(m); uppers.push(m); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(rw * 1.9, 0.07, 0.08), tube); bar.position.set(0, ry + 0.05, rz1 + 0.03); body.add(bar); uppers.push(bar);
  const lb = new THREE.Mesh(new THREE.BoxGeometry(rw * 1.75, 0.035, 0.02), headMat); lb.position.set(0, ry + 0.05, rz1 + 0.075); body.add(lb); uppers.push(lb);
  const bag = new THREE.Mesh(new THREE.BoxGeometry(rw * 1.4, 0.2, (rz1 - rz0) * 0.55), new THREE.MeshStandardMaterial({ color: 0x4a5a3c, roughness: 0.95 })); bag.position.set(0, ry + 0.11, (rz0 + rz1) / 2 - 0.1); body.add(bag); uppers.push(bag);
  // Reserverad am Heck
  const sp = makeWheel(S.wr * 0.95, 0.28, 0.6, rimMat, 1, 0, 2); sp.rotation.y = Math.PI / 2; sp.position.set(0, S.c + 0.42, -D.hL - 0.16); body.add(sp);
  // Unterfahrschutz, Kotflügelverbreiterungen in Schwarz, Schmutzfänger, Seilwinde
  const skid = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.72, 0.04, 0.7), new THREE.MeshStandardMaterial({ color: 0x9aa1a8, metalness: 0.85, roughness: 0.3 })); skid.position.set(0, S.c - 0.06, D.hL - 0.45); skid.rotation.x = 0.22; body.add(skid);
  const flare = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.85 });
  for (const z of [D.zf, D.zr]) for (const sx of [-1, 1]) { const g = new THREE.TorusGeometry(D.Ra + 0.02, 0.05, 6, 18, Math.PI); const m = new THREE.Mesh(g, flare); m.rotation.y = Math.PI / 2; m.scale.z = 2.2; m.position.set(sx * (S.W / 2 + S.fl * 0.7), S.wr, z); body.add(m); }
  const winch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.14), tube); winch.position.set(0, S.c + 0.1, D.hL + 0.06); body.add(winch);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd42a2a })); hook.position.set(0, S.c + 0.02, D.hL + 0.14); body.add(hook);
  // Zwei Zusatzscheinwerfer auf der Haube
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 18), headMat); l.rotation.x = Math.PI / 2; l.position.set(sx * 0.42, S.b - 0.02, D.hL - 0.3); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 18), tube); h.rotation.x = Math.PI / 2; h.position.set(sx * 0.42, S.b - 0.02, D.hL - 0.34); body.add(h, l); }
}
function kammKit(body, S, paint, uppers, tail) {
  const D = carDims(S);
  // durchgehendes Lichtband vorn und hinten, Abrisskante, Lamellen über der Heckscheibe
  const fb = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.62, 0.022, 0.02), headMat); fb.position.set(0, S.b - 0.24, D.hL + 0.008); body.add(fb);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.74, 0.04, 0.02), tail); rb.position.set(0, S.b - 0.14, -D.hL - 0.008); body.add(rb);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.8, 0.03, 0.16), paint); lip.position.set(0, S.b - 0.04, -D.hL + 0.06); lip.rotation.x = 0.2; body.add(lip);
  for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6, z = D.xb + (D.xrt - D.xb) * t, y = D.y0 + (S.H - D.y0) * (1 - Math.pow(1 - t, 1.6)) + 0.03; const sl = new THREE.Mesh(new THREE.BoxGeometry(S.W * S.roofW * 0.7, 0.012, 0.07), glossBlack); sl.position.set(0, y, z); sl.rotation.x = -0.5; body.add(sl); uppers.push(sl); }
  // Haubenhutzen und seitliche Lufteinlässe
  for (const sx of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.42), glossBlack); v.position.set(sx * 0.3, S.b - 0.05, D.hL - 0.8); body.add(v); }
  for (const sx of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.34), grilleMat); v.position.set(sx * (S.W / 2 * 0.97 + 0.012), S.c + 0.32, D.zr + D.Ra + 0.32); body.add(v); }
}
/* Rallye-Ikonen, Supersportwagen und Hypercars: eigene, seriennahe Entwürfe mit erfundenen Namen (keine echten Marken, Logos oder 1:1-Kopien) */
function sideDecal(body, S, tex, y0, y1, zA, zB) {
  const dm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.3, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const D = carDims(S), z0 = zA !== undefined ? zA : D.zr + D.Ra + 0.04, z1 = zB !== undefined ? zB : D.zf - D.Ra - 0.04, ym = (S.b + S.c) / 2, hh = (S.b - S.c) / 2;
  const nx = S.sx || 3, sideX = (y) => { const q = (y - ym) / hh; return S.W / 2 * (q > 0 ? Math.pow(Math.max(0, 1 - Math.pow(q, nx === 3 ? 2.6 : (S.sy || 2.6))), 1 / nx) * (1 - 0.075 * q * q) : Math.pow(Math.max(0, 1 - Math.pow(-q, 7)), 1 / 7) * (1 - 0.035 * q * q)); };
  for (const s of [-1, 1]) {
    const pos = [], uv = [], idx = [], NZ = 20, NY = 8;
    for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NY; j++) { const z = z0 + (z1 - z0) * i / NZ, y = y0 + (y1 - y0) * j / NY; pos.push(s * (sideX(y) + flareAt(S, D, z, (y - ym) / hh) + 0.006), y, z); uv.push(s > 0 ? 1 - i / NZ : i / NZ, j / NY); }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, b = a + NY + 1; if (s > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    body.add(new THREE.Mesh(g, dm));
  }
}
const KIT_TEX = {};
function stripeTex(kind, num) {
  const key = kind + num; if (KIT_TEX[key]) return KIT_TEX[key];
  return (KIT_TEX[key] = canvasTex(1024, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const band = (y, hh, col) => { g.fillStyle = col; g.fillRect(0, y, w, hh); };
    if (kind === "b4") { band(150, 26, "#e2483d"); band(184, 12, "#f2b33d"); band(204, 8, "#1c2733"); }
    if (kind === "wrc") { g.fillStyle = "#1c2733"; g.beginPath(); g.moveTo(0, h); g.lineTo(w, h); g.lineTo(w, 150); g.bezierCurveTo(700, 120, 300, 230, 0, 170); g.fill(); g.fillStyle = "#2BB3C0"; g.beginPath(); g.moveTo(0, 160); g.bezierCurveTo(300, 220, 700, 110, w, 140); g.lineTo(w, 128); g.bezierCurveTo(700, 98, 300, 206, 0, 148); g.fill(); }
    if (kind === "wedge") { band(96, 34, "#2a5bd7"); band(136, 12, "#f2f4f6"); band(152, 34, "#e2483d"); }
    if (kind === "gp") { g.fillStyle = "rgba(20,24,30,.85)"; g.fillRect(0, 196, w, 40); }
    if (num) { g.fillStyle = "#fff"; g.beginPath(); g.arc(560, 92, 64, 0, 7); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#111"; g.font = "900 86px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(num, 560, 98); }
  }, false));
}
function carKit(id, body, S, paint, uppers, tail, look) {
  const D = carDims(S), hL = D.hL;
  const beam = (x, y0, z0, y1, z1, w, h) => { const o = box(w, h, Math.hypot(y1 - y0, z1 - z0), paint, x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(y0 - y1, z1 - z0)); uppers.push(o); };
  const box = (w, h, d, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; body.add(o); return o; };
  const cyl = (r, l, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 20), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); body.add(o); return o; };
  const tailM = tail, hood = (z) => { if (z <= D.xw) return S.b; const t = (z - D.xw) / (hL - D.xw); return S.b - (S.hd || 0.2) * Math.pow(t, 1.7); };
  const spots = (n, y, z, r) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * r * 2.6; cyl(r * 1.18, 0.07, glossBlack, x, y, z - 0.02); cyl(r, 0.08, headMat, x, y, z); } };
  const flaps = () => { const fm = new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.9, side: THREE.DoubleSide }); for (const s of [-1, 1]) for (const z of [D.zf - S.wr - 0.12, D.zr - S.wr - 0.12]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), fm); f.position.set(s * (S.W / 2 - 0.2), 0.15, z); body.add(f); } };
  const wing = (wy, wz, span, chord, swan, endM) => {
    if (look.wing) return; // GT-Heckflügel aus dem Tuning sitzt an seiner Stelle
    const f = box(span, 0.045, chord, carbonMat, 0, wy, wz, -0.1); f.geometry.computeVertexNormals();
    box(span * 0.98, 0.02, chord * 0.45, carbonMat, 0, wy + 0.06, wz - chord * 0.35, -0.38);
    for (const s of [-1, 1]) {
      box(0.022, 0.2, chord + 0.08, endM || paint, s * span / 2, wy + 0.03, wz);
      if (swan) { box(0.03, 0.12, 0.08, carbonMat, s * span * 0.27, wy + 0.08, wz + 0.02); box(0.03, wy + 0.06 - S.b, 0.07, carbonMat, s * span * 0.27, (wy + S.b) / 2 + 0.03, wz + 0.16, 0.35); }
      else box(0.035, wy - S.b + 0.04, 0.12, carbonMat, s * span * 0.28, (wy + S.b) / 2 - 0.02, wz + 0.04);
    }
  };
  const diffuser = (n, h) => { box(S.W * 0.82, 0.03, 0.5, carbonMat, 0, S.c + 0.02, -hL + 0.22, 0.12); for (let i = 0; i < n; i++) box(0.02, h, 0.46, carbonMat, (i - (n - 1) / 2) * S.W * 0.78 / (n - 1), S.c + h / 2, -hL + 0.22); };
  const splitter = (k) => { box(S.W * k, 0.025, 0.24, carbonMat, 0, S.c + 0.01, hL - 0.08); for (const s of [-1, 1]) box(0.02, 0.07, 0.22, carbonMat, s * S.W * k * 0.48, S.c + 0.04, hL - 0.1); };
  const canards = () => { for (const s of [-1, 1]) for (const [dy, dz] of [[0.04, 0], [0.13, -0.05]]) box(0.2, 0.015, 0.1, carbonMat, s * (S.W / 2 - 0.12), S.c + 0.2 + dy, hL - 0.14 + dz, 0, s * 0.35, -s * 0.18); };
  const sideIntake = (z, h, l) => { for (const s of [-1, 1]) { const fx = flareAt(S, D, z, 0) * 0.8; box(0.05, h, l, glossBlack, s * (S.W / 2 * 0.955 + fx), S.c + 0.26 + h / 2, z); box(0.03, h * 0.8, l * 0.85, grilleMat, s * (S.W / 2 * 0.97 + fx), S.c + 0.26 + h / 2, z - 0.02); } };
  const ledBar = (y, w, z) => box(w, 0.02, 0.025, headMat, 0, y, z);
  // Rücklicht-Band folgt der gerundeten Heckkontur (früher ein gerader Balken, dessen Enden in der Luft standen)
  const effHalf = (z, y) => { const w = bodyHalf(S, D, z), top = bodyTop(S, D, z), bot = S.c + 0.12 * smooth(hL - 0.4, hL, Math.abs(z)), ym = (top + bot) / 2, hh = (top - bot) / 2, q = Math.max(-1, Math.min(1, (y - ym) / hh)), ny = q >= 0 ? (S.sy || 2.6) : 7, nx = q >= 0 ? (S.sx || 3) : 7, sn = Math.pow(Math.abs(q), ny / 2), cs = Math.sqrt(Math.max(0, 1 - sn * sn));
    let x = w * Math.pow(cs, 2 / nx) * (q > 0 ? 1 - 0.075 * q * q : 1 - 0.035 * q * q); const da = hL - Math.abs(z), RR = 0.17; if (da < RR) { const kq = 1 - Math.sqrt(Math.max(0, 1 - ((RR - da) / RR) ** 2)); x *= Math.max(0.2, (w - RR * 0.9 * kq) / w); } return x; };
  const rearZ = (x, y) => { for (let z = -hL; z < -hL + 0.9; z += 0.01) if (effHalf(z, y) >= Math.abs(x)) return z; return -hL + 0.9; };
  const tailBar = (y, w, h) => { const xm = Math.min(w / 2, effHalf(-hL + 0.6, y) * 0.94), pts = []; for (let i = 0; i <= 16; i++) { const x = -xm + 2 * xm * i / 16; pts.push(new THREE.Vector3(x, y, rearZ(x, y) - 0.006)); }
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, Math.max(0.009, (h || 0.035) / 2), 6, false), tailM); t.scale.y = 1; t.userData.keep = 1; body.add(t); return t; };
  const louvers = (z0, z1, n, wdt) => { for (let k = 0; k < n; k++) { const z = z0 + (z1 - z0) * k / (n - 1); box(wdt, 0.012, 0.05, glossBlack, 0, S.b + 0.012, z, -0.35); } };
  const fin = (h, len) => { const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(-len, 0); fs.lineTo(-len, h); fs.quadraticCurveTo(-len * 0.4, h * 0.55, 0, 0); const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.025, bevelEnabled: false }); fg.rotateY(-Math.PI / 2); fg.translate(0.012, 0, 0); const fm = new THREE.Mesh(fg, paint); fm.position.set(0, S.H - 0.02, D.xrt + 0.1); body.add(fm); uppers.push(fm); };
  if (id === "b4") { // 80er-Gruppe-B-Stil: kantige Kotflügel, Lampenkanzel, Dachlüfter, Heckspoiler, Streifen
    sideDecal(body, S, stripeTex("b4", "7"), S.c + 0.12, S.b - 0.05);
    for (const z of [hL + 0.06, -hL - 0.07]) box(S.W * 0.96, 0.16, 0.1, darkMat, 0, S.c + 0.12, z);
    spots(4, S.c + 0.36, hL + 0.1, 0.075);
    box(S.W * 0.86, 0.035, 0.24, paint, 0, S.H - 0.02, D.xrt - 0.04, 0.12); uppers.push(body.children[body.children.length - 1]);
    for (const s of [-1, 1]) box(0.03, 0.1, 0.16, paint, s * S.W * 0.4, S.H - 0.06, D.xrt - 0.06);
    box(0.5, 0.06, 0.3, glossBlack, 0, S.H + 0.03, (D.xt + D.xrt) / 2 + 0.1); uppers.push(body.children[body.children.length - 1]);
    louvers(hL - 0.75, hL - 0.45, 4, 0.5); flaps();
    for (const s of [-1, 1]) box(0.012, 0.06, 0.32, grilleMat, s * (S.W / 2 * 0.98 + 0.01), S.b - 0.12, D.zr + D.Ra + 0.25);
  }
  if (id === "wrc") { // 90er-Werks-Limousine: Haubenhutze, hoher Heckflügel, Dachhutze, Zusatzlicht, Dekor
    sideDecal(body, S, stripeTex("wrc", "5"), S.c + 0.12, S.b - 0.04);
    box(0.46, 0.07, 0.4, paint, 0, hood(hL - 0.75) + 0.03, hL - 0.75, 0.05); box(0.4, 0.05, 0.02, grilleMat, 0, hood(hL - 0.55) + 0.04, hL - 0.55);
    for (const s of [-1, 1]) box(0.16, 0.012, 0.3, glossBlack, s * 0.42, hood(hL - 0.5) + 0.01, hL - 0.5, 0.06);
    wing(S.b + 0.34, -hL + 0.25, S.W * 0.9, 0.3, false);
    box(0.3, 0.07, 0.3, paint, 0, S.H + 0.04, D.xt - 0.2); uppers.push(body.children[body.children.length - 1]);
    spots(2, S.c + 0.3, hL + 0.09, 0.08); flaps();
    box(S.W * 0.7, 0.03, 0.6, new THREE.MeshStandardMaterial({ color: 0x8d949b, metalness: 0.8, roughness: 0.35 }), 0, S.c - 0.04, hL - 0.45, 0.18);
  }
  if (id === "wedge") { // 70er-Keil: Lichtkanzel, Heckjalousie, Dachspoiler, Tricolore-Streifen
    sideDecal(body, S, stripeTex("wedge", "1"), S.c + 0.1, S.b - 0.04);
    box(S.W * 0.62, 0.1, 0.12, glossBlack, 0, hood(hL - 0.3) + 0.06, hL - 0.3); spots(4, hood(hL - 0.3) + 0.06, hL - 0.23, 0.05);
    for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7, z = D.xb + (D.xrt - D.xb) * t, y = D.y0 + (S.H - D.y0) * (1 - Math.pow(1 - t, 1.6)) + 0.04; box(S.W * S.roofW * 0.8, 0.014, 0.07, glossBlack, 0, y, z, -0.45); uppers.push(body.children[body.children.length - 1]); }
    box(S.W * 0.72, 0.03, 0.2, paint, 0, S.H + 0.02, D.xrt + 0.02, 0.18); uppers.push(body.children[body.children.length - 1]);
    box(S.W * 0.9, 0.04, 0.16, paint, 0, S.b + 0.02, -hL + 0.08, 0.3);
    for (const s of [-1, 1]) cyl(0.07, 0.03, tailM, s * S.W * 0.34, S.b - 0.16, -hL - 0.04);
    flaps();
  }
  if (id === "saetta") { // Mittelmotor-Supersportler: Y-Lichter, Seitenkiemen, Motorabdeckung mit Lamellen, Spoiler
    for (const s of [-1, 1]) { box(0.36, 0.018, 0.03, headMat, s * S.W * 0.31, hood(hL - 0.06) - 0.1, hL - 0.03, 0, s * 0.25, s * 0.12); box(0.16, 0.018, 0.03, headMat, s * S.W * 0.36, hood(hL - 0.06) - 0.17, hL - 0.04, 0, 0, -s * 0.9); }
    sideIntake(D.zr + D.Ra + 0.45, 0.22, 0.55); louvers(D.xb - 0.05, -hL + 0.4, 6, S.W * 0.5);
    box(S.W * 0.86, 0.03, 0.22, carbonMat, 0, S.b + 0.05, -hL + 0.14, -0.2);
    for (const s of [-1, 1]) { box(0.28, 0.03, 0.03, tailM, s * S.W * 0.3, S.b - 0.12, -hL - 0.01, 0, 0, s * 0.18); box(0.03, 0.12, 0.03, tailM, s * S.W * 0.42, S.b - 0.17, -hL - 0.01); }
    diffuser(5, 0.16); splitter(0.92);
  }
  if (id === "gtnord") { // Frontmotor-GT: Powerdome, Kotflügelkiemen, Entenbürzel, Lichtband
    box(0.7, 0.05, D.xw * 0.7 + 0.6, paint, 0, S.b - 0.01, (hL + D.xw) / 2 - 0.25, 0.04);
    for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) box(0.012, 0.045, 0.16, glossBlack, s * (S.W / 2 * 0.97 + 0.006), S.b - 0.16 - k * 0.06, D.zf - D.Ra - 0.25); box(0.12, 0.012, 0.35, glossBlack, s * 0.42, hood(hL - 0.9) + 0.005, hL - 0.9, 0.04); }
    for (const s of [-1, 1]) box(0.34, 0.03, 0.03, headMat, s * S.W * 0.33, S.b - 0.18, hL - 0.04, 0, s * 0.3, 0);
    box(S.W * 0.84, 0.035, 0.14, paint, 0, S.b + 0.03, -hL + 0.07, 0.3); tailBar(S.b - 0.1, S.W * 0.8);
    diffuser(4, 0.12);
  }
  if (id === "kaze") { // Japanischer Supersportler: fliegende C-Säule, Lichtband vorn, Seiteneinlass
    ledBar(hood(hL - 0.04) - 0.08, S.W * 0.86, hL + 0.01);
    for (const s of [-1, 1]) beam(s * S.W * S.roofW * 0.43, S.b + 0.01, D.xb - 0.3, S.H - 0.03, D.xrt + 0.12, 0.05, 0.08);
    sideIntake(D.zr + D.Ra + 0.4, 0.2, 0.6); tailBar(S.b - 0.08, S.W * 0.9, 0.03);
    wing(S.b + 0.16, -hL + 0.2, S.W * 0.8, 0.22, false, carbonMat); diffuser(5, 0.13); splitter(0.88);
  }
  if (id === "vortex") { // Hypercar: Dach-Lufteinlass, Schwanenhals-Flügel, Canards, grosser Diffusor
    for (const s of [-1, 1]) box(0.3, 0.016, 0.03, headMat, s * S.W * 0.33, hood(hL - 0.05) - 0.11, hL - 0.03, 0, s * 0.3, 0);
    const sc = box(0.32, 0.12, 0.5, paint, 0, S.H + 0.05, D.xrt + 0.05); uppers.push(sc); const sm = box(0.24, 0.07, 0.02, grilleMat, 0, S.H + 0.06, D.xrt + 0.31); uppers.push(sm);
    sideIntake(D.zr + D.Ra + 0.4, 0.26, 0.62); louvers(D.xb - 0.1, -hL + 0.5, 5, S.W * 0.42);
    wing(S.b + 0.42, -hL + 0.22, S.W * 0.94, 0.32, true, carbonMat); canards(); diffuser(6, 0.2); splitter(0.98);
    for (const s of [-1, 1]) { const x = s * Math.min(S.W * 0.4, effHalf(-hL + 0.3, S.b - 0.14) * 0.92); box(0.03, 0.14, 0.04, tailM, x, S.b - 0.14, rearZ(x, S.b - 0.14) - 0.01); }
    tailBar(S.b - 0.07, S.W * 0.7, 0.025);
  }
  if (id === "zenit") { // Aerodynamisches Elektro-Hypercar: Haubenkanal, Strebepfeiler, Aktivspoiler
    box(0.5, 0.03, 0.4, glossBlack, 0, hood(hL - 0.55) + 0.006, hL - 0.55, 0.12); box(0.46, 0.04, 0.02, grilleMat, 0, hood(hL - 0.75) + 0.02, hL - 0.75);
    ledBar(hood(hL - 0.04) - 0.1, S.W * 0.7, hL + 0.005);
    for (const s of [-1, 1]) { beam(s * S.W * S.roofW * 0.43, S.b + 0.01, D.xb - 0.25, S.H - 0.03, D.xrt + 0.12, 0.04, 0.06); box(0.06, 0.07, S.L * 0.42, carbonMat, s * (S.W / 2 * 0.95 + 0.03), S.c + 0.04, 0); }
    box(S.W * 0.84, 0.03, 0.26, carbonMat, 0, S.b + 0.1, -hL + 0.2, -0.22); for (const s of [-1, 1]) box(0.03, 0.1, 0.1, carbonMat, s * S.W * 0.3, S.b + 0.05, -hL + 0.22);
    tailBar(S.b - 0.09, S.W * 0.9, 0.022); diffuser(6, 0.18); splitter(0.95);
  }
  if (id === "tempesta") { // Rennstrecken-Hypercar: Haifischflosse, riesiger Flügel, Tauchplatten, Dachhutze
    fin(0.42, 1.5);
    const sc = box(0.28, 0.14, 0.42, carbonMat, 0, S.H + 0.06, D.xrt + 0.12); uppers.push(sc);
    wing(S.b + 0.55, -hL + 0.28, S.W * 1.0, 0.38, true, carbonMat); canards(); canards();
    sideIntake(D.zr + D.Ra + 0.45, 0.28, 0.7); diffuser(7, 0.24); splitter(1.04);
    for (const s of [-1, 1]) box(0.26, 0.016, 0.03, headMat, s * S.W * 0.34, hood(hL - 0.05) - 0.09, hL - 0.03, 0, s * 0.35, 0);
    tailBar(S.b - 0.05, S.W * 0.86, 0.02);
    sideDecal(body, S, stripeTex("gp", "24"), S.c + 0.1, S.b - 0.05);
  }
  // ---- Hypercars nach Vorbild-Merkmalen (eigene Namen, keine Logos) ----
  const sideX = (z, y) => { const w = bodyHalf(S, D, z), top = bodyTop(S, D, z), bot = S.c + 0.12 * smooth(hL - 0.4, hL, Math.abs(z)), ym = (top + bot) / 2, hh = (top - bot) / 2, q = Math.max(-1, Math.min(1, (y - ym) / hh)), ny = q >= 0 ? (S.sy || 2.6) : 7, nx = q >= 0 ? (S.sx || 3) : 7, sn = Math.pow(Math.abs(q), ny / 2), cs = Math.sqrt(Math.max(0, 1 - sn * sn));
    return w * Math.pow(cs, 2 / nx) * (q > 0 ? 1 - 0.075 * q * q : 1 - 0.035 * q * q) + flareAt(S, D, z, q); };
  const topAt = (z, x = 0) => { const w = bodyHalf(S, D, z), cr = crownAt(S, D, z), top = bodyTop(S, D, z) + cr, bot = S.c + 0.12 * smooth(hL - 0.4, hL, Math.abs(z)), ym = (top + bot) / 2, hh = (top - bot) / 2, r = Math.min(0.999, Math.abs(x) / w), nx = S.sx || 3, ny = S.sy || 2.6;
    const cs = Math.pow(r, nx / 2), sn = Math.sqrt(1 - cs * cs), q = Math.pow(sn, 2 / ny); return ym + hh * q - cr * q * (1 - smooth(0.42, 0.68, r)); }; // Oberfläche der Karosserie bei Breite x
  const holeM = new THREE.MeshBasicMaterial({ color: 0x030405 });
  const rearPanel = (w, h, y) => box(w, h, 0.03, glossBlack, 0, y, -hL - 0.005);
  if (id === "nova") { // Elektro-Hypercar: schmale Lichtfugen mit senkrechtem Tagfahrlicht, Haubenkanäle, Luftkanal hinter der Tür, Aktivflügel
    for (const s of [-1, 1]) { box(0.34, 0.014, 0.03, headMat, s * S.W * 0.32, hood(hL - 0.05) - 0.1, hL - 0.035, 0, s * 0.28, 0); box(0.014, 0.1, 0.03, headMat, s * S.W * 0.21, hood(hL - 0.05) - 0.16, hL - 0.025); }
    box(S.W * 0.6, 0.12, 0.04, grilleMat, 0, S.c + 0.2, hL - 0.02);
    for (const s of [-1, 1]) box(0.34, 0.012, 0.4, glossBlack, s * 0.34, hood(hL - 0.62) + 0.007, hL - 0.62, 0.1);
    sideIntake(D.zr + D.Ra + 0.5, 0.3, 0.78);
    for (const s of [-1, 1]) box(0.03, 0.045, D.zf - D.zr - 2 * D.Ra - 0.25, carbonMat, s * (sideX(0, S.c + 0.1) + 0.012), S.c + 0.08, (D.zf + D.zr) / 2);
    wing(S.b + 0.15, -hL + 0.2, S.W * 0.84, 0.24, false, carbonMat);
    tailBar(S.b - 0.07, S.W * 0.92, 0.02); diffuser(6, 0.2); splitter(0.96);
  }
  if (id === "venturi") { // Sehr flach: Luftkanal durch die Nase, zwei Tunnel durch die hinteren Kotflügel mit Ring-Rücklichtern
    for (const s of [-1, 1]) box(0.3, 0.014, 0.03, headMat, s * S.W * 0.34, hood(hL - 0.05) - 0.08, hL - 0.035, 0, s * 0.35, 0);
    box(S.W * 0.46, 0.012, 0.5, glossBlack, 0, hood(hL - 0.42) + 0.007, hL - 0.42, 0.16);
    box(S.W * 0.72, 0.1, 0.04, grilleMat, 0, S.c + 0.18, hL - 0.02);
    sideIntake(D.zr + D.Ra + 0.5, 0.3, 0.8);
    rearPanel(S.W * 0.84, S.b - S.c - 0.2, (S.b + S.c) / 2 - 0.02);
    for (const s of [-1, 1]) { const x = s * S.W * 0.29, y = S.b - 0.2;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), holeM); hole.scale.y = 0.78; hole.rotation.y = Math.PI; hole.position.set(x, y, -hL - 0.024); body.add(hole);
      for (const [r, t, dz] of [[0.155, 0.02, -0.03], [0.1, 0.01, -0.026]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 36), tailM); ring.scale.y = 0.78; ring.position.set(x, y, -hL + dz); body.add(ring); }
      const z0 = D.zr + 0.15; box(0.3, 0.012, 0.62, holeM, x, topAt(z0, x) + 0.008, z0, -0.12); box(0.34, 0.03, 0.04, carbonMat, x, topAt(z0 + 0.33, x) + 0.015, z0 + 0.32); }
    box(S.W * 0.3, 0.02, 0.2, carbonMat, 0, S.b + 0.01, -hL + 0.14, -0.15);
    diffuser(4, 0.2); splitter(0.98);
  }
  if (id === "arco") { // Luxus-Hypercar: Hufeisen-Grill, je vier LED-Augen, C-Bogen an der Flanke, Dachfinne, Lichtband hinten
    const shoe = (k) => { const p = new THREE.Shape(); p.moveTo(-0.15 * k, 0.13 * k); p.lineTo(0.15 * k, 0.13 * k); p.quadraticCurveTo(0.175 * k, 0.13 * k, 0.17 * k, 0.06 * k); p.quadraticCurveTo(0.14 * k, -0.12 * k, 0, -0.15 * k); p.quadraticCurveTo(-0.14 * k, -0.12 * k, -0.17 * k, 0.06 * k); p.quadraticCurveTo(-0.175 * k, 0.13 * k, -0.15 * k, 0.13 * k); return p; };
    const gy = (hood(hL - 0.02) + S.c + 0.12) / 2 + 0.01, ring = shoe(1); ring.holes.push(shoe(0.84));
    const fill = new THREE.Mesh(new THREE.ExtrudeGeometry(shoe(0.86), { depth: 0.1, bevelEnabled: false }), grilleMat); fill.position.set(0, gy, hL - 0.14); body.add(fill);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.12, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), chromeMat); rim.position.set(0, gy, hL - 0.13); body.add(rim);
    for (const s of [-1, 1]) { box(0.34, 0.07, 0.04, glossBlack, s * S.W * 0.31, hood(hL - 0.12) - 0.06, hL - 0.11, 0, s * 0.42, 0);
      for (let i = 0; i < 4; i++) cyl(0.026, 0.05, headMat, s * (S.W * 0.22 + i * 0.068), hood(hL - 0.12) - 0.055, hL - 0.075 - i * 0.055); }
    for (const s of [-1, 1]) { // C-Bogen: oben hinter der A-Säule nach hinten, hinter der Tür hinunter und am Schweller nach vorn
      const zt = D.xw - 0.15, zc = Math.max(D.zr + D.Ra + 0.3, D.xb + 0.25), pts = [[zt, S.b - 0.04], [(zt + zc) / 2 + 0.1, S.b - 0.03], [zc + 0.12, S.b - 0.12], [zc, (S.b + S.c) / 2 + 0.02], [zc + 0.14, S.c + 0.16], [zc + 0.6, S.c + 0.13], [D.zf - D.Ra - 0.15, S.c + 0.13]];
      const cv = new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(s * (sideX(z, y) + 0.006), y, z)));
      const c = new THREE.Mesh(new THREE.TubeGeometry(cv, 48, 0.016, 8, false), chromeMat); body.add(c); }
    beam(0, S.H + 0.012, D.xt - 0.05, S.H + 0.012, D.xrt + 0.02, 0.026, 0.05); beam(0, S.H + 0.005, D.xrt + 0.02, S.b + 0.02, D.xb - 0.05, 0.026, 0.05);
    rearPanel(S.W * 0.7, 0.16, S.c + 0.26); box(S.W * 0.66, 0.12, 0.02, grilleMat, 0, S.c + 0.26, -hL - 0.024);
    tailBar(S.b - 0.08, S.W * 0.95, 0.034);
    diffuser(5, 0.17); splitter(0.88);
  }
  if (id === "jarl") { // Rennstrecken-Hypercar: Bumerang-Flügel an oben angesetzten Schwanenhälsen, Kotflügel-Kiemen, Haubenschächte
    for (const s of [-1, 1]) { box(0.3, 0.016, 0.03, headMat, s * S.W * 0.33, hood(hL - 0.05) - 0.1, hL - 0.035, 0, s * 0.3, 0); box(0.12, 0.014, 0.03, headMat, s * S.W * 0.37, hood(hL - 0.05) - 0.15, hL - 0.06, 0, s * 0.3, -s * 0.5); }
    box(S.W * 0.7, 0.11, 0.04, grilleMat, 0, S.c + 0.2, hL - 0.02);
    for (const s of [-1, 1]) { box(0.26, 0.012, 0.36, glossBlack, s * 0.3, hood(hL - 0.55) + 0.007, hL - 0.55, 0.1);
      for (let k = 0; k < 5; k++) { const z = D.zf - 0.2 + k * 0.1; box(0.24, 0.012, 0.045, glossBlack, s * S.W * 0.34, topAt(z, S.W * 0.34) + 0.006, z, -0.3); } }
    sideIntake(D.zr + D.Ra + 0.45, 0.26, 0.62); canards(); canards();
    if (!look.wing) { const wy = S.b + 0.47, wz = -hL + 0.32, sp = S.W * 1.0, ch = 0.36;
      for (const s of [-1, 1]) { const half = box(sp / 2 + 0.02, 0.045, ch, carbonMat, s * sp / 4, wy - 0.035, wz, -0.1, 0, -s * 0.13); uppers.push(half);
        box(0.022, 0.22, ch + 0.1, carbonMat, s * sp / 2, wy - 0.1, wz);
        const hx = s * sp * 0.2; box(0.03, 0.05, 0.16, carbonMat, hx, wy + 0.03, wz + 0.02); box(0.03, wy + 0.03 - S.b, 0.08, carbonMat, hx, (wy + 0.03 + S.b) / 2, wz + 0.15, 0.32); } }
    tailBar(S.b - 0.08, S.W * 0.78, 0.022); for (const s of [-1, 1]) { const x = s * Math.min(S.W * 0.42, effHalf(-hL + 0.3, S.b - 0.15) * 0.92); box(0.03, 0.12, 0.03, tailM, x, S.b - 0.15, rearZ(x, S.b - 0.15) - 0.008); }
    diffuser(7, 0.26); splitter(1.04);
  }
  if (id === "freccia") { // Langheck-Hyper-GT: Tropfenform, schmale Lichter, kleine Nasenöffnung, biegsame Heckklappen, Lichtband am Heckende
    for (const s of [-1, 1]) box(0.26, 0.014, 0.03, headMat, s * S.W * 0.3, hood(hL - 0.06) - 0.08, hL - 0.045, 0, s * 0.4, 0);
    box(0.32, 0.06, 0.03, grilleMat, 0, S.c + 0.22, hL - 0.02);
    const zt = -hL + 0.24, ty = topAt(zt, bodyHalf(S, D, zt) * 0.45);
    for (const s of [-1, 1]) box(0.36, 0.012, 0.34, carbonMat, s * bodyHalf(S, D, zt) * 0.45, ty + 0.012, zt + 0.02, -0.08);
    tailBar(Math.min(ty - 0.06, S.b - (S.rd || 0.1) - 0.04), bodyHalf(S, D, -hL + 0.05) * 1.75, 0.022);
    diffuser(4, 0.12); splitter(0.86);
  }
  // Auspuff-Endrohre nur bei den Verbrennern (Elektroautos haben keine)
  const EX = { b4: [2, 0.36, 0.05], wrc: [1, 0.3, 0.05], wedge: [2, 0.3, 0.045], saetta: [2, 0.12, 0.05, 1], gtnord: [4, 0.36, 0.045], kaze: [2, 0.34, 0.05], tempesta: [2, 0.1, 0.055, 1], arco: [4, 0.2, 0.05], jarl: [2, 0.24, 0.055], freccia: [2, 0.12, 0.045, 1] }[id];
  if (EX) { const [n, xo, r, hi] = EX, y = hi ? S.c + 0.3 : S.c + 0.13, inner = new THREE.MeshBasicMaterial({ color: 0x050505 }), pipeM = new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.22, side: THREE.DoubleSide });
    const xs = n === 1 ? [S.W * xo] : n === 2 ? [-S.W * xo, S.W * xo] : [-S.W * xo - r * 1.15, -S.W * xo + r * 1.15, S.W * xo - r * 1.15, S.W * xo + r * 1.15];
    for (const x of xs) { const z = rearZ(x, y) + 0.04, t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.16, 20, 1, true), pipeM); t.rotation.x = Math.PI / 2; t.position.set(x, y, z - 0.08); body.add(t);
      const d = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 18), inner); d.rotation.y = Math.PI; d.position.set(x, y, z - 0.1); body.add(d);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(r * 1.05, 0.26, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      fl.rotation.x = -Math.PI / 2; fl.position.set(x, y, z - 0.23); fl.visible = false; fl.userData.flame = 1; body.add(fl); } }
}
/* Aussenmasse (L, B, H in m) und Grundform je Modell nach dem realen Vorbild – Name und Karosserie sind eigene Entwürfe */
const REALDIM = {"Velatto Alpa E": [4.99, 1.98, 1.67, "suv"], "Lumio Dot": [4.27, 1.85, 1.58, "hatch"], "Kronvik Blitz": [4.75, 1.99, 1.21, "hyper"], "Ardent Vento Spyder": [4.54, 1.91, 1.33, "hyper"], "Nordal N40": [4.44, 1.87, 1.65, "suv"], "Nordal N40 Coupé": [4.44, 1.87, 1.6, "suvc"], "Sorai Tourer 7": [4.79, 1.9, 1.44, "wagon"], "Qiro Strata": [5.06, 1.94, 1.51, "sedan"], "Aldor Vantis": [4.85, 1.91, 1.64, "suv"], "Aldor Liné": [4.72, 1.86, 1.47, "sedan"], "Nordal N30": [4.23, 1.84, 1.55, "suv"], "Velatto Lince E": [4.78, 1.94, 1.62, "suvc"], "Halden H6": [4.77, 1.94, 1.69, "suv"], "Halden H6 Coupé": [4.77, 1.94, 1.68, "suvc"], "Qiro Strata Cross": [4.75, 1.92, 1.65, "suvc"], "Mingtai Comet Ultra": [5.0, 1.96, 1.37, "sedan"]};
function realShape(vid) {
  const d = REALDIM[vid]; if (!d) return null;
  const T = SHAPE[d[3]], kL = d[0] / T.L, kH = d[2] / T.H, S = Object.assign({}, T, { L: d[0], W: d[1], H: d[2] });
  for (const k of ["hl", "ws", "r0", "r1"]) S[k] = T[k] * kL;
  S.b = T.b * (1 + (kH - 1) * 0.8); S.c = T.c * Math.min(1.15, Math.max(0.85, kH)); S.wr = T.wr * Math.min(1.06, Math.max(0.94, Math.sqrt(kL * kH)));
  return S;
}
// Radhaus-Verkleidung: folgt dem Radlauf, bleibt aber immer unter Haube und Kotflügel (kein Durchstechen bei flachen Autos)
function archLiner(S, D, zc, s2) {
  const topAt = (z) => bodyTop(S, D, z) + crownAt(S, D, z), xAt = (z, y) => bodyX(S, D, z, y);
  const N = 18, R = D.Ra - 0.02, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const th = i / N * Math.PI, z = zc + R * Math.cos(th), y = Math.min(S.wr + R * Math.sin(th), topAt(z) - 0.12), xo = Math.max(0.2, xAt(z, y) - 0.06), xi = Math.max(0.05, xo - 0.32);
    pos.push(s2 * xo, y, z, s2 * xi, y, z);
  }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* Leistung: alle starren Teile eines Autos je Material zu einem Mesh verschmelzen (Karosserie, Felgen) – aus ~130 Draw-Calls pro Auto werden ~25 */
function bakeGroup(base, keep, skip) {
  base.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(base.matrixWorld).invert(), bins = new Map(), dead = [];
  const walk = (o) => { for (const c of o.children) { if (c === skip || keep.has(c) || c.userData.spin === c || (c.isMesh === undefined && c.type !== "Group" && c.type !== "Object3D")) continue;
      if (c.isMesh) { if (!c.visible || Array.isArray(c.material) || c.isInstancedMesh || c.isSkinnedMesh || c.morphTargetInfluences) { continue; }
        const key = c.material.uuid + "|" + c.castShadow + "|" + c.receiveShadow + "|" + c.renderOrder; if (!bins.has(key)) bins.set(key, []); bins.get(key).push(c); }
      if (c.children.length && !(c.userData && c.userData.spin)) walk(c); } };
  walk(base);
  for (const [, L] of bins) { if (L.length < 2) continue; const geos = [], mat = L[0].material, vc = !!mat.vertexColors, uv = !!(mat.map || mat.normalMap || mat.roughnessMap || mat.alphaMap || mat.emissiveMap || mat.bumpMap);
    let ok = true;
    for (const m of L) { let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); const mx = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld); g.applyMatrix4(mx);
      for (const k of Object.keys(g.attributes)) if (!(k === "position" || k === "normal" || (k === "uv" && uv) || (k === "color" && vc))) g.deleteAttribute(k);
      if (!g.attributes.normal) g.computeVertexNormals();
      const n = g.attributes.position.count; if (uv && !g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); if (vc && !g.attributes.color) g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      if (mx.determinant() < 0) for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], is = a.itemSize; for (let t = 0; t + 2 < n; t += 3) for (let q = 0; q < is; q++) { const i1 = (t + 1) * is + q, i2 = (t + 2) * is + q, tmp = a.array[i1]; a.array[i1] = a.array[i2]; a.array[i2] = tmp; } }
      g.clearGroups(); g.morphAttributes = {}; geos.push(g); }
    const mg = ok && mergeGeometries(geos); geos.forEach((g) => g.dispose()); if (!mg) continue;
    const M = new THREE.Mesh(mg, mat); M.castShadow = L[0].castShadow; M.receiveShadow = L[0].receiveShadow; M.renderOrder = L[0].renderOrder; base.add(M);
    for (const m of L) { m.parent.remove(m); dead.push(m); } }
  // leere Gruppen entfernen
  const prune = (o) => { for (const c of [...o.children]) { prune(c); if ((c.type === "Group" || c.type === "Object3D") && !c.children.length && c !== skip && !keep.has(c) && !(c.userData && c.userData.spin)) o.remove(c); } }; prune(base);
}
function bakeCar(root, body, wheels, keep, skip) {
  try { bakeGroup(body, keep, skip); wheels.forEach((w) => bakeGroup(w, keep, null)); } catch (e) { console.warn("bake", e); }
}
function makeCar(shapeId, look, isPlayer) {
  const shapeId0 = shapeId;
  const RS = look.vid ? realShape(look.vid) : null;
  const S0 = RS || SHAPE[shapeId] || SHAPE.city, sd = vhash(look.vid || shapeId), vr = (i) => VR(sd, i), S = Object.assign({}, S0);
  if (RS && REALDIM[look.vid][3] !== "hyper" && shapeId !== "erally") shapeId = REALDIM[look.vid][3] === "hatch" ? "city" : REALDIM[look.vid][3].startsWith("suv") ? "suv" : "sedan";
  if (look.vid && !RS) { S.H = S0.H * (0.96 + vr(1) * 0.08); S.r1 = Math.max(S0.r0 + 0.2, S0.r1 + (vr(2) - 0.5) * 0.35); S.hl = S0.hl + (vr(3) - 0.5) * 0.2; S.L = S0.L * (0.97 + vr(4) * 0.06); }
  let lightStyleO = null, tailStyleO = null;
  const roofBlack = !!look.vid && !S0.ls && S0.ls !== 0 && vr(5) < 0.4, lightStyle0 = RS ? (vr(6) < 0.5 ? 0 : 1) : look.vid ? Math.floor(vr(6) * 3) : 0, tailStyle0 = look.vid ? Math.floor(vr(7) * 3) : 0, rimStyle = S0.rs !== undefined ? S0.rs : look.vid ? Math.floor(vr(8) * 4) : 0;
  if (S0.ls !== undefined) lightStyleO = S0.ls; else lightStyleO = null; if (S0.ts !== undefined) tailStyleO = S0.ts; else tailStyleO = null;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(look.paint || "#c8323a"), metalness: 0.25, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.75 });
  if (isPlayer) dropPaint(paint);
  const low = look.low ? -Math.min(0.065, S.c - 0.04) : 0, wl = look.wide || 0; S.tf = 0.07 * wl;
  body.position.y = low;
  const lower = new THREE.Mesh(lowerLoft(S), paint);
  const cabin = new THREE.Mesh(cabinLoft(S, "glass"), glassMat);
  body.add(lower, cabin); const uppers = [cabin];
  // Dachkante in Wagenfarbe
  const roof = new THREE.Mesh(cabinLoft(S, "roof", 0.006), roofBlack ? glossBlack : paint); body.add(roof); uppers.push(roof);
  { const D = carDims(S), lin = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.9, side: THREE.DoubleSide });
    for (const z of [D.zf, D.zr]) for (const s2 of [-1, 1]) body.add(new THREE.Mesh(archLiner(S, D, z, s2), lin)); }
  // Säulen, Zierleisten, Türfugen, Griffe – damit es wie ein echtes Auto wirkt
  const hL = S.L / 2, xw = hL - S.hl, xt = xw - S.ws, xb = -hL + S.r0, xrt = -hL + S.r1, y0 = S.b - 0.03;
  const hwC = (y) => (S.W * S.roofW / 2) * (1 - 0.17 * smooth(S.b, S.H, y)) + 0.012;
  const strut = (z0, ya, z1, yb, th, mat, s) => {
    const a = new THREE.Vector3(s * hwC(ya), ya, z0), b = new THREE.Vector3(s * hwC(yb), yb, z1), d = b.clone().sub(a), len = d.length();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, th, len), mat); m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); body.add(m); uppers.push(m);
  };
  const zB = xt + (xrt - xt) * 0.42 - 0.05;
  for (const s of [-1, 1]) {
    const pm = (roofBlack ? glossBlack : paint).clone(); pm.side = THREE.DoubleSide; const dm2 = darkMat.clone(); dm2.side = THREE.DoubleSide;
    for (const [za, zb, i0, i1, m] of [[xt - 0.01, xw, 3, 8, pm], [xb, xrt + 0.03, 0, 8, pm], [zB - 0.05, zB + 0.05, 0, 7, dm2]]) { const g = cabinStrip(S, za, zb, s < 0 ? i0 : 26 - i1, s < 0 ? i1 : 26 - i0, 0.012); const mm = new THREE.Mesh(g, m); body.add(mm); uppers.push(mm); }
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, xw - xb - 0.1), chromeMat); bl.position.set(s * (hwC(y0) + 0.004), y0 + 0.01, (xw + xb) / 2); body.add(bl);
    const sideX = s * (S.W / 2 * 0.975 + 0.004);
    for (const z of [xw + 0.02, zB - 0.02, Math.max(-hL + 0.82 + S.wr + 0.12, xb + 0.15)]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.012, S.b - S.c - 0.3, 0.008), darkMat); g.position.set(sideX, (S.b + S.c) / 2 + 0.04, z); body.add(g); }
    for (const z of [zB + 0.25, zB - 0.45]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.16), chromeMat); hd.position.set(sideX + s * 0.008, S.b - 0.13, z); body.add(hd); }
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, (hL - 0.85 - S.wr - 0.1) - (-hL + 0.82 + S.wr + 0.1)), darkMat); skirt.position.set(s * (S.W / 2 * 0.95 + 0.02), S.c + 0.05, ((hL - 0.85) + (-hL + 0.82)) / 2); body.add(skirt);
    if (shapeId === "suv") { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, (xt - xrt) * 0.8), chromeMat); rail.position.set(s * (hwC(S.H) - 0.08), S.H + 0.05, (xt + xrt) / 2); body.add(rail); }
  }
  if (S.clad && !look.wide) { // SUV: schwarze Radlauf-Verbreiterungen wie bei echten SUVs
    const D = carDims(S), cm = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.8 });
    for (const z of [D.zf, D.zr]) for (const s2 of [-1, 1]) body.add(new THREE.Mesh(archLip(S, D, z, s2, 0.075, 0.014), cm));
  }
  const lightStyle = lightStyleO !== null ? lightStyleO : lightStyle0, tailStyle = tailStyleO !== null ? tailStyleO : tailStyle0;
  const intake = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.62, 0.14, 0.06), grilleMat); intake.position.set(0, S.c + 0.17, hL + 0.05); body.add(intake);
  if (lightStyle < 2) { const ledF = new THREE.Mesh(new THREE.BoxGeometry(S.W * (lightStyle ? 0.92 : 0.78), lightStyle ? 0.026 : 0.018, 0.04), headMat); ledF.position.set(0, S.b - (lightStyle ? 0.05 : 0.1), hL + 0.03); body.add(ledF); }
  // Lichter
  const tail = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1522, emissiveIntensity: 1.6 });
  if (tailStyle === 0 || tailStyle === 2) { const tb = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.84, 0.075, 0.05), tailHouse); tb.position.set(0, S.b - 0.12, -S.L / 2 - 0.075); tb.scale.x = 0.94; tb.userData.lamp = ["tail", 0, tail]; body.add(tb); }
  if (tailStyle === 1) for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.05), tail); a.position.set(s * S.W * 0.3, S.b - 0.1, -S.L / 2 - 0.075); const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), tail); b.position.set(s * S.W * 0.43, S.b - 0.18, -S.L / 2 - 0.075); body.add(a, b); }
  if (tailStyle === 2) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.05), tail); b.position.set(s * S.W * 0.41, S.b - 0.18, -S.L / 2 - 0.07); body.add(b); }
  if (lightStyle === 0) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.05), lampHouse); h.position.set(s * S.W * 0.3, S.b - 0.2, S.L / 2 + 0.06); h.userData.lamp = ["head", s]; body.add(h); }
  if (lightStyle === 1) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.05), lampHouse); h.position.set(s * S.W * 0.33, S.c + 0.3, S.L / 2 + 0.07); h.userData.lamp = ["head", s]; body.add(h); }
  if (lightStyle === 2) for (const s of [-1, 1]) for (const k of [0.24, 0.38]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 20), headMat); h.rotation.x = Math.PI / 2; h.position.set(s * S.W * k, S.b - 0.18, S.L / 2 + 0.06); body.add(h); }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), plateMat); plate.position.set(0, S.c + 0.3, -S.L / 2 - 0.085); plate.rotation.y = Math.PI; body.add(plate);
  if (shapeId === "retro") {
    // eigener Achtziger-Look: Zweifarben-Streifen, eckige Doppelscheinwerfer, schwarze Stossfänger, Bürzel, Neon
    const s1 = new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.35 }), s2 = new THREE.MeshStandardMaterial({ color: 0xff2e88, roughness: 0.35 });
    for (const s of [-1, 1]) for (const [m, y] of [[s1, S.c + 0.34], [s2, S.c + 0.28]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.035, S.L * 0.86), m); st.position.set(s * (S.W / 2 * 0.985 + 0.016), y, 0); body.add(st); }
    for (const s of [-1, 1]) for (const k of [0.18, 0.4]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.04), headMat); hd.position.set(s * S.W * k, S.b - 0.22, hL + 0.07); body.add(hd); }
    for (const z of [hL + 0.08, -hL - 0.09]) { const bp = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.98, 0.14, 0.1), darkMat); bp.position.set(0, S.c + 0.12, z); body.add(bp); }
    const duck = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.86, 0.04, 0.22), paint); duck.position.set(0, S.b + 0.04, -hL + 0.12); duck.rotation.x = 0.25; body.add(duck);
    for (const s of [-1, 1]) { const tq = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.04), tail); tq.position.set(s * S.W * 0.33, S.b - 0.2, -hL - 0.09); body.add(tq); }
    const neon = new THREE.Mesh(new THREE.PlaneGeometry(S.W * 1.5, S.L * 1.1), new THREE.MeshBasicMaterial({ color: 0xff2e88, map: glowSprite, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); neon.rotation.x = -Math.PI / 2; neon.position.y = 0.05 - low; body.add(neon);
  }
  if (shapeId === "velo") {
    // eigene Hyper-Limousine: schmale Lichtbänder, aktiver Spoiler, Aero-Seitenschweller
    const hb = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.9, 0.022, 0.03), headMat); hb.position.set(0, S.b - 0.06, hL + 0.07); body.add(hb);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.82, 0.03, 0.26), carbonMat); sp.position.set(0, S.b + 0.14, -hL + 0.22); sp.rotation.x = -0.18; body.add(sp);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.06), carbonMat); st.position.set(s * S.W * 0.25, S.b + 0.07, -hL + 0.24); body.add(st); }
    for (const s of [-1, 1]) { const ae = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, S.L * 0.5), carbonMat); ae.position.set(s * (S.W / 2 * 0.96 + 0.03), S.c + 0.02, 0); body.add(ae); }
    const ld = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.92, 0.012, 0.012), neonMat); ld.position.set(0, S.b - 0.02, -hL - 0.09); body.add(ld);
  }
  const diff = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.8, 0.14, 0.12), darkMat); diff.position.set(0, S.c + 0.08, -S.L / 2 - 0.02); body.add(diff);
  for (const s of [-1, 1]) { // Aussenspiegel: tropfenförmige Kappe in Wagenfarbe, Spiegelglas, Fuss
    const mx = s * (S.W * S.roofW / 2 + 0.1), my = S.b + 0.11, mz = S.L / 2 - S.hl - 0.15;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), paint); cap.scale.set(0.1, 0.062, 0.085); cap.position.set(mx + s * 0.02, my, mz); body.add(cap);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 16), mirrorMat); gl.scale.set(0.085, 0.05, 1); gl.rotation.y = Math.PI; gl.position.set(mx + s * 0.022, my, mz - 0.07); body.add(gl);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.06), glossBlack); ft.position.set(mx - s * 0.06, my - 0.03, mz + 0.01); body.add(ft); }
  if (shapeId === "erally") rallyKit(body, S, paint, look, uppers);
  if (look.split) { // Splitter ragt sichtbar vor die Front, Diffusor mit Finnen unter dem Heck
    const D = carDims(S), hL = D.hL, y = S.c - 0.005, add = (w, h, d, m, x, yy, z, rx) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, yy, z); if (rx) o.rotation.x = rx; o.userData.keep = 1; body.add(o); return o; };
    add(S.W * 0.96, 0.028, 0.46, carbonMat, 0, y, hL - 0.05); add(S.W * 0.96, 0.012, 0.03, paint, 0, y + 0.021, hL + 0.165);
    for (const s of [-1, 1]) { add(0.022, 0.13, 0.4, carbonMat, s * S.W * 0.475, y + 0.06, hL - 0.04); add(0.012, 0.2, 0.012, chromeMat, s * S.W * 0.22, y + 0.1, hL + 0.09, -0.45); add(0.05, 0.05, D.zf - D.zr - 2 * D.Ra - 0.06, carbonMat, s * (S.W / 2 + 0.02), S.c + 0.005, (D.zf + D.zr) / 2); }
    add(S.W * 0.86, 0.03, 0.5, carbonMat, 0, S.c + 0.02, -hL + 0.06, 0.2);
    for (let i = -3; i <= 3; i++) add(0.022, 0.19, 0.46, carbonMat, i * S.W * 0.125, S.c + 0.035, -hL + 0.03);
    add(S.W * 0.86, 0.016, 0.02, paint, 0, S.c + 0.085, -hL - 0.2);
  }
  if (look.wing) { // GT-Flügel: zwei Elemente, Endplatten, Stützen
    const wz = -S.L / 2 + 0.2, wy = Math.max(S.b + 0.46, S.H * 0.86, S.b + (KITW[shapeId] || 0) + 0.04), sp = S.W * 0.98;
    const foil = new THREE.Mesh(new THREE.BoxGeometry(sp, 0.045, 0.36), carbonMat); foil.position.set(0, wy, wz); foil.rotation.x = -0.12;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(sp, 0.025, 0.17), carbonMat); flap.position.set(0, wy + 0.075, wz - 0.17); flap.rotation.x = -0.5; body.add(foil, flap);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.035, wy - S.b + 0.1, 0.14), carbonMat); st.position.set(s * S.W * 0.28, (wy + S.b) / 2 - 0.05, wz + 0.04);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.5), paint); ep.position.set(s * sp / 2, wy + 0.01, wz - 0.04);
      body.add(st, ep);
    }
  }
  // Räder
  const rw = look.rimw || 0, wheels = [], steer = [], r = S.wr, tw = (S.tw || (RS ? 0.27 : 0.24)) + 0.05 * wl + 0.035 * rw, rimR = look.rims20 ? 0.74 : RS ? 0.7 : 0.64;
  // Spur: Rad aussen bündig mit Karosserie bzw. Verbreiterung
  const outer = S.W / 2 + 0.01 + (S.fl || 0) * 0.75 + S.tf * 0.9 + 0.015 * rw;
  const rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(look.rim || "#c9d1d9"), metalness: 0.85, roughness: 0.22 });
  for (const [zA, front] of [[S.L / 2 - 0.85, true], [-S.L / 2 + (S.or || 0.82), false]]) for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * (outer - tw / 2), r, zA);
    const wh = makeWheel(r, tw, rimR, rimMat, s, rw, rimStyle);
    piv.add(wh); root.add(piv); wheels.push(wh.userData.spin); if (front) steer.push(piv);
    if (wl) body.add(new THREE.Mesh(archLip(S, carDims(S), zA, s, 0.05 + 0.015 * wl, 0.012 + 0.006 * wl), wl > 1 ? paint : carbonMat));
  }
  if (wl > 1) { const D = carDims(S); for (const s of [-1, 1]) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, D.zf - D.zr - 2 * D.Ra - 0.04), carbonMat); sk.position.set(s * (S.W / 2 + 0.02), S.c + 0.04, (D.zf + D.zr) / 2); body.add(sk);
  } }
  const glowParts = [];
  if (look.glow) { // Lichtteppich rund ums Auto (nach dem Bodenschatten gezeichnet) und Leuchtleisten unter den Schwellern
    const D = carDims(S), plane = new THREE.Mesh(new THREE.PlaneGeometry(S.W * 1.9, S.L * 1.4), new THREE.MeshBasicMaterial({ map: underGlowTex, color: 0x9ff4ff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); plane.rotation.x = -Math.PI / 2; plane.position.y = 0.035; plane.renderOrder = 2; root.add(plane); glowParts.push(plane);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, D.zf - D.zr - 2 * D.Ra - 0.1), glowBar); b.position.set(s * (S.W / 2 * 0.95 + S.tf * 0.2), S.c - 0.012, (D.zf + D.zr) / 2); body.add(b); glowParts.push(b); }
    for (const z of [D.hL - 0.12, -D.hL + 0.12]) { const b = new THREE.Mesh(new THREE.BoxGeometry(S.W * 0.6, 0.022, 0.03), glowBar); b.position.set(0, S.c - 0.012, z); body.add(b); glowParts.push(b); }
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !!isPlayer; } });
  glowParts.forEach((o) => { o.castShadow = o.receiveShadow = false; });
  fitEnds(body, S, [lower, cabin, roof]);
  for (const m of [...body.children]) if (m.userData.lamp) lampDetail(m);
  root.userData = { wheels, steer, tail, S, r, uppers };
  { const D = carDims(S), iw = S.W * S.roofW * 0.86, inn = new THREE.Mesh(new THREE.BoxGeometry(iw, 0.12, (D.xw - D.xb) * 0.86), seatMat); inn.position.set(0, D.y0 + 0.02, (D.xw + D.xb) / 2); body.add(inn); uppers.push(inn);
    for (const sx of [-1, 1]) for (const z of [D.xt - 0.35, (D.xt + D.xrt) / 2 - 0.45]) { if (z < D.xb + 0.2) continue; const rt = Math.max(...cabinRing(S, D, z - 0.08).map((q) => q[1])), sh2 = Math.min(0.42, rt - D.y0 - 0.1); if (sh2 < 0.14) continue; const sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, sh2, 0.12), seatMat); sb.position.set(sx * iw * 0.27, D.y0 + 0.03 + sh2 / 2, z); sb.rotation.x = -0.18; body.add(sb); uppers.push(sb); } }
  { const sh = new THREE.Mesh(new THREE.PlaneGeometry(S.W * 1.35, S.L * 1.15), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; sh.renderOrder = 1; root.add(sh); }
  if (shapeId === "gravel") gravelKit(body, S, paint, uppers, rimMat, wheels);
  if (shapeId === "kamm") kammKit(body, S, paint, uppers, tail);
  if (KITS.includes(shapeId)) carKit(shapeId, body, S, paint, uppers, tail, look);
  if (isPlayer) buildCockpit(root, body, S, uppers);
  bakeCar(root, body, wheels, new Set(isPlayer ? uppers : []), root.userData.cockpit && root.userData.cockpit.g);
  root.rotation.order = "YXZ";
  const cmk = cmKey(shapeId0, look.vid); root.userData.cmk = cmk; if (cmk) applyModel(root, cmk, S, look, isPlayer, RS);
  return root;
}

/* ---------- Fertige 3D-Automodelle (frei lizenziert, ohne Marken und Logos): Karosserie, Lack, Glas, 4 Räder ----------
   Liegen als cars/<name>.bin (Formen) + cars/<name>.webp (Oberfläche) neben diesem Skript. Bis sie geladen sind (oder falls das scheitert), fährt das eingebaute Auto. */
const CMAP = { city: "hatch", suv: "suv", sedan: "c038", hyper: "c040", gtnord: "sport", saetta: "c039", kaze: "zxr", tempesta: "goblin", vortex: "c002", zenit: "c037" };
const CM_BASE = (() => { try { const u = import.meta.url; if (/rallye-transfer\//.test(u)) return u.replace(/[^/]*$/, "") + "cars/"; } catch (e) {} return "https://cdn.jsdelivr.net/gh/erlikhan1453/warzone-command@eae7096c1af97fada1340fcd940f4e8f6dd8c297/rallye-transfer/cars/"; })();
const CM = {}, CMQ = {}, CMPEND = []; // fertig geladene Modelle werden nie mitten in der Fahrt eingesetzt (das ruckelt), sondern im Menü
function cmFlush() { if (state === "run" || state === "count" || !CMPEND.length) return; const L = CMPEND.splice(0); L.forEach((f) => f()); }
setTimeout(() => { cmGet("hatch"); cmGet("suv"); }, 600);
// Foto-Oberflächen (Poly Haven, CC0): Asphalt, Kies, Steinmauer, Gras- und Felskörnung fürs Gelände. Ersetzen die gemalten Texturen, sobald geladen (nie mitten in der Fahrt)
(() => {
  const B = CM_BASE.replace(/cars\/$/, "tex/"), names = ["asphalt", "gravel", "wall", "grass", "rock"], im = {};
  const load = (n) => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok((im[n] = i)); i.onerror = no; i.src = B + n + ".jpg"; });
  const tile = (g, img, w, h, tw, th) => { for (let y = 0; y < h; y += th) for (let x = 0; x < w; x += tw) g.drawImage(img, x, y, tw, th); };
  const put = (tex, f) => { const c = tex.image, g = c.getContext("2d"); f(g, c.width, c.height); tex.needsUpdate = true; };
  Promise.all(names.map(load)).then(() => CMPEND.push(() => { try {
    put(roadTex, (g, w, h) => { tile(g, im.asphalt, w, h, w / 2, w / 2); roadMarks(g, w, h, Math.random); }); roadMat.normalMap = normalFrom(roadTex, 1.6);
    put(gravelTex, (g, w, h) => tile(g, im.gravel, w, h, w, h)); vergeMat.normalMap = normalFrom(gravelTex, 2.4);
    put(stoneTex, (g, w, h) => tile(g, im.wall, w, h, h, h)); wallMat.normalMap = normalFrom(stoneTex, 2.6);
    put(detTex, (g, w, h) => tile(g, im.grass, w, h, w, h)); put(rockTex, (g, w, h) => tile(g, im.rock, w, h, w, h));
  } catch (e) { console.warn("[Rallye] Fotos", e && e.message); } })).catch((e) => console.warn("[Rallye] Fotos nicht geladen", e && e.message));
})();
const CM_CREDIT = '<details class="gtip cmcred" style="margin-top:14px;font-size:12px"><summary>Quellen der 3D-Modelle und Fotos</summary>Einige Autos nutzen frei lizenzierte 3D-Modelle (Lizenz <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, für das Spiel verkleinert, umgefärbt und umbenannt): <a href="https://sketchfab.com/3d-models/13cc3ffc69964894a2bc94154aed687f" target="_blank" rel="noopener">Yukon Compact T2</a> von oakar258, <a href="https://sketchfab.com/3d-models/b8ea5f41413f4c9baba3cbd38bfbc899" target="_blank" rel="noopener">SUV</a> von ABBAS14, <a href="https://sketchfab.com/3d-models/8367a42e1e064740bcd4d17b37149e55" target="_blank" rel="noopener">ZX-R</a> von pablojcd, <a href="https://sketchfab.com/3d-models/389f9ebcaeb84cbfb020a88a25751edc" target="_blank" rel="noopener">Sport Car</a> von erdemdagdelen, <a href="https://sketchfab.com/3d-models/090898c41395478d9dc4dea261944581" target="_blank" rel="noopener">Concept Car 002</a> von unityfan777, <a href="https://sketchfab.com/3d-models/0b4ca2a15ba7478db2a42ac9f0e687bf" target="_blank" rel="noopener">Concept Car 038</a> von unityfan777, <a href="https://sketchfab.com/3d-models/9363e93183274ea1bad403ea6fe3ee79" target="_blank" rel="noopener">Concept Car 040</a> von unityfan777, <a href="https://sketchfab.com/3d-models/f17b9d37e0e34f15b4c2e417a98f5ed6" target="_blank" rel="noopener">Concept Car 039</a> von unityfan777, <a href="https://sketchfab.com/3d-models/646a3a31b0224379b6e767abc34d58dd" target="_blank" rel="noopener">Concept Car 037</a> von unityfan777, <a href="https://sketchfab.com/3d-models/0a20e49ad5774d778567cb5c3f345786" target="_blank" rel="noopener">Fictional supercar - V12 Goblin</a> von ollitei. Oberflächen (Asphalt, Kies, Mauer, Gras, Fels): Fotos von <a href="https://polyhaven.com" target="_blank" rel="noopener">Poly Haven</a>, CC0.</details>';
function cmKey(shapeId, vid) { if (shapeId === "city") return "hatch"; if (shapeId === "suv") return "suv"; const d = vid && REALDIM[vid]; if (d) return shapeId === "erally" ? null : CMAP[d[3] === "hatch" ? "city" : d[3].startsWith("suv") ? "suv" : d[3] === "hyper" ? "hyper" : "sedan"]; return CMAP[shapeId] || null; }
const isModelCar = (base) => !!(base && !base.legend && cmKey(base.shape || base.id, base.real ? base.vid : base.vid));
function cmParse(a, tex) {
  const L = new DataView(a).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 4, L))), o = 4 + L, out = { b: H.b, pl: H.pl ?? 0.5, tex, parts: {} };
  for (const P of H.parts) { const n = P.v, q = new Int16Array(a, o + P.o[0], n * 3), m = new Int8Array(a, o + P.o[1], n * 4), u = new Uint16Array(a, o + P.o[2], n * 2), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), oc = new Float32Array(n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = q[i * 3 + k] / 32767 * P.s; nor[i * 3 + k] = m[i * 4 + k] / 127; } oc[i] = m[i * 4 + 3] / 127; uv[i * 2] = u[i * 2] / 65535; uv[i * 2 + 1] = u[i * 2 + 1] / 65535; }
    const A = { p: new THREE.BufferAttribute(pos, 3), n: new THREE.BufferAttribute(nor, 3), u: new THREE.BufferAttribute(uv, 2), o: new THREE.BufferAttribute(oc, 1) };
    const mk = (at, c) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", A.p); g.setAttribute("normal", A.n); g.setAttribute("uv", A.u); g.setAttribute("aOc", A.o); g.setIndex(new THREE.BufferAttribute(new Uint16Array(a, o + at, c), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
    out.parts[P.k] = { g: mk(P.o[3], P.t), mid: mk(P.o[5], P.m), at: P.at }; }
  return out;
}
function cmGet(k) {
  return CMQ[k] || (CMQ[k] = (async () => {
    const get = async (u) => { for (let n = 3; ; n--) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r; } catch (e) { if (n <= 1) throw e; await new Promise((ok) => setTimeout(ok, 1200)); } } };
    const [a, bl] = await Promise.all([get(CM_BASE + k + ".bin").then((r) => r.arrayBuffer()), get(CM_BASE + k + ".webp").then((r) => r.blob())]);
    const im = await createImageBitmap(bl), z = TOUCH && im.width > 512 ? 512 : im.width, c = document.createElement("canvas"); c.width = c.height = z; c.getContext("2d").drawImage(im, 0, 0, z, z); if (im.close) im.close();
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return (CM[k] = cmParse(a, t));
  })().catch((e) => { console.warn("[Rallye] Modell " + k, e && e.message); return null; }));
}
// gebackene Verschattung (aOc) und beim Lack: Farbe aus der Tuning-Wahl, Helligkeit aus der Originaltextur
const cmMats = {};
function cmMat(D, kind, paint) {
  const key = kind + "|" + (paint || "") + "|" + D.b.join(); if (cmMats[key]) return cmMats[key];
  let m;
  if (kind === "g") m = new THREE.MeshPhysicalMaterial({ color: 0x0c1116, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.62, envMapIntensity: 1.2 });
  else if (kind === "p") m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(paint || "#c8323a"), map: D.pl < 0.08 ? null : D.tex, metalness: 0.3, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.85 });
  else m = new THREE.MeshStandardMaterial({ map: D.tex, roughness: 0.5, metalness: 0.25, envMapIntensity: 0.7 });
  const pl = Math.pow(Math.max(0.05, D.pl), 2.2);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = "attribute float aOc;\nvarying float vOc;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvOc = aOc;");
    sh.fragmentShader = "varying float vOc;\n" + sh.fragmentShader.replace("#include <map_fragment>", kind === "p"
      ? "#ifdef USE_MAP\n vec4 tc = texture2D(map, vMapUv); float tl = dot(tc.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb *= clamp(tl / " + pl.toFixed(4) + ", 0.0, 1.6);\n#endif\n diffuseColor.rgb *= 1.0 - vOc * 0.7;"
      : "#include <map_fragment>\n diffuseColor.rgb *= 1.0 - vOc * 0.75;");
  };
  m.customProgramCacheKey = () => "cm" + kind;
  return (cmMats[key] = m);
}
function applyModel(root, key, S, look, isPlayer, RS) {
  const D = CM[key]; if (!D) { cmGet(key).then((d) => { if (d && !root.userData.cmDone) CMPEND.push(() => applyModel(root, key, S, look, isPlayer, RS)); }); return; }
  if (root.userData.cmDone) return; root.userData.cmDone = key;
  const ud = root.userData, body = root.children[0], ck = ud.cockpit && ud.cockpit.g, bw = D.b[3] - D.b[0], bh = D.b[4] - D.b[1];
  const kz = S.L, kx = S.L * Math.max(0.9, Math.min(1.12, S.W / (bw * S.L))), ky = S.L * (RS ? Math.max(0.9, Math.min(1.1, S.H / (bh * S.L))) : 1);
  // eingebaute Karosserie weg (Spieler: bleibt nur für die Cockpit-Sicht als Motorhaube), Bodenschatten, Licht und Flammen bleiben
  const keep = (o) => o === ck || (o.userData && o.userData.flame) || (o.material && o.material.isMeshBasicMaterial && o.material.transparent && !o.material.depthWrite);
  ud.cockOnly = [];
  const up0 = new Set(ud.uppers || []);
  for (const o of [...body.children]) { if (keep(o)) continue; if (isPlayer && !up0.has(o)) { o.visible = false; ud.cockOnly.push(o); } else body.remove(o); }
  const G = new THREE.Group(); G.scale.set(kx, ky, kz); G.position.y = look.low ? -0.035 : 0; body.add(G);
  for (const k of ["b", "p", "g"]) { const P = D.parts[k]; if (!P) continue; const me = new THREE.Mesh(isPlayer ? P.g : P.mid, cmMat(D, k, k === "p" ? look.paint : null)); me.castShadow = k !== "g"; me.receiveShadow = !!isPlayer; G.add(me); }
  ud.uppers = [G];
  // Räder: Nabe an die Stelle des Modells, eigene Drehachse; vorne lenkbar
  const piv = []; for (const w of ud.wheels) { let o = w; while (o.parent && o.parent !== root) o = o.parent; piv.push(o); }
  const spins = []; let rr = ud.r;
  piv.forEach((pv, i) => {
    const front = ud.steer.includes(pv), right = pv.position.x > 0, wk = "w" + ((front ? 0 : 2) + (right ? 0 : 1)), P = D.parts[wk];
    if (!P) { spins.push(ud.wheels[i]); return; }
    const r = (P.g.boundingBox.max.y - P.g.boundingBox.min.y) / 2 * kz; rr = r;
    pv.clear(); pv.position.set(P.at[0] * kx, r + (look.low ? -0.035 : 0), P.at[2] * kz); pv.userData.py0 = pv.position.y;
    const sp = new THREE.Group(), me = new THREE.Mesh(isPlayer ? P.g : P.mid, cmMat(D, "b")); me.scale.setScalar(kz); me.castShadow = true; sp.add(me); pv.add(sp); spins.push(sp);
  });
  ud.wheels = spins; ud.r = rr; ud.model = key; root.userData.piv = null;
}
function makeTorpedo() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xb4b9bf, metalness: 0.92, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 });
  const L = 3.8, R = 0.43, yc = 0.66, pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, r = R * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.96)), 0.5) * (t < 0.5 ? 0.82 + 0.36 * t : 1.0 - 0.15 * (t - 0.5)); pts.push(new THREE.Vector2(Math.max(0.005, r), -L / 2 + t * L)); }
  const g = new THREE.LatheGeometry(pts, 40); g.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(g, metal); hull.position.y = yc; body.add(hull);
  // Rivet-/Nahtringe
  for (const z of [-1.1, -0.2, 0.7]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, 0.012, 6, 40), new THREE.MeshStandardMaterial({ color: 0x8e949b, metalness: 0.9, roughness: 0.4 })); ring.position.set(0, yc, z); body.add(ring); }
  // Cockpit-Öffnung und Fahrer (allgemeine Figur, keine reale Person nachgebildet)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24), darkMat); rim.rotation.x = Math.PI / 2; rim.position.set(0, yc + R * 0.92, -0.55); body.add(rim);
  const coat = new THREE.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.9 }), skin = new THREE.MeshStandardMaterial({ color: 0xd8a888, roughness: 0.8 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.55, 12), coat); torso.position.set(0, yc + R + 0.15, -0.6); torso.rotation.x = -0.12; body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), skin); head.position.set(0, yc + R + 0.52, -0.56); body.add(head);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.08, 16), coat); cap.position.set(0, yc + R + 0.6, -0.56); body.add(cap);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.015, 0.1), coat); visor.position.set(0, yc + R + 0.57, -0.44); body.add(visor);
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.42, 8), coat); arm.position.set(s * 0.17, yc + R + 0.22, -0.38); arm.rotation.x = 1.0; body.add(arm); }
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 8, 24), new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.6 })); sw.position.set(0, yc + R + 0.26, -0.22); sw.rotation.x = -0.9; body.add(sw);
  // Fahrgestell
  for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 3.0), darkMat); rail.position.set(s * 0.32, 0.36, 0); body.add(rail); }
  // Speichenräder mit Luftreifen
  const wheels = [], steer = [], r = 0.45, spokeMat = new THREE.MeshStandardMaterial({ color: 0x3b3f44, metalness: 0.6, roughness: 0.4 });
  const tyre = new THREE.TorusGeometry(r - 0.05, 0.05, 10, 36); tyre.rotateY(Math.PI / 2);
  const felloe = new THREE.TorusGeometry(r - 0.1, 0.018, 6, 36); felloe.rotateY(Math.PI / 2);
  const spoke = new THREE.CylinderGeometry(0.008, 0.008, r - 0.12, 5); spoke.translate(0, (r - 0.12) / 2, 0);
  for (const [zA, front] of [[1.22, true], [-1.15, false]]) {
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 8), darkMat); ax.rotation.z = Math.PI / 2; ax.position.set(0, r, zA); root.add(ax);
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.7, r, zA);
      const wh = new THREE.Group(); wh.add(new THREE.Mesh(tyre, tireMat), new THREE.Mesh(felloe, spokeMat));
      for (let k = 0; k < 14; k++) { const sp = new THREE.Mesh(spoke, spokeMat); sp.rotation.x = k * Math.PI * 2 / 14; wh.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), chromeMat); hub.rotation.z = Math.PI / 2; wh.add(hub);
      piv.add(wh); root.add(piv); wheels.push(wh); if (front) steer.push(piv);
      if (!front) { const spr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20), darkMat); spr.rotation.z = Math.PI / 2; spr.position.set(s * 0.55, r, zA); root.add(spr); }
    }
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.userData = { wheels, steer, tail: { emissiveIntensity: 0 }, S: { L: L }, r };
  root.rotation.order = "YXZ";
  return root;
}
/* Futuristische Konzeptautos (eigene Entwürfe) */
const FUT = {
  aurora: { L: 5.0, W: 1.95, H: 1.22, c: 0.13, b: 0.7, wr: 0.36, top: [[2.5, 0.42], [2.2, 0.66], [1.4, 0.88], [0.2, 0.98], [-1.0, 0.92], [-2.0, 0.72], [-2.5, 0.48]], can: [0, 0.98, -0.05, 0.62, 0.36, 1.55], coverRear: true },
  blade: { L: 4.7, W: 2.05, H: 1.1, c: 0.1, b: 0.85, wr: 0.36, top: [[2.35, 0.36], [1.4, 0.62], [0.4, 0.86], [-1.2, 0.96], [-2.35, 0.92]], can: [0, 0.88, -0.25, 0.6, 0.3, 1.25] },
  proto: { L: 4.9, W: 2.0, H: 1.05, c: 0.09, b: 0.8, wr: 0.36, top: [[2.45, 0.3], [1.9, 0.58], [1.2, 0.74], [0.2, 0.72], [-1.5, 0.8], [-2.45, 0.86]], can: [0, 0.74, 0.1, 0.5, 0.32, 1.05], fin: true }
};
const neonMat = new THREE.MeshStandardMaterial({ color: 0x003a40, emissive: 0x2be3f0, emissiveIntensity: 2.4 });
function futShape(F) {
  const hL = F.L / 2, sh = new THREE.Shape(), r = F.wr, ra = r + 0.07, xf = hL - 0.9, xr = -hL + 0.95;
  sh.moveTo(-hL + 0.2, F.c);
  if (F.coverRear) sh.lineTo(xr + ra, F.c); else { sh.lineTo(xr - ra, F.c); sh.lineTo(xr - ra, r); sh.absarc(xr, r, ra, Math.PI, 0, true); sh.lineTo(xr + ra, F.c); }
  sh.lineTo(xf - ra, F.c); sh.lineTo(xf - ra, r); sh.absarc(xf, r, ra, Math.PI, 0, true); sh.lineTo(xf + ra, F.c);
  sh.lineTo(hL - 0.25, F.c); sh.quadraticCurveTo(hL, F.c, F.top[0][0], F.top[0][1]);
  for (let i = 1; i < F.top.length; i++) { const p0 = F.top[i - 1], p1 = F.top[i]; sh.quadraticCurveTo(p0[0], (p0[1] + p1[1]) / 2 + 0.03, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); sh.lineTo(p1[0], p1[1]); }
  sh.quadraticCurveTo(-hL, F.c, -hL + 0.2, F.c);
  return sh;
}
function makeFuturistic(kind, look) {
  const F = FUT[kind], S = { L: F.L, W: F.W, H: F.H, c: F.c, b: F.b }, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(look.paint || "#e9eef2"), metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 });
  body.add(new THREE.Mesh(extrudeCar(futShape(F), F.W, 0.14, S, false), paint));
  const [cx, cy, cz, cw, ch, cl] = F.can;
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), glassMat); canopy.scale.set(cw, ch, cl); canopy.position.set(cx, cy - ch * 0.35, cz); body.add(canopy);
  const hL = F.L / 2;
  const fl = new THREE.Mesh(new THREE.BoxGeometry(F.W * 0.86, 0.035, 0.04), neonMat); fl.position.set(0, F.top[0][1] - 0.08, hL - 0.02); body.add(fl);
  const tail = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a2e, emissiveIntensity: 2 });
  const tl = new THREE.Mesh(new THREE.BoxGeometry(F.W * 0.88, 0.07, 0.05), tail); tl.position.set(0, F.top[F.top.length - 1][1] - 0.14, -hL - 0.11); body.add(tl);
  for (const s of [-1, 1]) { const line = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, F.L * 0.62), neonMat); line.position.set(s * (F.W / 2 * 0.93 + 0.03), F.c + 0.33, -0.1); body.add(line); }
  const diff = new THREE.Mesh(new THREE.BoxGeometry(F.W * 0.8, 0.12, 0.3), carbonMat); diff.position.set(0, F.c + 0.04, -hL + 0.15); body.add(diff);
  for (let i = -3; i <= 3; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.4), carbonMat); fin.position.set(i * F.W * 0.11, F.c + 0.08, -hL + 0.2); body.add(fin); }
  const lip = new THREE.Mesh(new THREE.BoxGeometry(F.W, 0.025, 0.25), carbonMat); lip.position.set(0, F.c + 0.01, hL - 0.12); body.add(lip);
  if (F.fin) { const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(-1.6, 0); fs.lineTo(-1.6, 0.5); fs.lineTo(0, 0); const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.03, bevelEnabled: false }); fg.rotateY(-Math.PI / 2); fg.translate(0.015, 0, 0); const fm = new THREE.Mesh(fg, paint); fm.position.set(0, F.can[1] - 0.05, -0.3); body.add(fm);
    const w = new THREE.Mesh(new THREE.BoxGeometry(F.W * 1.0, 0.05, 0.38), carbonMat); w.position.set(0, 1.12, -hL + 0.3); body.add(w); for (const s of [-1, 1]) { const ep = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.5), paint); ep.position.set(s * F.W * 0.5, 1.02, -hL + 0.3); body.add(ep); const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.1), carbonMat); st.position.set(s * 0.3, 0.97, -hL + 0.32); body.add(st); } }
  if (F.coverRear) for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.95), paint); sp.position.set(s * (F.W / 2 * 0.95 + 0.02), F.wr + 0.02, -hL + 0.95); body.add(sp); }
  const wheels = [], steer = [], r = F.wr, tw = 0.28, rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(look.rim || "#c9d1d9"), metalness: 0.85, roughness: 0.22 });
  for (const [zA, front] of [[hL - 0.9, true], [-hL + 0.95, false]]) for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * (F.W / 2 + 0.01 - tw / 2), r, zA);
    const wh = makeWheel(r, tw, 0.7, rimMat, s, look.rimw || 0); piv.add(wh); root.add(piv); wheels.push(wh.userData.spin); if (front) steer.push(piv);
  }
  const gs = new THREE.Mesh(new THREE.PlaneGeometry(F.W * 1.6, F.L * 1.2), new THREE.MeshBasicMaterial({ map: glowSprite, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); gs.rotation.x = -Math.PI / 2; gs.position.y = 0.05; root.add(gs);
  root.traverse((o) => { if (o.isMesh && o !== gs) { o.castShadow = true; o.receiveShadow = true; } });
  root.userData = { wheels, steer, tail, S, r };
  root.rotation.order = "YXZ";
  return root;
}
function disposeObj(o) { o.traverse((c) => { if (c.isMesh) { c.geometry.dispose(); [].concat(c.material).forEach((m) => { if (m !== glassMat && m !== darkMat && m !== carbonMat && m !== tireMat && m !== headMat && m !== plateMat) m.dispose(); }); } }); }

/* ---------- Spielzustand ---------- */
const P = { s: S_START, d: LANE, psi: 0, v: 0, delta: 0, bat: 100, roll: 0, pitch: 0, slip: 0, vx: 0, vy: 0, r: 0, dl: 0, axf: 0, ayf: 0, ch: null, surf: 1, load: 0, beta: 0, hit: 0, scrape: 0 };
let playerObj = null, state = "menu", t = 0, count = 0, bolted = 0, shake = 0, msgT = 0, camMode = 0, orbit = 0, lastTop = 0;
function rebuildPlayer() {
  car = EV ? EV.st : stats(selCar()); applyVoice();
  if (playerObj) { scene.remove(playerObj); LATE.push([playerObj, 4]); } // erst nach ein paar Bildern freigeben: so bleiben gleiche Shader im Speicher und müssen beim Start nicht neu übersetzt werden
  playerObj = car.shape === "torpedo" ? makeTorpedo() : FUT[car.shape] ? makeFuturistic(car.shape, car.look) : makeCar(car.shape, Object.assign({ vid: car.vid }, car.look), true); scene.add(playerObj); placeCar(playerObj, P.s, P.d, P.psi, 0, 0);
}
const AI = [], LATE = [];
function lateFree() { for (let i = LATE.length - 1; i >= 0; i--) if (--LATE[i][1] <= 0) { disposeObj(LATE[i][0]); LATE.splice(i, 1); } }
const AIC = ["#E9EEF2", "#1C2733", "#7C8B99", "#3E7CB1", "#F2B33D", "#9B6BD8", "#2F7D59", "#B8423A"], AIS = ["city", "suv", "city", "suv", "suv"];
function spawnAI() {
  const old = AI.length === 16 && AI.every((a) => a.obj && (a.obj.userData.cmDone || !a.obj.userData.cmk)) ? AI.map((a) => a.obj) : null; // fertige Verkehrsautos wiederverwenden: kein Neubau und kein Hochladen bei jedem Start
  if (!old) AI.forEach((a) => { scene.remove(a.obj); LATE.push([a.obj, 4]); }); AI.length = 0;
  for (let i = 0; i < 9; i++) AI.push({ s: sA + 146 + i * 230 + rnd() * 60, d: LANE, dir: 1, cruise: 17 + rnd() * 7, v: 18 });
  for (let i = 0; i < 7; i++) AI.push({ s: sA + 286 + i * 290 + rnd() * 80, d: -LANE, dir: -1, cruise: 18 + rnd() * 6, v: 18 });
  if (old) { AI.forEach((a, i) => { a.obj = old[i]; a.obj.visible = true; }); return; }
  AI.forEach((a, i) => { a.obj = makeCar(AIS[i % AIS.length], { paint: AIC[i % AIC.length], rim: "#9aa3ad", vid: "verkehr-" + i }, false); carGlow(a.obj); scene.add(a.obj); });
}
const bolts = [];
{
  const sh = new THREE.Shape(); sh.moveTo(0.1, 0.6); sh.lineTo(-0.25, 0); sh.lineTo(0, 0); sh.lineTo(-0.12, -0.6); sh.lineTo(0.28, 0.12); sh.lineTo(0.03, 0.12); sh.lineTo(0.1, 0.6);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); geo.center();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb000, emissiveIntensity: 1.8, metalness: 0.3, roughness: 0.3 });
  const gt = glowTex("rgba(255,210,63,0.85)");
  for (let s = 260, i = 0; s < S_END - 80; s += 240, i++) {
    const m = new THREE.Mesh(geo, mat), gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    gl.scale.set(2.6, 2.6, 1); const g = new THREE.Group(); g.add(m, gl); g.scale.setScalar(1.3); scene.add(g);
    bolts.push({ s, d: i % 2 ? -LANE : LANE, g, got: false });
  }
}
function placeCar(o, s, d, psi, roll, pitchA, heave) {
  const f = frame(s), r = rightOf(f.th), f2 = frame(s + 1.5), f1 = frame(s - 1.5);
  o.position.set(f.x + r[0] * d, f.y + 0.03, f.z + r[1] * d);
  const pa = -Math.atan2(f2.y - f1.y, 3);
  o.rotation.set(Math.abs(psi) > 1.57 ? -pa : pa, f.th - psi, 0);
  const bd = o.children[0]; if (bd) { bd.rotation.z = roll; bd.rotation.x = pitchA; if (bd.userData.y0 === undefined) bd.userData.y0 = bd.position.y; bd.position.y = bd.userData.y0 + (heave || 0); }
}

/* ---------- Eingabe ---------- */
const keys = {}, touch = { l: 0, r: 0, gas: 0, brake: 0 };
addEventListener("keydown", (e) => {
  if (/^Arrow|Space/.test(e.code) && state !== "menu" && state !== "end") e.preventDefault();
  keys[e.code] = true;
  if (e.code === "Enter" && (state === "menu" || state === "end")) start();
  if (e.code === "KeyC" && !e.repeat) nextCam();
  if (e.code === "KeyH" && !e.repeat) nextAid();
  if (e.code === "KeyM" && !e.repeat) toggleSound();
  if (e.code === "KeyN" && !e.repeat) { initSound(); toggleMusic(); }
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
document.querySelectorAll("[data-t]").forEach((b) => {
  const k = b.getAttribute("data-t");
  const on = (e) => { e.preventDefault(); touch[k] = 1; }, off = (e) => { e.preventDefault(); touch[k] = 0; };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
});

/* ---------- Ton (synthetisch, kein Download) ---------- */
let AC = null, snd = null, soundOn = true;
try { soundOn = localStorage.getItem("evc24-sound") !== "0"; } catch (e) {}
function initSound() {
  if (AC || !window.AudioContext && !window.webkitAudioContext) return;
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
  const master = AC.createGain(); master.gain.value = soundOn ? 0.55 : 0; master.connect(comp);
  // Hall für Lawinengalerie (selbst erzeugte Impulsantwort)
  const conv = AC.createConvolver(), ir = AC.createBuffer(2, AC.sampleRate * 1.6, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) { const t = i / AC.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3.2) * (t < 0.012 ? 0 : 1) + (i === Math.round(AC.sampleRate * 0.03) ? 0.6 : 0); } }
  conv.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0; conv.connect(wet); wet.connect(master);
  const bus = AC.createGain(); bus.connect(master); bus.connect(conv);
  const nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const noise = (type, f, q, dest) => { const src = AC.createBufferSource(); src.buffer = nb; src.loop = true; src.playbackRate.value = 0.8 + Math.random() * 0.4; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = AC.createGain(); g.gain.value = 0; src.connect(fl); fl.connect(g); g.connect(dest || bus); src.start(); return { g, fl }; };
  const osc = (type, f, dest) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(dest); o.start(); return { o, g }; };
  // E-Antrieb: Motor-Ordnungen + Getriebe-Heulen + Umrichter, gefiltert
  const mlp = AC.createBiquadFilter(); mlp.type = "lowpass"; mlp.frequency.value = 2400; mlp.Q.value = 0.4; const mg = AC.createGain(); mg.gain.value = 0; mlp.connect(mg); mg.connect(bus);
  const m1 = osc("sine", 100, mlp), m2 = osc("triangle", 100, mlp), m3 = osc("sine", 100, mlp), m4 = osc("sawtooth", 50, mlp), inv = osc("sine", 3900, mlp);
  m1.g.gain.value = 0.55; m2.g.gain.value = 0.16; m3.g.gain.value = 0.28; m4.g.gain.value = 0.05;
  const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = 23; vg.gain.value = 3; vib.connect(vg); vg.connect(m1.o.frequency); vg.connect(m3.o.frequency); vib.start();
  snd = { master, wet, bus, mg, mlp, m1, m2, m3, m4, inv, tyre: noise("bandpass", 520, 0.7), tyreHi: noise("highpass", 2600, 0.5), gravel: noise("bandpass", 1700, 0.6), wind: noise("lowpass", 500, 0.4),
    sq1: osc("sawtooth", 900, mlp), sq2: osc("sawtooth", 950, mlp), scrape: noise("bandpass", 2400, 5), pass: noise("bandpass", 700, 0.7), last: 0 };
  const sqf = AC.createBiquadFilter(); sqf.type = "bandpass"; sqf.frequency.value = 1050; sqf.Q.value = 3; const sqg = AC.createGain(); sqg.gain.value = 0;
  snd.sq1.g.disconnect(); snd.sq2.g.disconnect(); snd.sq1.g.gain.value = snd.sq2.g.gain.value = 0.5; snd.sq1.g.connect(sqf); snd.sq2.g.connect(sqf); sqf.connect(sqg); sqg.connect(bus); snd.sqg = sqg; snd.sqf = sqf;
  snd.vib = vib; snd.vibG = vg; snd.wh = osc("sine", 400, mlp); snd.wh.g.gain.value = 0; snd.whG = snd.wh.g;
  snd.wh2 = osc("sine", 500, mlp);
  { // Elektro-Klangteppich nach Art der deutschen Elektro-Sportwagen: tiefer, warmer Akkord aus leicht verstimmten Sägezähnen, Filter öffnet mit Tempo und Last
    const pf = AC.createBiquadFilter(); pf.type = "lowpass"; pf.frequency.value = 400; pf.Q.value = 5; const pg = AC.createGain(); pg.gain.value = 0; pf.connect(pg); pg.connect(bus);
    snd.pad = [osc("sawtooth", 60, pf), osc("sawtooth", 60.4, pf), osc("sawtooth", 90, pf), osc("triangle", 120, pf)]; snd.pad.forEach((o, i) => { o.g.gain.value = [0.5, 0.45, 0.32, 0.25][i]; }); snd.padF = pf; snd.padG = pg; } snd.av1 = osc("triangle", 440, bus); snd.av2 = osc("sine", 660, bus); // zweiter Motor/Getriebe-Ton und Fussgänger-Warnton der Elektroautos
  // Verbrenner: Auspuff-Rauschen auf der Zündfrequenz (verzerrt), Turbo-Pfeifen, Abblasen und Fehlzündungs-Knallen beim Gaswegnehmen
  const shp = AC.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(x * 2.6); } shp.curve = cv; shp.connect(mlp);
  snd.exh = noise("bandpass", 200, 2.2, shp); snd.exh2 = noise("bandpass", 400, 3, shp); snd.turbo = osc("sine", 3000, bus); snd.bov = noise("highpass", 2200, 0.7); snd.pop = noise("bandpass", 420, 0.9); snd.popF = 0; applyVoice();
  startMusic();
}
// Unfallgeräusche: jede Art hat einen eigenen, auch auf Handy-Lautsprechern klar erkennbaren Charakter.
// rail = Stahl-KLONG mit langem Nachhall, wall = schwerer, trockener Stein-WUMMS mit Bröckeln,
// car = Blech-Knautschen + Glas splittert, bump = kurzes Plastik-Tock-Tock, off = Kies-Rauschen, kerb = Rattern.
function impact(str, kind) {
  if (!snd || str < 0.05) return; const t0 = AC.currentTime, s = Math.min(1, str), sr = AC.sampleRate;
  kind = kind === true || kind === undefined ? "rail" : kind;
  const out = AC.createGain(); out.gain.value = 0.62; // leiser als zuvor (1.15), Wunsch 13.12. const pan = AC.createStereoPanner ? AC.createStereoPanner() : null; if (pan) { pan.pan.value = Math.max(-0.8, Math.min(0.8, (P.hitSide || 0) * 0.6)); out.connect(pan); pan.connect(snd.bus); } else out.connect(snd.bus);
  const burst = (dur, decay, color) => { const b = AC.createBuffer(1, Math.ceil(sr * dur), sr), d = b.getChannelData(0); let br = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; br = color ? br * color + w * (1 - color) : w; d[i] = br * Math.exp(-i / sr * decay) * (color ? 3 : 1); } const src = AC.createBufferSource(); src.buffer = b; return src; };
  const chain = (src, type, f, q, vol, at = 0, dst = out) => { const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = AC.createGain(); g.gain.value = vol; src.connect(fl); fl.connect(g); g.connect(dst); src.start(t0 + at); return g; };
  // Verzerrer: gibt tiefen Schlägen Obertöne, damit man sie auch auf kleinen Lautsprechern hört
  const drive = (k) => { const w = AC.createWaveShaper(), c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 255.5 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); } w.curve = c; w.connect(out); return w; };
  const tone = (type, f0, f1, dur, vol, at = 0, dst = out) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0 + at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + at + dur * 0.7); g.gain.setValueAtTime(0.0001, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t0 + at + dur); o.connect(g); g.connect(dst); o.start(t0 + at); o.stop(t0 + at + dur + 0.05); return o; };
  const glass = (n, spread, vol) => { for (let i = 0; i < n; i++) { const at = 0.02 + Math.random() * spread, o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = 2400 + Math.random() * 4800; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol * (0.4 + Math.random() * 0.6), t0 + at + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t0 + at + 0.04 + Math.random() * 0.15); o.connect(g); g.connect(out); o.start(t0 + at); o.stop(t0 + at + 0.22); } chain(burst(0.5, 7, 0), "highpass", 5000, 0.5, vol * 2.2, 0.01); };
  if (kind === "off" || kind === "kerb") return offSound(s, kind, out, burst, chain, drive, tone);

  if (kind === "rail") {
    // LEITPLANKE: heller Stahl-Anschlag, dann ein langes, unharmonisches KLOOONG, das schwingt (Blech biegt sich),
    // danach klappern die Pfosten nach. Kein Knautschen, kein Glas: das ist ein reiner Metallklang.
    chain(burst(0.03, 120, 0), "highpass", 3200, 0.8, 0.6 * s, 0);
    const base = 300 + Math.random() * 50, len = 0.9 + s * 0.9;
    const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.5 + Math.random() * 2; lg.gain.value = base * 0.012; lfo.connect(lg); lfo.start(t0); lfo.stop(t0 + len + 0.2);
    for (const [r, v, d] of [[1, 0.30, 1], [2.32, 0.22, 0.85], [4.25, 0.15, 0.65], [6.63, 0.09, 0.45], [9.38, 0.05, 0.3]]) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = r < 3 ? "triangle" : "sine"; o.frequency.value = base * r; lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v * (0.45 + 0.55 * s), t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0006, t0 + len * d);
      o.connect(g); g.connect(out); if (snd.wet) g.connect(snd.wet); o.start(t0); o.stop(t0 + len + 0.1);
    }
    tone("sine", 150, 120, 0.25, 0.35 * s, 0, drive(3)); // das Blech federt zurück: "wumm" der Planke
    for (let i = 0; i < 3; i++) { const at = 0.12 + i * (0.09 + Math.random() * 0.05); chain(burst(0.04, 90, 0), "bandpass", 1800 + Math.random() * 900, 4, 0.3 * s, at); tone("triangle", base * 2.32 * (1.05 + Math.random() * 0.2), base * 2.3, 0.12, 0.06 * s, at); }
    return;
  }
  if (kind === "wall") {
    // MAUER / BETON: sehr schwerer, dumpfer, trockener WUMMS ohne Nachklingen, dann bröckeln Steine und Mörtel,
    // Staub rieselt. Kein Metall-Klang.
    const dr = drive(4);
    tone("sine", 110, 38, 0.38, 0.95 * s, 0, dr);
    tone("triangle", 70, 30, 0.3, 0.5 * s, 0.005, dr);
    chain(burst(0.3, 16, 0.75), "lowpass", 520, 0.7, 1.2 * s, 0);
    chain(burst(0.12, 40, 0), "bandpass", 420, 1.2, 0.8 * s, 0);
    const n = 8 + Math.round(s * 12);
    for (let i = 0; i < n; i++) { const at = 0.05 + Math.pow(Math.random(), 1.6) * 0.8; chain(burst(0.035, 110, 0), "bandpass", 700 + Math.random() * 2600, 3, (0.18 + Math.random() * 0.22) * s, at); }
    chain(burst(1.1, 3.2, 0.92), "bandpass", 900, 0.5, 0.45 * s, 0.08); // Staub und Splitt
    if (s > 0.7) glass(6 + Math.round(s * 6), 0.3, 0.05 * s);
    return;
  }
  if (kind === "bump") {
    // LEICHTER RUMMS beim Auffahren: kurzes, hohles Plastik-"Tock-Tock" der Stossfänger, sonst nichts.
    for (let i = 0; i < 2; i++) { const at = i * 0.07; chain(burst(0.05, 70, 0), "bandpass", 950 - i * 200, 3.5, 0.7 * s, at); tone("sine", 260 - i * 40, 180, 0.09, 0.35 * s, at, drive(2.5)); }
    chain(burst(0.03, 120, 0), "highpass", 2500, 0.7, 0.25 * s, 0.002);
    return;
  }
  // AUTO GEGEN AUTO (frontal): lautes Blech-Knautschen (viele raue Stösse), Kunststoff kracht,
  // eine tiefe Blech-Delle "bongt", und immer Glas, das splittert und auf die Strasse rieselt.
  const dr = drive(3.5);
  tone("sine", 95, 34, 0.3, 0.8 * s, 0, dr);
  const n = 5 + Math.round(s * 6);
  for (let i = 0; i < n; i++) chain(burst(0.14, 22 + Math.random() * 18, 0.2), "bandpass", 450 + Math.random() * 1500, 1.6, 0.6 * s * (1 - i / (n + 2)), i * (0.018 + Math.random() * 0.03));
  chain(burst(0.07, 55, 0), "highpass", 1900, 0.6, 0.55 * s, 0.004);
  const so = tone("sawtooth", 340, 130, 0.35, 0.22 * s, 0.01); // Blech-Delle
  glass(10 + Math.round(s * 12), 0.55, 0.07 * s + 0.02);
  chain(burst(0.7, 6, 0.85), "bandpass", 1100, 0.8, 0.35 * s, 0.15); // Teile rieseln
}

// Abkommen von der Strasse und Zurück über die Kante
function offSound(s, kind, out, burst, chain, drive, tone) {
  if (kind === "kerb") {
    // RANDSTEIN: schnelles "Drrrt" (Reifen hüpfen über die Kante), dumpf und rhythmisch
    const dr = drive(3); for (let i = 0; i < 5; i++) { const at = i * 0.042; tone("square", 120, 90, 0.05, 0.22 * s * (1 - i * 0.12), at, dr); chain(burst(0.03, 90, 0.4), "bandpass", 420, 2, 0.4 * s, at); }
    return;
  }
  // AUSFAHRT INS GELÄNDE: Fahrwerk schlägt dumpf durch, dann eine lange Kies-Garbe mit prasselnden
  // Steinchen am Unterboden und Gras/Zweigen, die an der Karosserie streifen.
  tone("sine", 75, 32, 0.25, 0.6 * s, 0, drive(3));
  chain(burst(1.4, 2.2, 0.55), "bandpass", 1500, 0.45, 0.55 * s, 0.02); // Kiesgarbe
  for (let i = 0; i < 12 + Math.round(s * 16); i++) chain(burst(0.02, 170, 0), "highpass", 2800 + Math.random() * 3500, 1, 0.2 * s, Math.random() * 1.1); // Steinchen
  chain(burst(1, 3, 0.3), "highpass", 4500, 0.4, 0.25 * s, 0.1); // Gras und Zweige
}
/* Musik: eigene, einfache Synth-Pop-Schleife (selbst komponiert, keine fremde Melodie) */
let musicOn = true, mus = null;
try { musicOn = localStorage.getItem("evc24-music") !== "0"; } catch (e) {}
const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
const CHORDS = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]];
const MEL = [76, 79, 81, 79, 76, 74, 72, 74, 74, 76, 79, 76, 74, 72, 71, 72, 72, 76, 77, 76, 72, 69, 67, 69, 69, 72, 74, 72, 69, 67, 65, 67];
function startMusic() {
  if (!AC || mus) return;
  const g = AC.createGain(); g.gain.value = musicOn ? 0.09 : 0; g.connect(snd.master);
  const dl = AC.createDelay(); dl.delayTime.value = 0.27; const fb = AC.createGain(); fb.gain.value = 0.25; dl.connect(fb); fb.connect(dl); dl.connect(g);
  mus = { g, dl, next: AC.currentTime + 0.1, step: 0 };
}
function note(freq, t0, dur, type, vol, dest) {
  const o = AC.createOscillator(), e = AC.createGain(); o.type = type; o.frequency.value = freq;
  e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + 0.01); e.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(e); e.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
}
/* ruhige Lobby-Musik für Menü und Showroom: weite Akkordflächen, Glocken-Melodie mit Echo, wie Bergluft */
const LCH = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 60, 64], [55, 59, 62, 69]];
const LMEL = [76, 0, 0, 0, 79, 0, 76, 0, 74, 0, 0, 0, 72, 0, 0, 0, 72, 0, 0, 0, 74, 0, 76, 0, 71, 0, 0, 0, 0, 0, 0, 0];
function padNote(freq, t0, dur, vol, dest) {
  for (const dt of [-5, 5]) { const o = AC.createOscillator(), e = AC.createGain(), f = AC.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = freq; o.detune.value = dt; f.type = "lowpass"; f.frequency.value = 900;
    e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + 1.2); e.gain.setValueAtTime(vol, t0 + dur - 1.2); e.gain.linearRampToValueAtTime(0, t0 + dur);
    o.connect(f); f.connect(e); e.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05); }
}
function lobbyTick() {
  const spb = 60 / 76 / 2;
  while (mus.next < AC.currentTime + 0.25) {
    const st = mus.step, t0 = mus.next, ch = LCH[Math.floor(st / 16) % 4];
    if (st % 16 === 0) { ch.forEach((n) => padNote(N(n), t0, spb * 16 + 0.6, 0.05, mus.g)); note(N(ch[0] - 12), t0, spb * 14, "sine", 0.45, mus.g); }
    const m = LMEL[st % 32]; if (m) { note(N(m + 12), t0, spb * 5, "sine", 0.15, mus.g); note(N(m + 24), t0, spb * 2, "sine", 0.03, mus.dl); }
    if (st % 4 === 2) note(N(ch[2] + 12), t0, spb * 3, "triangle", 0.06, mus.dl);
    mus.step++; mus.next += spb;
  }
}
function musicTick() {
  if (!mus || !musicOn) return;
  const lobby = state !== "run" && state !== "count";
  if (lobby !== mus.lobby) { mus.lobby = lobby; mus.step = 0; mus.next = Math.max(mus.next, AC.currentTime + 0.15); }
  if (lobby) return lobbyTick();
  const spb = 60 / 120 / 2;
  while (mus.next < AC.currentTime + 0.2) {
    const st = mus.step, bar = Math.floor(st / 8) % 4, t0 = mus.next, ch = CHORDS[bar];
    if (st % 2 === 0) note(N(ch[0] - 12), t0, spb * 1.8, "triangle", 0.5, mus.g);
    note(N(ch[st % 3] + 12), t0, spb * 0.8, "square", 0.08, mus.g);
    if (st % 4 === 0) { const o = AC.createOscillator(), e = AC.createGain(); o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12); e.gain.setValueAtTime(0.6, t0); e.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15); o.connect(e); e.connect(mus.g); o.start(t0); o.stop(t0 + 0.2); }
    const m = MEL[st % 32]; if (st % 2 === 0 || st % 8 === 7) { note(N(m), t0, spb * 1.6, "triangle", 0.15, mus.g); note(N(m), t0, spb * 1.4, "square", 0.035, mus.g); note(N(m), t0, spb * 1.6, "sine", 0.08, mus.dl); }
    mus.step++; mus.next += spb;
  }
}
function toggleMusic() { musicOn = !musicOn; try { localStorage.setItem("evc24-music", musicOn ? "1" : "0"); } catch (e) {} if (mus) { mus.g.gain.value = musicOn ? 0.09 : 0; mus.next = AC.currentTime + 0.05; } const b = $("mus"); if (b) b.style.opacity = musicOn ? 1 : 0.45; }
function toggleSound() { soundOn = !soundOn; try { localStorage.setItem("evc24-sound", soundOn ? "1" : "0"); } catch (e) {} if (snd) snd.master.gain.value = soundOn ? 0.55 : 0; const b = $("snd"); if (b) b.textContent = soundOn ? "🔊" : "🔇"; }
function soundTick(thr) {
  if (!snd) return; const now = AC.currentTime, run = state === "run", vx = Math.abs(P.vx), sp = vx / car.vmax;
  const set = (p, v, tc) => p.setTargetAtTime(v, now, tc || 0.05);
  // Motor: Frequenzen proportional zur Drehzahl (fixe Untersetzung), Lautstärke nach Last
  const V = snd.vox || VOX.city, E = car.eng, f = E && V.ice ? Math.max(E.idle, P.rpm || E.idle) / 60 * E.cyl / 2 : V.f0 + vx * V.k;
  if (E && V.ice) { // Verbrenner: Zündfrequenz aus der Drehzahl, Auspuff-Rasseln nach Last, Turbo, Knallen beim Gaswegnehmen
    const rx = (P.rpm || E.idle) / E.red, lo = run && !P.shT ? Math.max(0, P.load) : 0;
    set(snd.exh.fl.frequency, f, 0.03); set(snd.exh2.fl.frequency, f * 2, 0.03); set(snd.exh.g.gain, soundOn ? (0.05 + lo * 0.3) * V.ex * (0.5 + rx) : 0, 0.05); set(snd.exh2.g.gain, soundOn ? (0.02 + lo * 0.16) * V.ex * rx : 0, 0.05);
    set(snd.turbo.o.frequency, 1500 + rx * 4200, 0.25); set(snd.turbo.g.gain, soundOn && E.turbo && run ? lo * rx * 0.016 * (V.tb || 1) : 0, 0.3);
    if (snd.lastThr && !thr && rx > 0.55 && E.turbo && run) { snd.bov.g.gain.cancelScheduledValues(now); snd.bov.g.gain.setValueAtTime(soundOn ? 0.09 : 0, now); snd.bov.g.gain.setTargetAtTime(0, now + 0.05, 0.12); }
    if (run && !thr && rx > 0.45 && Math.random() < 0.09 * rx * (V.pop || 1)) { snd.pop.fl.frequency.setValueAtTime(260 + Math.random() * 500, now); snd.pop.g.gain.cancelScheduledValues(now); snd.pop.g.gain.setValueAtTime(soundOn ? 0.18 + Math.random() * 0.22 : 0, now); snd.pop.g.gain.setTargetAtTime(0, now + 0.012, 0.025); }
    if (P.shUp && run) { if (P.shUp > 0 && rx > 0.5) { snd.pop.g.gain.setValueAtTime(soundOn ? 0.16 : 0, now); snd.pop.g.gain.setTargetAtTime(0, now + 0.015, 0.03); } P.shUp = 0; }
  } else if (snd.exh) { set(snd.exh.g.gain, 0); set(snd.exh2.g.gain, 0); set(snd.turbo.g.gain, 0); }
  snd.lastThr = thr;
  set(snd.m1.o.frequency, f); set(snd.m2.o.frequency, f * V.h2); const fold = (x) => { // Heulen im hörbaren Bereich halten, auch auf Handy-Lautsprechern
    while (x > 4200) x *= 0.5; return x; }; set(snd.wh.o.frequency, E && V.ice ? 120 + vx * (V.gk || 20) : fold(f * V.hw)); { const w = fold(f * V.hw), r = (V.w2r || 1.5) * 1.003; { const ev = !V.ice && soundOn, pp = V.pp || 1, fp = (48 + vx * 2.1) * pp; [1, 1.006, 1.5, 2.0].forEach((k, i) => set(snd.pad[i].o.frequency, fp * k, 0.06));
    set(snd.padF.frequency, 280 + Math.min(1, sp * 1.3) * 2200 + Math.max(0, P.load) * 700, 0.08); set(snd.padG.gain, ev ? (V.pg ?? 0.12) * (run ? (P.load > 0 ? 0.55 + P.load * 0.6 : 0.4) * (0.45 + Math.min(1, sp * 1.6)) : 0.12) : 0, 0.08); }
  set(snd.wh2.o.frequency, w * r > 4400 ? w / r : w * r, 0.05); } set(snd.wh2.g.gain, run && !V.ice ? (V.w2g || 0) * (0.2 + Math.min(1, sp * 1.5)) * (P.load > 0 ? 1 : 0.5) : 0, 0.08);
  { const a = V.av && !V.ice && soundOn ? V.av[2] * Math.max(0, 1 - vx / 7) * (run || state === "count" ? 1 : 0) : 0; set(snd.av1.g.gain, a, 0.1); set(snd.av2.g.gain, a * 0.7, 0.1); if (V.av) { set(snd.av1.o.frequency, V.av[0] * (1 + vx * 0.02), 0.1); set(snd.av2.o.frequency, V.av[1] * (1 + vx * 0.02), 0.1); } } set(snd.wh.g.gain, run ? V.wh * (0.25 + Math.min(1, sp * 1.4)) * (P.load > 0 ? 1 : 0.55) : 0, 0.08); set(snd.m3.o.frequency, f * 0.5); set(snd.m4.o.frequency, f * 0.25);
  const step = vx < 9 ? [620, 830, 1100, 1450][Math.min(3, Math.floor(vx / 2.3))] : 3900 + vx * 8; set(snd.inv.o.frequency, step, 0.01);
  set(snd.inv.g.gain, run ? (vx < 9 ? 0.09 : 0.025) * Math.abs(P.load) * V.inv : 0);
  const ld = E && V.ice ? (run ? (P.shT ? 0.035 : P.load > 0 ? 0.06 + P.load * 0.1 : 0.04) * (0.55 + 0.6 * (P.rpm || E.idle) / E.red) : 0.03) : run ? (P.load > 0 ? 0.05 + P.load * 0.11 : P.load < 0 ? 0.04 : 0.018) * (0.4 + Math.min(1, sp * 1.6)) : 0.006;
  set(snd.mg.gain, soundOn ? ld * V.vol : 0, 0.06); set(snd.mlp.frequency, E && V.ice ? Math.max(250, 600 + (V.lb || 0) + 3600 * (P.rpm || E.idle) / E.red + (P.load > 0 ? 1100 : 0)) : Math.max(300, 900 + V.lp) + vx * 45 + (P.load > 0 ? 900 : 0), 0.06);
  // Reifen, Fahrbahn, Wind
  const surf = P.surf || 1, inG = inR(P.s, GAL, 6);
  set(snd.tyre.g.gain, run ? Math.min(0.2, vx * 0.0045) * (surf < 1 ? 0.6 : 1) : 0, 0.1); set(snd.tyre.fl.frequency, 380 + vx * 9, 0.2);
  set(snd.tyreHi.g.gain, run ? Math.min(0.05, vx * 0.0011) : 0, 0.1);
  set(snd.gravel.g.gain, run && surf < 1 ? Math.min(0.4, vx * 0.02) * (0.5 + Math.random()) : 0, 0.02);
  set(snd.wind.g.gain, run ? Math.min(0.28, sp * sp * 0.22 + vx * vx * 0.00004) : 0, 0.2); set(snd.wind.fl.frequency, 300 + vx * 18, 0.3);
  // Reifenquietschen: Tonhöhe schwankt mit dem Schlupf
  const sq = run && surf === 1 ? Math.max(0, Math.min(1, (P.slip - 0.22) * 0.9)) : 0;
  set(snd.sqg.gain, sq * 0.11, 0.04); set(snd.sq1.o.frequency, 820 + Math.random() * 120 + vx * 3, 0.02); set(snd.sq2.o.frequency, 870 + Math.random() * 160 + vx * 3, 0.02); set(snd.sqf.frequency, 950 + sq * 250, 0.05);
  set(snd.scrape.g.gain, run ? Math.min(0.18, (P.scrape || 0) * 0.22) : 0, 0.03); P.scrape *= 0.85;
  set(snd.scrape.fl.frequency, P.scrK === "wall" ? 650 : 2400, 0.05); snd.scrape.fl.Q.value = P.scrK === "wall" ? 1.1 : 5;
  const sf = P.surf || 1; if (run && snd.lastSurf !== undefined && vx > 7) { if (sf < 1 && snd.lastSurf >= 1) impact(Math.min(1, vx / 30), "off"); else if (sf >= 1 && snd.lastSurf < 1) impact(Math.min(1, vx / 35), "kerb"); } snd.lastSurf = sf;
  if (P.hit > 0.05) { impact(P.hit, P.hitK || "rail"); P.hit = 0; P.hitK = null; }
  // vorbeifahrender Verkehr
  let near = 1e9, rel = 0; for (const c of AI) { const ds = Math.abs(c.s - P.s); if (ds < near) { near = ds; rel = Math.abs(c.dir * c.v - P.vx); } }
  set(snd.pass.g.gain, run ? Math.min(0.25, rel * 0.006) * Math.max(0, 1 - near / 30) : 0, 0.06); set(snd.pass.fl.frequency, 500 + rel * 12, 0.1);
  set(snd.wet.gain, inG * 0.55, 0.15);
  musicTick();
}
// Ton erst nach der ersten Berührung (Browser-Regel), dann spielt im Menü die Lobby-Musik
const wakeSnd = () => { try { initSound(); if (AC && AC.state === "suspended") AC.resume(); } catch (e) {} };
addEventListener("pointerdown", wakeSnd, { passive: true }); addEventListener("keydown", wakeSnd); addEventListener("touchend", wakeSnd, { passive: true }); addEventListener("click", wakeSnd); // iPhone gibt Ton erst bei touchend/click frei
const sb = $("snd"); if (sb) { sb.textContent = soundOn ? "🔊" : "🔇"; sb.addEventListener("click", () => { initSound(); toggleSound(); }); }
const mb = $("mus"); if (mb) { mb.style.opacity = musicOn ? 1 : 0.45; mb.addEventListener("click", () => { if (!AC) { initSound(); if (AC && AC.state === "suspended") AC.resume(); if (!musicOn) toggleMusic(); return; } if (AC.state === "suspended") AC.resume(); toggleMusic(); }); }
function nextCam() { camMode = [3, 2, 0, 1][camMode]; say(CAMN[camMode]); try { localStorage.setItem("evc24-cam", camMode); } catch (e) {} }
function nextAid() { aidLvl = (aidLvl + 1) % 3; try { localStorage.setItem("evc24-aids", aidLvl); } catch (e) {} say(AIDS[aidLvl].n); const b = $("aid"); if (b) b.style.opacity = [1, 0.75, 0.45][aidLvl]; }
try { const c = +localStorage.getItem("evc24-cam"); if (c >= 0 && c < 4) camMode = c; } catch (e) {}
const cb = $("cam"); if (cb) cb.addEventListener("click", nextCam);


/* ---------- HUD ---------- */
const H = { aid: $("h-aid"), kmh: $("h-kmh"), bar: $("h-batbar"), bat: $("h-bat"), time: $("h-t"), best: $("h-best"), prog: $("h-prog"), msg: $("h-msg"), cnt: $("h-count"), map: $("h-map") };
function fmt(s) { const m = Math.floor(s / 60), r = (s % 60).toFixed(2); return m + ":" + (r < 10 ? "0" : "") + r; }
function say(m) { if (!H.msg) return; H.msg.textContent = m; H.msg.classList.add("on"); msgT = 1.8; }
const mapCtx = H.map ? H.map.getContext("2d") : null;
const mapPts = (() => { const pts = [], sc = 140 / Math.max(maxX - minX, maxZ - minZ); for (let i = 0; i <= TLEN; i += 8) pts.push([10 + (TX[i] - minX) * sc, 10 + (TZ[i] - minZ) * sc]); return { pts, sc }; })();
function drawMap() {
  if (!mapCtx) return; const g = mapCtx; g.clearRect(0, 0, 160, 160);
  g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.35)"; g.lineCap = g.lineJoin = "round"; g.beginPath(); mapPts.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
  const dot = (s, col, r) => { const f = frame(s); g.fillStyle = col; g.beginPath(); g.arc(10 + (f.x - minX) * mapPts.sc, 10 + (f.z - minZ) * mapPts.sc, r, 0, 7); g.fill(); };
  dot(sB, "#fff", 4); if (sA !== S_START) dot(sA, "#9BEAF0", 3); AI.forEach((a) => dot(a.s, a.dir > 0 ? "#9fb0c0" : "#f2b33d", 2.2)); dot(P.s, "#2BB3C0", 4.5);
}
function hudTick() {
  hudGoal();
  racingClass();
  if (!H.kmh) return;
  H.kmh.textContent = Math.round(P.v * 3.6);
  H.bar.style.width = Math.max(0, P.bat) + "%"; H.bar.style.background = P.bat > 30 ? "#3DDC84" : P.bat > 12 ? "#FFC23D" : "#FF4D4D";
  H.bat.textContent = Math.round(P.bat) + " %" + (car.eng ? " · " + (P.shT && P.shUp > 0 ? "↑" : "") + (P.gear || 1) + ". Gang" : ""); { const ln = H.bat.parentNode && H.bat.parentNode.firstChild; if (ln && ln.nodeType === 3) ln.nodeValue = car.eng ? "Tank " : "Batterie "; } if (H.aid) H.aid.textContent = ["Fahrhilfen voll", "Fahrhilfen sportlich", "Fahrhilfen aus"][aidLvl];
  H.time.textContent = fmt(t); H.best.textContent = best[car.id] ? "Bestzeit " + fmt(best[car.id]) : "Noch keine Bestzeit";
  H.prog.style.width = (Math.max(0, Math.min(1, (P.s - sA) / (sB - sA))) * 100) + "%";
  H.cnt.textContent = state === "count" ? (count > 0 ? Math.ceil(count) : "LOS!") : ""; H.cnt.classList.toggle("on", state === "count");
  drawMap();
}

/* ---------- Physik: Einspur-Modell mit Reifen-Schräglauf, Lastverlagerung, Traktion, ABS und Fahrhilfen ---------- */
const G = 9.81, WB = 2.7;
const MASS = { gravel: 2250, kamm: 1720, erally: 1380, city: 1450, suv: 2150, rally: 1480, hyper: 1750, sedan: 1950, retro: 1380, velo: 2050, torpedo: 1450, aurora: 1500, blade: 1650, proto: 1300, b4: 1320, wrc: 1380, wedge: 1060, saetta: 1690, gtnord: 1780, kaze: 1640, vortex: 1950, zenit: 1890, tempesta: 1450, nova: 2150, venturi: 1680, arco: 1995, jarl: 1420, freccia: 1430 };
const DRV = { gravel: "AWD", kamm: "RWD", erally: "AWD", city: "FWD", suv: "AWD", rally: "AWD", hyper: "AWD", aurora: "RWD", blade: "AWD", proto: "RWD", retro: "RWD", velo: "AWD", torpedo: "RWD", b4: "AWD", wrc: "AWD", wedge: "RWD", saetta: "AWD", gtnord: "RWD", kaze: "AWD", vortex: "AWD", zenit: "AWD", tempesta: "RWD", nova: "AWD", venturi: "AWD", arco: "AWD", jarl: "RWD", freccia: "RWD" };
const AIDS = [{ n: "Fahrhilfen: voll", tcs: 1, asm: 4.5, cs: 0.5 }, { n: "Fahrhilfen: sportlich", tcs: 0.6, asm: 1.2, cs: 0 }, { n: "Fahrhilfen: aus", tcs: 0, asm: 0, cs: 0 }];
let aidLvl = 0; try { aidLvl = +(localStorage.getItem("evc24-aids") || 0) % 3; } catch (e) {}
// Neue Autos: [Anteil Hinterachse am Radstand a/WB, Schwerpunkthöhe m, Wanksteifigkeit, Trägheitsfaktor]
const CHX = { b4: [0.47, 0.5, 9.5, 0.98], wrc: [0.46, 0.5, 9.5, 1.0], wedge: [0.56, 0.46, 9, 0.9], saetta: [0.55, 0.42, 11, 1.0], gtnord: [0.5, 0.46, 10.5, 1.08], kaze: [0.54, 0.43, 11, 1.0], vortex: [0.54, 0.4, 12, 1.02], zenit: [0.52, 0.4, 12, 1.04], nova: [0.52, 0.4, 12, 1.06], venturi: [0.55, 0.36, 12.5, 1.0], arco: [0.52, 0.42, 11.5, 1.1], jarl: [0.56, 0.37, 13, 0.97], freccia: [0.55, 0.38, 11, 1.04], tempesta: [0.56, 0.36, 13, 0.96] };
function chassis() {
  const m = MASS[car.shape] || 1600, drv = (car.real && car.real.drv) || DRV[car.shape] || "RWD";
  const X = CHX[car.shape], a = WB * (X ? X[0] : drv === "FWD" ? 0.44 : car.shape === "proto" || car.shape === "hyper" ? 0.54 : 0.49), b = WB - a;
  const S = SHAPE[car.shape] || {}, tw = (S.W || 1.86) * 0.84 + (car.look.wide ? 0.06 : 0);
  return { m, Iz: m * a * b * (X ? X[3] : 1.05), a, b, h: (car.look.low ? 0.42 : X ? X[1] : car.shape === "suv" ? 0.62 : car.shape === "gravel" ? 0.68 : car.shape === "hyper" || car.shape === "proto" || car.shape === "blade" ? 0.4 : 0.52),
    fd: drv === "FWD" ? 1 : drv === "AWD" ? 0.42 : 0, drv, tw, kf: drv === "FWD" ? 0.6 : drv === "AWD" ? 0.55 : 0.5, aero: aeroK(car.shape, m),
    rollW: X ? X[2] : car.shape === "gravel" || car.shape === "suv" ? 7.2 : car.look.low || car.shape === "hyper" || car.shape === "kamm" ? 11 : 9 };
}
const pac = (al) => Math.sin(1.45 * Math.atan(12 * al)); // eigene vereinfachte Reifenkurve: Spitze bei ~9°, danach weicher Abfall
const INP = { steer: null };
function step(dt) {
  const C = P.ch || (P.ch = chassis());
  const thr = keys.ArrowUp || keys.KeyW || touch.gas ? 1 : 0, brk = keys.ArrowDown || keys.KeyS || touch.brake ? 1 : 0;
  const steerIn = INP.steer !== null ? INP.steer : (keys.ArrowRight || keys.KeyD || touch.r ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || touch.l ? 1 : 0);
  const f = frame(P.s), slope = (frame(P.s + 2).y - frame(P.s - 2).y) / 4, AID = AIDS[aidLvl];
  // Aussenräder im Kiesbankett (Auto ist ~1.7 m breit, Mitte max. RAIL-1): vorher nie erreichbar
  const surf = Math.abs(P.d) > HW - 0.55 ? (Math.abs(P.d) > HW - 0.25 ? 0.74 : 0.86) : 1; const sPrev = P.surf || 1; P.surf = surf;
  if (state === "run" && P.vx > 6 && surf !== sPrev) {
    P.rollV = (P.rollV || 0) + Math.sign(P.d) * (surf < sPrev ? -0.35 : 0.45) * Math.min(1, P.vx / 25); P.kerbT = 0.18; // ein Rad schlägt an der Kante an: Karosserie ruckt zur Seite
    if (surf < sPrev) { P.vx *= surf < 0.7 ? 0.9 : 0.95; P.r += (Math.random() - 0.5) * (surf < 0.7 ? 0.5 : 0.25); } // Rad gräbt sich in Kies/Wiese
    else if (surf === 1) { P.vx *= 0.97; P.r += (Math.random() - 0.5) * 0.35; } // hart über den Randstein zurück
  }
  const vx = P.vx, vy = P.vy, r = P.r, spd = Math.hypot(vx, vy), sp = Math.max(0, vx) / car.vmax;
  // Lenkung: geschwindigkeitsabhängig, begrenzt auf den nutzbaren Schräglauf (wie mit Lenkrad-Linearität)
  const mu = (car.grip + car.down * sp * sp) * surf;
  const dmax = Math.min(0.58, WB * mu * G / Math.max(vx * vx, 1) + 0.16);
  let target = -steerIn * dmax; // Modell: links positiv
  if (AID.cs && !steerIn && spd > 6) target += Math.max(-0.25, Math.min(0.25, Math.atan2(vy, Math.abs(vx)))) * AID.cs;
  // Lenkkräfte: schwere Autos lenken träger ein, im Stand/langsam geht das Lenkrad schneller, bei Tempo wird es ruhiger; Rückstellen schneller als Einlenken
  const rk = Math.pow(1450 / C.m, 0.3) * (1 + 0.5 * Math.max(0, 1 - spd / 22)) * (1 - 0.25 * Math.min(1, spd / 70));
  const rate = (Math.abs(target) > Math.abs(P.dl) ? 2.4 : 4.6) * rk * dt;
  P.dl += Math.max(-rate, Math.min(rate, target - P.dl)); P.delta = -P.dl;
  const dl = P.dl;
  // Radlasten mit Längs-Lastverlagerung (gefiltert)
  const m = C.m, down = car.down * sp * sp * m * G * 0.35;
  const Fzf = Math.max(0.2 * m * G, m * G * C.b / WB - m * P.axf * C.h / WB + down * 0.45), Fzr = Math.max(0.2 * m * G, m * G * C.a / WB + m * P.axf * C.h / WB + down * 0.55);
  // Quer-Lastverlagerung je Achse (Wanksteifigkeit vorn/hinten) und Reifen-Lastempfindlichkeit: das kurvenäussere Rad trägt mehr, aber mit weniger µ pro kN
  const Fz0 = m * G / 4, dLat = m * Math.abs(P.ayf) * C.h / C.tw;
  const axleMu = (Fz, share, bias) => { const dz = Math.min(Fz / 2, dLat * share), o = Fz / 2 + dz, i = Fz / 2 - dz, mw = (z) => Math.max(0.5, 1 - 0.11 * (z / Fz0 - 1)); return mu * bias * (o * mw(o) + i * mw(i)) / Fz; };
  const muF = axleMu(Fzf, C.kf, 1), muR = axleMu(Fzr, 1 - C.kf, 1.03);
  // Antrieb (E-Motor: Kraft fällt mit Drehzahl), Rekuperation beim Gaswegnehmen, Bremse mit ABS
  let Fdrive = 0;
  const E = car.eng;
  if (E) { // Getriebe: automatisch hoch- und runterschalten, beim Schalten kurz keine Kraft
    P.gear = P.gear || 1; P.shT = Math.max(0, (P.shT || 0) - dt);
    let rpm = rpmAt(E, P.gear, vx, car.vmax);
    if (!P.shT && P.gear < E.g && rpm > E.red * 0.965 && thr) { P.gear++; P.shT = E.sh; P.shUp = 1; P.pitchV = (P.pitchV || 0) + 0.04 + E.sh * 0.2; } // Schaltruck: Zugkraft fällt kurz weg, die Nase nickt
    else if (!P.shT && P.gear > 1 && rpmAt(E, P.gear - 1, vx, car.vmax) < E.red * (thr ? 0.82 : 0.68)) { P.gear--; P.shT = E.sh * 0.7; P.shUp = -1; }
    rpm = rpmAt(E, P.gear, vx, car.vmax); P.rpm = P.rpm ? P.rpm + (rpm + (thr && vx < 1.5 ? E.red * 0.25 : 0) - P.rpm) * Math.min(1, dt * 14) : rpm;
    // Kraft am Rad = Drehmoment × Übersetzung: im kleinen Gang viel, oben wenig; Kurve auf die Fahrwerte des Autos skaliert
    if (P.bat > 0 && thr) Fdrive = m * car.acc * Math.min(1.15, motorK(vx, car.vmax) * 1.08) * torqueK(E, rpm) * (P.shT ? 0.12 : 1) * (P.bat < 4 ? 0.5 + P.bat / 8 : 1) * (rpm >= E.red * 1.01 ? 0.2 : 1);
  } else if (P.bat > 0 && thr) Fdrive = m * car.acc * motorK(vx, car.vmax) * (P.bat < 4 ? 0.5 + P.bat / 8 : 1);
  if (brk && vx < 0.6) Fdrive = -m * 2.6 * (vx > -5 ? 1 : 0); // Rückwärtsgang
  const regen = !thr && !brk && vx > 3 ? m * (E ? 0.5 + 0.9 * (P.rpm || 0) / E.red : 1.1) : 0; // Verbrenner: Motorbremse statt Rekuperation
  const Fbrk = brk && vx > 0.6 ? m * 11.5 : 0;
  let Fxf = Fdrive * C.fd - Fbrk * 0.64 - regen * C.fd;
  let Fxr = Fdrive * (1 - C.fd) - Fbrk * 0.36 - regen * (1 - C.fd);
  let spinF = 0, spinR = 0, lockF = 0, lockR = 0;
  const limF = muF * Fzf, limR = muR * Fzr;
  // Traktionskontrolle / ABS
  if (Fxf > limF * 0.96) { if (AID.tcs) Fxf = limF * (0.9 - 0.1 * (1 - AID.tcs)); else { spinF = Math.min(1, (Fxf - limF) / limF + 0.3); Fxf = limF * 0.85; } }
  if (Fxr > limR * 0.96) { if (AID.tcs) Fxr = limR * (0.9 - 0.1 * (1 - AID.tcs)); else { spinR = Math.min(1, (Fxr - limR) / limR + 0.3); Fxr = limR * 0.85; } }
  if (-Fxf > limF * 0.88) { Fxf = -limF * 0.88; lockF = 0.02; }
  if (-Fxr > limR * 0.86) { Fxr = -limR * 0.86; lockR = 0.02; }
  if (vx < 0.6 && !thr && !brk) { Fxf = Fxr = 0; }
  // Seitenkräfte
  const avx = Math.max(Math.abs(vx), 3), sgn = vx >= 0 ? 1 : -1;
  // Reifen-Einlauflänge: Schräglauf baut sich über ~0,5 m Rollweg auf (weiches, echtes Einlenkverhalten)
  const afK = Math.atan2(vy + C.a * r, avx) - dl * sgn, arK = Math.atan2(vy - C.b * r, avx), relax = Math.min(1, (spd + 2) * dt / 0.5);
  P.af = (P.af || 0) + (afK - (P.af || 0)) * relax; P.ar = (P.ar || 0) + (arK - (P.ar || 0)) * relax;
  const af = spd < 3 ? afK : P.af, ar = spd < 3 ? arK : P.ar;
  const capF = Math.sqrt(Math.max(0.06, 1 - (Fxf / limF) ** 2)) * (1 - spinF * 0.6) - lockF;
  const capR = Math.sqrt(Math.max(0.06, 1 - (Fxr / limR) ** 2)) * (1 - spinR * 0.65) - lockR;
  let Fyf = -limF * capF * pac(af), Fyr = -limR * capR * pac(ar);
  if (spd < 3) { const k = spd / 3; Fyf *= k; Fyr *= k; }
  const drag = (C.aero * vx * vx + 0.012 * G) * m * sgn + (surf < 1 ? (1 - surf) * (3 + 0.012 * vx * vx) * m * sgn : 0);
  const Fgx = -m * G * slope * Math.cos(P.psi), Fgy = -m * G * slope * Math.sin(P.psi);
  const cd = Math.cos(dl), sd = Math.sin(dl);
  const FX = Fxf * cd - Fyf * sd + Fxr - drag + Fgx, FY = Fxf * sd + Fyf * cd + Fyr + Fgy;
  // Stabilitätskontrolle: bremst Übersteuern ab (Giermoment), nimmt Leistung weg
  let Mz = C.a * (Fxf * sd + Fyf * cd) - C.b * Fyr;
  if (AID.asm && vx > 4) {
    const rt = vx * dl / (WB + 0.0025 * vx * vx), rmax = mu * G / vx * 0.95, rT = Math.max(-rmax, Math.min(rmax, rt));
    const over = Math.abs(r) > Math.abs(rT) + 0.04 && Math.sign(r) === Math.sign(r - rT);
    const beta = Math.atan2(vy, vx);
    if (over || Math.abs(beta) > 0.12) Mz -= AID.asm * C.Iz * ((r - rT) + beta * 0.8 * Math.sign(r - rT || 1) * (Math.abs(beta) > 0.12 ? 1 : 0)) * 0.5;
  }
  let ax = FX / m + vy * r, ay = FY / m - vx * r;
  P.vx += ax * dt; P.vy += ay * dt; P.r += Mz / C.Iz * dt;
  if (spd < 2) { const rk = P.vx * Math.tan(dl) / WB; P.r += (rk - P.r) * Math.min(1, dt * 12); P.vy *= Math.max(0, 1 - dt * 10); }
  if (Math.abs(P.vx) < 0.05 && !thr && !brk) P.vx = 0;
  P.axf += ((FX / m) - P.axf) * Math.min(1, dt * 8); P.ayf += (FY / m - P.ayf) * Math.min(1, dt * 8);
  // Bewegung im Streckenkoordinatensystem (psi: rechts positiv)
  const cp = Math.cos(P.psi), spsi = Math.sin(P.psi);
  const along = P.vx * cp + P.vy * spsi, right = P.vx * spsi - P.vy * cp;
  const sDot = along / Math.max(0.3, 1 - f.k * P.d);
  P.psi += (-P.r - f.k * sDot) * dt;
  if (P.psi > Math.PI) P.psi -= 2 * Math.PI; if (P.psi < -Math.PI) P.psi += 2 * Math.PI;
  P.d += right * dt; P.s += sDot * dt;
  P.v = Math.hypot(P.vx, P.vy);
  // Akku: Leistung raus, Rekuperation rein
  const pw = Math.max(0, (Fxf + Fxr) * P.vx) / (m * car.acc * Math.max(car.vmax, 1) * 0.5);
  if (P.bat > 0) P.bat -= (E ? 0.7 : 1) * car.use * dt * 0.56 * (0.25 + thr * (0.8 + 2.2 * sp) * Math.min(1.2, pw + 0.4) + Math.max(0, slope) * thr * 7);
  if (!E && (brk || regen) && P.vx > 3) P.bat = Math.min(100, P.bat + dt * (brk ? 1.3 : 0.45) * sp);
  // Karosserie: Wanken/Nicken aus den echten Beschleunigungen
  // Federung als gedämpftes Feder-Masse-System (Wanken ~1,4 Hz, Nicken ~1,7 Hz), Fahrbahnunebenheiten und Schotter rütteln
  { const w = C.rollW, rT = Math.max(-0.09, Math.min(0.09, (FY / m) * 0.0105 * (car.look.low ? 0.6 : 1) * (9 / w) ** 0.8)), pT = Math.max(-0.05, Math.min(0.05, -(FX / m) * 0.0042 * (9 / w)));
    P.rollV = (P.rollV || 0) + ((rT - P.roll) * w * w - 2 * 0.55 * w * P.rollV) * dt; P.roll += P.rollV * dt;
    const wp = w * 1.2; P.pitchV = (P.pitchV || 0) + ((pT - P.pitch) * wp * wp - 2 * 0.6 * wp * P.pitchV) * dt; P.pitch += P.pitchV * dt;
    const rough = (surf < 1 ? 0.035 : 0.006) * Math.min(1, spd / 15), hz = 8 + spd * 0.25; const bump = (Math.sin(P.s * 1.7) * Math.sin(P.s * 0.53 + 1) + Math.sin(P.s * 3.1 + P.d)) * rough;
    P.heaveV = (P.heaveV || 0) + ((bump - (P.heave || 0)) * hz * hz - 2 * 0.5 * hz * P.heaveV) * dt; P.heave = (P.heave || 0) + P.heaveV * dt; }
  const slipA = Math.max(Math.abs(af), Math.abs(ar));
  P.slip = Math.min(1.5, Math.max(0, slipA - 0.07) * 6 * Math.min(1, spd / 12) + spinR * 0.8 + spinF * 0.8 + (lockF || lockR ? 0.5 : 0) + (AID.tcs && thr && (Fdrive * (1 - C.fd) > limR * 0.9 || Fdrive * C.fd > limF * 0.9) ? 0.15 : 0));
  P.beta = Math.atan2(P.vy, Math.max(1, Math.abs(P.vx)));
  P.load = thr ? Math.min(1, Fdrive / (m * car.acc) + 0.1) : regen || Fbrk ? -0.6 : 0;
  // Leitplanke
  if (Math.abs(P.d) > RAIL - 1.0) {
    const sg = Math.sign(P.d), vin = right * sg;
    P.d = sg * (RAIL - 1.0);
    if (vin > 0) {
      const wk = inR(P.s, GAL, 0) > 0.5 || isWall(P.s, sg); P.scrK = wk ? "wall" : "rail";
      const imp = vin, ang = Math.atan2(vin, Math.abs(along) + 0.1); // 0 = streifen, ~1.5 = frontal
      // Leitplanke: Stahl gibt nach und führt das Auto weiter (federt zurück); Mauer: starr, bremst hart, wirft zurück und dreht an
      const loss = wk ? Math.min(0.85, imp * 0.045 + ang * 0.55) : Math.min(0.55, imp * 0.022 + ang * 0.22);
      let al = along * (1 - loss), rt = -sg * vin * (wk ? 0.38 : 0.22);
      P.vx = al * cp + rt * spsi; P.vy = al * spsi - rt * cp; P.r = P.r * (wk ? 0.25 : 0.45) + (wk && imp > 2.5 ? -sg * Math.min(1.2, imp * 0.07) * Math.sign(along || 1) : 0); P.psi *= wk ? 0.5 : 0.65;
      if (imp > 2.5) { shake = Math.min(1, imp / (wk ? 9 : 13)); P.hit = Math.min(1, imp / (wk ? 7 : 10)); P.hitK = P.scrK; P.hitSide = sg; say(wk ? "Mauer!" : "Leitplanke!"); evHit(wk ? "Mauer berührt" : "Leitplanke berührt"); } else P.scrape = Math.min(1, Math.abs(along) / 25);
    }
    if (P.vx > 3) P.vx *= 1 - (P.scrK === "wall" ? 0.9 : 0.2) * dt; // Reibung beim Entlangschrammen
  }
  for (const c of AI) {
    if (c.ht > 0) c.ht -= dt;
    const ds = c.s - P.s, dd = c.d - P.d;
    if (Math.abs(ds) < 4.3 && Math.abs(dd) < 1.9) {
      const off = Math.abs(dd) > 1.15; // nur versetzt getroffen (Ecke/Seite)
      if (c.dir < 0) {
        const cl = Math.max(0, P.vx) + c.v; // Schliessgeschwindigkeit
        if (off) { P.vx *= Math.max(0.3, 0.75 - cl * 0.008); P.r += -Math.sign(dd || 1) * Math.min(2.2, cl * 0.04); P.d -= Math.sign(dd || 1) * 0.5; P.hit = Math.min(1, cl / 45); say("Seitlich touchiert!"); }
        else { P.vx = P.vx * Math.max(0, 0.32 - cl * 0.006) - Math.min(3, cl * 0.05); P.vy *= 0.3; P.r += (Math.random() - 0.5) * Math.min(2.5, cl * 0.05); P.hit = 1; say("Frontalkollision!"); }
        shake = Math.min(1, cl / 30); P.hitK = "car"; P.hitSide = off ? Math.sign(dd || 1) * 0.6 : 0; evHit("Kollision mit dem Gegenverkehr"); c.s -= 14; c.v *= 0.3;
      }
      else if (ds > 0 && !(c.ht > 0) && (off || P.vx - c.v > 1.5)) {
        const rel = Math.max(0, P.vx - c.v); c.ht = 0.5;
        if (off) { P.vx -= rel * 0.35; P.r += -Math.sign(dd || 1) * Math.min(1.2, rel * 0.06); P.d -= Math.sign(dd || 1) * 0.45; c.d += Math.sign(dd || 1) * 0.3; P.hit = Math.min(0.8, 0.2 + rel / 25); say("Rempler!"); }
        else if (rel < 5) { P.vx = c.v + rel * 0.15; P.hit = 0.12 + rel * 0.04; say("Angetippt"); }
        else { P.vx = c.v * Math.max(0.6, 0.95 - rel * 0.015); P.r += (Math.random() - 0.5) * Math.min(1.2, rel * 0.05); c.v = Math.min(c.cruise + 6, c.v + rel * 0.4); P.hit = Math.min(1, 0.35 + rel / 25); say("Auffahrunfall!"); }
        shake = Math.max(shake, Math.min(0.8, 0.15 + rel / 25)); P.hitK = "bump"; P.hitSide = Math.sign(dd || 1) * 0.5; evHit("Auffahrunfall"); P.d -= Math.sign(dd || 1) * 0.2;
      }
      else if (ds > 0) P.vx = Math.min(P.vx, c.v);
      else { c.v = Math.min(c.v, P.vx * 0.8); P.d -= Math.sign(dd || 1) * 0.2; }
    }
  }
  // Dreher: nach kurzem Stillstand quer zur Fahrbahn zurück auf die Strasse setzen
  if (Math.abs(P.psi) > 1.6 && P.v < 2.5) { P.stuck = (P.stuck || 0) + dt; if (P.stuck > 1.4) { P.psi = 0; P.vx = P.vy = P.r = 0; P.d = Math.max(-HW + 1, Math.min(HW - 1, P.d)); P.stuck = 0; say("Zurück auf die Strasse"); } } else P.stuck = 0;
  for (const b of bolts) if (!b.got && Math.abs(b.s - P.s) < 2.6 && Math.abs(b.d - P.d) < 1.7) { b.got = true; b.g.visible = false; bolted++; P.bat = Math.min(100, P.bat + 12); say(car.eng ? "+12 % Tank ⛽" : "+12 % Schnellladung ⚡"); }
  if (P.bat <= 0 && P.v < 0.3) return finish(false);
  if (EV && EV.lim && t > EV.lim) return finish(false);
  if (P.s >= sB) return finish(true);
}
function aiStep(dt) {
  for (const c of AI) {
    let kmax = 0; for (let k = 0; k < 60; k += 6) kmax = Math.max(kmax, Math.abs(frame(c.s + c.dir * k).k));
    const tgt = Math.min(c.cruise, Math.sqrt(0.7 * G / Math.max(kmax, 1e-4)));
    c.v += Math.max(-6 * dt, Math.min(3 * dt, tgt - c.v)); c.s += c.dir * c.v * dt;
    if (c.dir > 0 && c.s > S_END + 30 && c.s < S_END + 100) { const ns = P.s + 320 + rnd() * 300; c.s = ns < S_END - 20 ? ns : S_END + 400; }
    if (c.dir < 0 && (c.s < 10 || c.s < P.s - 80)) { const ns = P.s + 450 + rnd() * 400; c.s = ns < S_END ? ns : S_END + 400; c.v = c.cruise; }
    placeCar(c.obj, c.s, c.d, c.dir > 0 ? 0 : Math.PI, 0, 0);
    c.obj.userData.wheels.forEach((w) => { w.rotation.x += c.v * dt / c.obj.userData.r; });
  }
}

/* ---------- Ablauf ---------- */
const panel = $("panel");
function showPanel(title, text, again) { panel.hidden = false; panel.querySelector("h2").textContent = title; panel.querySelector("p").textContent = text; $("start").textContent = again ? "Nochmals fahren" : "Los geht's"; }
function resetRace() {
  Object.assign(P, { gear: 1, rpm: 0, shT: 0, s: sA, d: LANE, psi: 0, v: 0, delta: 0, bat: EV && EV.bat0 ? EV.bat0 : 100, roll: 0, pitch: 0, slip: 0, vx: 0, vy: 0, r: 0, dl: 0, axf: 0, ayf: 0, ch: null, surf: 1, load: 0, beta: 0, hit: 0, scrape: 0, af: 0, ar: 0, rollV: 0, pitchV: 0, heave: 0, heaveV: 0 });
  t = 0; bolted = 0; shake = 0; clearSkids(); bolts.forEach((b) => { b.got = false; b.g.visible = true; }); spawnAI(); seedCam = true;
}
function start() {
  if (state === "show") closeShow();
  { const w = panel.querySelector(".evb"); if (w) w.hidden = true; } if (EV) { if (EV.e.ty === "gp" && GPR && GPR.done) { GPR = { g: GPR.g, leg: 0, pts: [0, 0, 0, 0], tt: [0, 0, 0, 0], last: null, done: false }; EV.e = gpLeg(GPR); setStage(STG[EV.e.st]); } EV = evPrep(EV.e); evHits = 0; rivals.forEach((r, i) => { r.k = 0; if (EV.rvs && EV.rvs[i]) r.T = EV.rvs[i].T; }); }
  initSound(); if (AC && AC.state === "suspended") AC.resume();
  rebuildPlayer(); resetRace(); try { renderer.compile(scene, camera); } catch (e) {} panel.hidden = true; state = "count"; count = 3;
  stage.scrollIntoView({ block: "center", behavior: "smooth" }); cv.focus();
}
function finish(ok) {
  if (state === "end") return;
  state = "end"; let nb = false, earned;
  if (EV) return evFinish(ok);
  if (ok) {
    earned = Math.round(250 + Math.max(0, 150 - t) * 8 + P.bat * 3 + bolted * 20);
    if (!best[car.id] || t < best[car.id]) { best[car.id] = t; nb = true; earned += 150; try { localStorage.setItem("evc24-rallye3d", JSON.stringify(best)); } catch (e) {} }
  } else earned = Math.round((P.s - S_START) / (S_END - S_START) * 120);
  const rkUp = grantXp(ok ? 80 : 20); prof.credits += earned; saveProf(); garage(); career();
  showPanel(ok ? (nb ? "Neue Bestzeit!" : "Ziel erreicht!") : car.eng ? "Tank leer" : "Batterie leer",
    (ok ? "Zeit " + fmt(t) + " mit " + Math.round(P.bat) + (car.eng ? " % im Tank. " : " % Restakku. ") : car.eng ? "Tipp: Gleichmässig fahren spart Benzin, Blitze füllen den Tank. " : "Tipp: Gas weg vor Kurven lädt per Rekuperation nach, Blitze bringen Schnellladung. ") + "", true);
}
$("start").addEventListener("click", start);

/* ---------- Kamera ---------- */
let seedCam = true, camYaw = 0, camFov = 60; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3();
const CAMN = ["Verfolger-Kamera", "Stossstangen-Kamera", "Weite Kamera", "Cockpit-Kamera"];
function updateCamera(dt) {
  const o = playerObj, ud = o.userData, sp = P.v / car.vmax, ck = ud.cockpit, inCock = camMode === 3 && ck && (state === "run" || state === "count");
  if (ck) { ck.g.visible = inCock; ud.uppers.forEach((m) => { m.visible = !inCock; }); if (ud.cockOnly) ud.cockOnly.forEach((m) => { m.visible = inCock; }); }
  // weiche Gier-Nachführung: Kamera folgt dem Auto mit leichter Verzögerung, im Drift sieht man den Winkel
  let dy = o.rotation.y - camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); camYaw += seedCam ? dy : dy * (1 - Math.exp(-dt * 4.5));
  const fw = new THREE.Vector3(Math.sin(camYaw), 0, Math.cos(camYaw));
  let want, look, snap = false;
  if (state === "menu" || state === "end") {
    orbit += dt * 0.22; want = o.position.clone().add(new THREE.Vector3(Math.sin(orbit) * 7.2, 1.8, Math.cos(orbit) * 7.2)); look = o.position.clone().add(new THREE.Vector3(0, 0.05, 0));
    camFov += (45 - camFov) * Math.min(1, dt * 3);
    showLight.intensity = 26; showLight.position.copy(want).add(new THREE.Vector3(0, 1.2, 0));
  } else if ((showLight.intensity = 0) || inCock) {
    const b = o.children[0]; b.updateMatrixWorld(true);
    // Kopf: leichte Fliehkraft- und Brems-Bewegung, Blick in die Kurve, Horizont weitgehend ruhig
    const hdT = new THREE.Vector3(Math.max(-0.045, Math.min(0.045, P.ayf * 0.0045)), Math.max(-0.02, Math.min(0.02, -(P.heave || 0) * 0.5)), Math.max(-0.05, Math.min(0.04, -P.axf * 0.0045)));
    hdT.multiplyScalar(0.5); ck.head = (ck.head || hdT.clone()).lerp(hdT, Math.min(1, dt * 4));
    want = b.localToWorld(ck.eye.clone().add(ck.head)); const ahead = b.localToWorld(ck.eye.clone().add(new THREE.Vector3(0, -0.22, 10))); // leicht nach unten: mehr Strasse, weniger Dach
    const lk = ahead; // wie bei Gran Turismo: Blick fest mit dem Auto verbunden, kein eigenes Schwenken in die Kurve – das Cockpit steht ruhig im Bild
    ck.look = lk; look = lk.clone(); snap = true;
    { const tf = 60 + 4 * sp; if (!ck.fovSet) { ck.fovSet = 1; camFov = tf; } camFov += (tf - camFov) * Math.min(1, dt * 3); }
    ck.wheel.rotation.z = P.delta * 13;
    if (performance.now() - ck.lastDraw > 100) { ck.lastDraw = performance.now(); drawDash(ck); }
  } else if (camMode === 1) {
    const f2 = new THREE.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
    want = o.position.clone().addScaledVector(f2, ud.S.L / 2 + 0.25).add(new THREE.Vector3(0, 0.62, 0)); look = o.position.clone().addScaledVector(f2, 30).add(new THREE.Vector3(0, 0.7, 0)); snap = true;
    camFov += (70 + 12 * sp - camFov) * Math.min(1, dt * 3);
  } else {
    const tall = camera.aspect < 1.2, back = (camMode === 2 ? 10.5 : 5.4 + sp * 0.6) + (tall ? 1.4 : 0), up = (camMode === 2 ? 3.8 : 1.6) + (tall ? 0.9 : 0);
    want = o.position.clone().addScaledVector(fw, -back).add(new THREE.Vector3(0, up, 0)); look = o.position.clone().addScaledVector(fw, 3.2).add(new THREE.Vector3(0, 0.85, 0));
    camFov += (56 + 12 * sp - camFov) * Math.min(1, dt * 3);
  }
  const k = seedCam || snap ? 1 : 1 - Math.exp(-dt * 9);
  camPos.lerp(want, k); camLook.lerp(look, seedCam || snap ? 1 : 1 - Math.exp(-dt * 12)); seedCam = false;
  const gy = meshH(camPos.x, camPos.z) + 0.6; if (!snap && camPos.y < gy) camPos.y = gy;
  camera.position.copy(camPos);
  if (shake > 0) camera.position.add(tmp.set((Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.25, 0));
  // Fahrbahn-Vibration bei Tempo (stärker auf Kies)
  if (state === "run" && P.v > 3) camera.position.y += (Math.random() - 0.5) * 0.006 * Math.min(1, sp * 2) * (P.surf < 1 ? 5 : 1);
  camera.lookAt(camLook);
  if (snap) camera.rotateZ(-P.roll * (inCock ? 0.85 : 0.6)); // im Cockpit rollt die Sicht mit dem Auto: der Innenraum bleibt still, nur der Horizont neigt sich
  if (snap && state === "run") { const E = car.eng, rx = E ? (P.rpm || 0) / E.red : 0, j = (rx > 0.85 ? (rx - 0.85) * 0.012 : 0) + (P.surf < 1 ? 0.0025 : 0) * Math.min(1, P.v / 20); if (j) camera.rotateX((Math.random() - 0.5) * j * (inCock ? 0.5 : 0.6)); } // Vibration im Drehzahlbegrenzer und auf Schotter
  const asp = camera.aspect; camera.fov = asp < 1.2 ? Math.min(inCock ? 82 : 100, camFov * (1 + (1.2 - asp) * 0.75)) : camFov; // hochkant im Cockpit nicht zu weitwinklig, sonst verzerrt das Bild
  camera.updateProjectionMatrix();
  sun.position.copy(o.position).addScaledVector(sunDir, 120); sun.target.position.copy(o.position);
}

/* ---------- Grösse, Vollbild (auch iPhone: Pseudo-Vollbild im Rennen, quer und hochkant), Leistung ---------- */
const touchDev = window.matchMedia && matchMedia("(pointer:coarse)").matches;
/* iPhone: Seiten-Zoom sperren (Doppeltippen, Zwei-Finger-Zoom, Auto-Zoom beim Drehen) und einen trotzdem entstandenen Zoom von selbst zurücksetzen */
(function zoomLock() {
  if (!touchDev) return;
  const VP = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
  let mv = document.querySelector('meta[name="viewport"]'); if (!mv) { mv = document.createElement("meta"); mv.name = "viewport"; document.head.appendChild(mv); } mv.setAttribute("content", VP);
  const st = document.createElement("style"); st.textContent = "html,body{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}input,select,textarea{font-size:16px}"; document.head.appendChild(st);
  const stop = (e) => { e.preventDefault(); };
  ["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.addEventListener(t, stop, { passive: false }));
  document.addEventListener("touchmove", (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let lastT = 0; document.addEventListener("touchend", (e) => { const n = Date.now(); if (n - lastT < 320 && !(e.target.closest && e.target.closest("a,button,input,select,textarea,[data-t]"))) e.preventDefault(); lastT = n; }, { passive: false }); // Doppeltippen zoomt nicht
  let busy = false; const fix = () => { const v = window.visualViewport; if (busy || !v || v.scale <= 1.01) return; busy = true;
    mv.setAttribute("content", VP.replace("initial-scale=1", "initial-scale=0.99")); setTimeout(() => { mv.setAttribute("content", VP); busy = false; try { window.scrollTo(window.scrollX, window.scrollY); } catch (e) {} }, 60); };
  const fit = () => { const v = window.visualViewport; if (!v) return; const z = v.scale > 1.01 && stage.classList.contains("kfull") && stage.classList.contains("racing"); // Notlösung im Rennen: Spielbild passt sich dem gezoomten Ausschnitt an
    stage.style.transformOrigin = z ? "0 0" : ""; stage.style.transform = z ? "translate(" + v.offsetLeft + "px," + v.offsetTop + "px) scale(" + (1 / v.scale) + ")" : ""; };
  if (window.visualViewport) { visualViewport.addEventListener("resize", () => { fit(); setTimeout(fix, 150); }); visualViewport.addEventListener("scroll", fit); }
  addEventListener("orientationchange", () => { setTimeout(fix, 400); setTimeout(fix, 1200); }); document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(fix, 300); });
  setInterval(fix, 2000);
})();
(function fsCss() {
  const st = document.createElement("style");
  st.textContent = "@media (pointer:coarse){#fs{display:inline-flex!important;align-items:center;justify-content:center}}" +
    ".stage.kfull.racing{position:fixed;inset:0;z-index:2147483000;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center;margin:0}" +
    "html.kfull.krun,html.kfull.krun body{overscroll-behavior:none}html.kfull.krun body{min-height:calc(100vh + 80px)}" +
    ".stage.kfull.racing .hud,.stage:fullscreen .hud{top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left)}" +
    ".stage.kfull.racing .tools{position:absolute;top:calc(env(safe-area-inset-top) + 22%);right:max(8px,env(safe-area-inset-right));bottom:auto;flex-direction:column;background:none;padding:0}.stage.kfull.racing .tools button{width:36px;height:36px;font-size:16px}" +
    ".fshelp{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483600;max-height:92vh;overflow:auto;width:min(92%,440px);background:#fff;color:#1c2733;border-radius:18px;padding:16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.45);font-size:15px;line-height:1.4;text-align:left}" +
    ".fshelp b{font-size:17px}.fshelp ol{margin:8px 0 12px 18px;padding:0}.fshelp li{margin:4px 0}.fshelp button{display:block;margin:0 auto;padding:8px 26px;border:0;border-radius:12px;background:#007C91;color:#fff;font-weight:800;font-size:15px}" +
    ".padin .pad{display:flex;position:absolute;left:0;right:0;bottom:0;margin:0;padding:0 max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));z-index:3;pointer-events:none;align-items:flex-end}" +
    ".padin .pad button{pointer-events:auto;opacity:.78;width:70px;height:64px;border-radius:18px;background:rgba(15,23,32,.55);color:#fff;border-color:rgba(255,255,255,.35)}.padin .pad .gas{background:rgba(43,179,192,.85);color:#06212a;height:84px}" +
    "html:not(.krun) .pad{display:none!important}.padin:not(.racing) .pad{display:none}.padin.racing .h-speed{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 92px)}" +
    "@media (orientation:portrait){.padin.racing #h-map{width:6.5em;height:6.5em}.padin .pad button{width:64px;height:62px}}";
  document.head.appendChild(st);
})();
const padEl = document.querySelector(".pad"), padHome = padEl && padEl.parentNode, padNext = padEl && padEl.nextSibling;
const isFull = () => document.fullscreenElement === stage || document.webkitFullscreenElement === stage || (stage.classList.contains("kfull") && stage.classList.contains("racing")) || stage.classList.contains("shfull");
function padPlace() { // Handy quer oder Vollbild: Tasten liegen direkt auf dem Spielbild
  if (!padEl || !touchDev) return; const inside = innerWidth > innerHeight || isFull();
  if (inside && padEl.parentNode !== stage) { stage.appendChild(padEl); stage.classList.add("padin"); }
  else if (!inside && padEl.parentNode === stage) { padHome.insertBefore(padEl, padNext); stage.classList.remove("padin"); }
}
function resize() {
  padPlace();
  const w = stage.clientWidth || 960, h = Math.round(w * 9 / 16), fs = isFull(), land = touchDev && innerWidth > innerHeight;
  // Handy hochkant im Showroom: höheres Bild, damit das Auto gross und mittig steht statt klein unten
  const tall = !fs && touchDev && innerHeight > innerWidth && stage.classList.contains("showing");
  let W2 = fs ? innerWidth : land ? Math.min(w, Math.round((innerHeight - 14) * 16 / 9)) : w, H2 = fs ? innerHeight : land ? Math.round(W2 * 9 / 16) : tall ? Math.round(Math.min(w * 1.05, innerHeight * 0.72)) : h;
  if (fs && W2 / H2 > 2.4) W2 = Math.round(H2 * 2.4);
  cv.style.margin = land && !fs ? "0 auto" : "";
  renderer.setSize(W2, H2, false); cv.style.width = W2 + "px"; cv.style.height = H2 + "px"; cv.style.aspectRatio = fs ? "auto" : ""; camera.aspect = fs || tall ? W2 / H2 : 16 / 9; camera.updateProjectionMatrix(); fxSize();
}
cv.style.touchAction = "pan-y";
function racingClass() {
  const rc = state === "run" || state === "count";
  if (rc !== stage.classList.contains("racing")) {
    stage.classList.toggle("racing", rc); document.documentElement.classList.toggle("krun", rc);
    cv.style.touchAction = rc ? "none" : "pan-y"; // im Menü lässt sich die Seite auch über dem Ausstellungsraum hoch und runter schieben (quer füllt er fast den ganzen Bildschirm)
    if (stage.classList.contains("kfull")) { if (rc) setTimeout(() => scrollTo(0, 60), 50); }
    resize();
    if (rc && touchDev && innerHeight > innerWidth && !stage.classList.contains("kfull")) setTimeout(() => { try { stage.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) {} }, 60);
  }
}
function setKFull(on) { stage.classList.toggle("kfull", on); document.documentElement.classList.toggle("kfull", on); resize(); setTimeout(resize, 350); }
let kfPref = null; try { kfPref = localStorage.getItem("evc24-kfull-r"); } catch (e) {}
const standalone = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
if (standalone || (touchDev && kfPref !== "0")) setKFull(true);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); addEventListener("resize", resize); addEventListener("orientationchange", () => setTimeout(() => { resize(); recenter(); }, 350));
// Nach dem Drehen des Handys: Spielfeld wieder ganz und mittig ins Bild holen, wenn man gerade dort war (nicht beim Lesen weiter unten)
function recenter() { if (!touchDev || (stage.classList.contains("kfull") && stage.classList.contains("racing")) || stage.classList.contains("shfull")) return; const r = stage.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && (r.top < 0 || r.bottom > innerHeight)) { const y = scrollY + r.top - Math.max(0, (innerHeight - r.height) / 2); try { scrollTo({ top: y, behavior: "instant" }); } catch (e) { scrollTo(0, y); } } } resize();
const fsb = $("fs");
if (fsb) {
  const iPhone = /iPhone|iPod/.test(navigator.userAgent), native = !!(stage.requestFullscreen || stage.webkitRequestFullscreen) && !iPhone;
  fsb.hidden = false;
  const fsHelp = () => {
    let h = document.querySelector(".fshelp"); if (h) { h.remove(); return; }
    h = document.createElement("div"); h.className = "fshelp";
    h.innerHTML = "<b>Vollbild auf dem iPhone</b><ol><li><b>Im Rennen</b> füllt die Alpen-Rallye automatisch den ganzen Bildschirm – hochkant oder quer.</li><li><b>Ganz ohne Leisten:</b> In Safari unten auf <b>Teilen</b> (Viereck mit Pfeil nach oben) tippen, dann <b>„Zum Home-Bildschirm“</b> und <b>Hinzufügen</b>.</li><li>Die Rallye dann über das neue Symbol auf dem Home-Bildschirm starten – wie eine App.</li></ol><button type=\"button\">Alles klar</button>";
    h.querySelector("button").addEventListener("click", () => h.remove()); document.body.appendChild(h);
  };
  fsb.addEventListener("click", () => {
    if (iPhone && !standalone) { setKFull(true); try { localStorage.setItem("evc24-kfull-r", "1"); } catch (e) {} fsHelp(); return; }
    if (stage.classList.contains("kfull")) { setKFull(false); try { localStorage.setItem("evc24-kfull-r", "0"); } catch (e) {} }
    else if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (native) { try { const p = (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage); if (p && p.catch) p.catch(() => setKFull(true)); } catch (e) { setKFull(true); } }
    else { setKFull(true); try { localStorage.setItem("evc24-kfull-r", "1"); } catch (e) {} }
    cv.focus();
  });
  document.addEventListener("fullscreenchange", resize); document.addEventListener("webkitfullscreenchange", resize);
}
let perfT = 0, perfN = 0, perfSum = 0, lowered = false;
function perf(dt) {
  perfSum += dt; perfN++; perfT += dt;
  if (perfT > 3) { if (perfSum / perfN > 1 / 27 && Q > 0 && !document.hidden) { // stufenweise sparen: erst Spiegelung, dann Nachbearbeitung, dann Auflösung
    Q = Q === 3 ? 2 : Q - 1; try { sessionStorage.setItem("evc24-rq", Q); } catch (e) {}
    if (Q < 2 && pixelCap > 1.25) { pixelCap = 1.25; renderer.setPixelRatio(pixelCap); }
    if (Q === 0) { lowered = true; pixelCap = 1; renderer.setPixelRatio(1); sun.shadow.mapSize.set(1024, 1024); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; scene.fog.far = Math.min(scene.fog.far, 1600); }
    resize(); fxSize(); } perfT = 0; perfN = 0; perfSum = 0; }
}

/* ---------- Garage ---------- */
const gEl = $("garage");
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const bar = (l, v) => { v = Math.max(0.05, Math.min(1, v)); return '<div class="gb"><span>' + l + '</span><i><em style="width:' + Math.round(v * 100) + '%"></em></i></div>'; };
const carCat = (c) => c.hide ? "hidden" : c.grp ? "icon" : c.fut || c.own ? "fut" : "volta";
const GRPN = { ikone: "Rallye-Ikonen", super: "Supersportwagen", hyper: "Hypercars" };
let gTab = (CARS.find((c) => c.id === prof.sel) || {}).grp ? "icon" : prof.sel && prof.sel.startsWith("r:") ? "real" : prof.sel && prof.sel.startsWith("l:") ? "legend" : ((CARS.find((c) => c.id === prof.sel) || {}).fut || (CARS.find((c) => c.id === prof.sel) || {}).own) ? "fut" : "volta", gBrand = null;
function legendCard(l) {
  return '<div class="rcard"><b>' + esc(l.name) + '</b><div class="rspecs"><span>' + nf(l.vmax) + ' km/h Rekord</span><span>' + l.kw + ' kW</span><span>' + l.mass + ' kg</span><span>' + l.len + ' × ' + l.wid + ' × ' + l.hei + ' m</span></div>' +
    '<ul class="lfacts">' + l.facts.map((f) => '<li>' + esc(f) + '</li>').join("") + '</ul>' +
    '<small>Historisches Fahrzeug, der Hersteller existiert seit über 100 Jahren nicht mehr. 3D-Modell nach historischen Fotos nachgebaut. Beschleunigung und Reichweite sind nicht überliefert – im Spiel vereinfacht. Ohne Tuning: Original bleibt Original. Quelle: <a href="' + l.src + '" target="_blank" rel="noopener">Wikipedia</a></small></div>';
}
const nf = (x) => String(x).replace(".", ",");
function realCard(r) {
  return '<div class="rcard"><b>' + esc(realName(r)) + '</b><div class="rspecs">' + (r.kw ? '<span>' + nf(r.kw) + ' kW</span>' : '') + '<span>0–100 km/h in ' + nf(r.t) + ' s</span><span>' + nf(r.vmax) + ' km/h Spitze</span>' + (r.bat ? '<span>' + nf(r.bat) + ' kWh ' + r.batT + '</span>' : '<span>Batterie: in unserer Datenbank noch offen</span>') + '<span>' + nf(r.rng) + ' km ' + esc(r.cyc) + '</span>' + (r.drv ? '<span>' + esc(r.drv) + '</span>' : '') + '</div>' +
    '<small>Leistung, Beschleunigung, Spitze, Akku und Reichweite entsprechen einem echten Elektroauto (Stand ' + r.ver + '). Name und Karosserie sind eigene Entwürfe, nur Grösse und Proportionen folgen dem Vorbild. Die Fahrphysik ist vereinfacht, der Akku leert sich im Spiel stark beschleunigt.</small></div>';
}
// Nach dem Antippen eines Autos in der Liste: Spielfeld mit dem Auto sichtbar machen, falls es oben aus dem Bild ist
function showInView() { const r = stage.getBoundingClientRect(); if (r.top < -r.height * 0.3 || r.top > innerHeight * 0.6) { try { stage.scrollIntoView({ block: innerHeight > innerWidth ? "start" : "center", behavior: "smooth" }); } catch (e) {} } }
const gCar = () => (state === "show" && SH.id && baseById(SH.id)) || selCar();
let gShown = null;
function garage() {
  if (!gEl) return;
  if (UNL) prof.credits = 999999;
  const base = gCar(), u = tune(base.id), st = stats(base); gShown = base.id;
  const brands = [...new Set(REAL.map((r) => r.b))].sort((a, b) => a.localeCompare(b, "de"));
  if (!gBrand) gBrand = base.real ? base.real.b : brands[0];
  const carBtn = (c) => { const own = !!prof.cars[c.id]; return '<button type="button" class="gcar' + (c.id === base.id ? ' on' : '') + '" data-pick="' + c.id + '"><b>' + esc(c.name) + '</b><small>' + esc(c.note) + '</small><span>' + (own ? (c.id === prof.sel ? 'Ausgewählt' : c.id === base.id ? 'Wird gezeigt' : 'In der Garage') : c.price + ' Credits') + '</span></button>'; };
  const pick = gTab === "legend"
    ? '<div class="gcars">' + LEGENDS.map((l) => '<button type="button" class="gcar' + ("l:" + l.id === base.id ? ' on' : '') + '" data-legend="' + l.id + '"><b>' + esc(l.name) + '</b><small>Erstes Auto über 100 km/h – elektrisch!</small><span>' + nf(l.vmax) + ' km/h · ' + l.kw + ' kW</span></button>').join("") + '</div>'
    : gTab === "icon"
    ? '<p class="gtip" style="margin-top:12px">Eigene, seriennahe Entwürfe mit erfundenen Namen – Rallye-Ikonen im Stil von drei Jahrzehnten, Supersportwagen und Hypercars – mit Benzinmotor wie ihre Vorbilder, ein Teil elektrisch. Keine echten Marken oder Modelle.</p>' + Object.keys(GRPN).map((g) => '<h3 class="ggrp">' + GRPN[g] + '</h3><div class="gcars">' + CARS.filter((c) => c.grp === g).map(carBtn).join("") + '</div>').join("")
    : gTab === "volta" || gTab === "fut"
    ? (gTab === "fut" ? '<p class="gtip" style="margin-top:12px">Eigene Designs von EVCar24 – Zukunft, Retro und Hyper-Limousine. Reine Fantasie, keine echten Modelle.</p>' : '') + '<div class="gcars">' + CARS.filter((c) => carCat(c) === gTab).map(carBtn).join("") + '</div>'
    : '<div class="rsel"><label>Marke <select data-brand="1">' + brands.map((b) => '<option' + (b === gBrand ? ' selected' : '') + '>' + esc(b) + '</option>').join("") + '</select></label><span class="rcount">' + REAL.length + ' Varianten mit echten Fahrwerten</span></div>' +
      '<div class="gcars">' + REAL.filter((r) => r.b === gBrand).map((r) => '<button type="button" class="gcar' + ("r:" + r.id === base.id ? ' on' : '') + '" data-real="' + r.id + '"><b>' + esc(r.m) + '</b><small>' + esc(r.v || r.body) + '</small><span>' + (r.kw ? nf(r.kw) + ' kW · ' : '') + nf(r.t) + ' s · ' + nf(r.vmax) + ' km/h</span></button>').join("") + '</div>';
  gEl.innerHTML = '<div class="gh"><h2>Garage</h2><span class="cr">Alle Autos und Tuning frei</span></div>' +
    '<div class="gpickbox"><h3 class="gpick">Auto wählen</h3>' + '<div class="gtabs"><button type="button" data-tab="volta" class="' + (gTab === "volta" ? "on" : "") + '">Startautos</button><button type="button" data-tab="icon" class="' + (gTab === "icon" ? "on" : "") + '">Ikonen & Hypercars</button><button type="button" data-tab="real" class="' + (gTab === "real" ? "on" : "") + '">Serien-Elektroautos</button><button type="button" data-tab="legend" class="' + (gTab === "legend" ? "on" : "") + '">Elektro-Legende 1899</button></div>' + pick + '</div>' +
    '<div class="gmain"><div class="gprev"><p class="gtip">' + (base.id === prof.sel ? 'Dein Auto' : 'Du bearbeitest') + ': <b>' + esc(base.name) + '</b>' + (ENG[base.id] ? ' (⛽ ' + ENG[base.id].n + ')' : base.legend ? '' : ' (⚡ Elektro)') + '. Es steht oben im Spielfeld – jede Änderung siehst du dort sofort in 3D.</p>' +
    '<div class="gstat">' + bar("Spitze " + Math.round(st.vmax * 3.6) + " km/h", st.vmax * 3.6 / 420) + bar("Beschleunigung", st.acc / 30) + bar("Grip", (st.grip + st.down) / 1.6) + bar("Effizienz", 0.45 / st.use) + '</div>' +
    (base.legend ? '' : '<div class="gsw"><span>Lack</span>' + paintList(base.id).map((p, i) => '<button type="button" class="sw' + (u.paint.toLowerCase() === p.toLowerCase() ? ' on' : '') + '" data-paint="' + p + '" style="background:' + p + '" aria-label="' + (i ? 'Lack ' + p : 'Werkslack') + '"' + (i ? '' : ' title="Werkslack"') + '></button>').join("") + '</div>' +
    '<div class="gsw"><span>Felgen</span>' + RIMS.map((p) => '<button type="button" class="sw' + (u.rim === p ? ' on' : '') + '" data-rim="' + p + '" style="background:' + p + '" aria-label="Felgen ' + p + '"></button>').join("") + '</div>') + '</div>' +
    '<div class="gparts">' + (base.fut ? '<p class="gtip">Konzeptauto: Leistung, Batterie, Leichtbau und Felgen lassen sich tunen, die Karosserie ist bereits ab Werk extrem.</p>' : '') + (base.legend ? '<p class="gtip">Die Legende fährt im Originalzustand – Tuning ist für moderne Autos.</p>' : '') + (base.legend ? [] : base.fut ? PARTS.filter((p) => ["motor", "batt", "light", "rimw"].includes(p.id)) : isModelCar(base) ? PARTS.filter((p) => ["motor", "batt", "light", "split", "low", "glow"].includes(p.id)) : PARTS).map((p) => { const lvl = u[p.id] || 0, maxed = lvl >= p.max, price = maxed ? 0 : p.price[lvl]; return '<div class="gpart"><div><b>' + esc(p.id === "batt" && ENG[base.id] ? "Grösserer Tank" : p.name) + (p.max > 1 ? ' <i>Stufe ' + lvl + '/' + p.max + '</i>' : '') + '</b><small>' + esc(p.note) + '</small></div>' + '<span class="tb" style="display:flex;gap:6px;align-items:center;flex-shrink:0">' + (lvl ? '<button type="button" class="btn ghost sm" data-down="' + p.id + '">' + (p.max > 1 ? '−' : 'Ausbauen') + '</button>' : '') + (maxed ? '<span class="ok">Eingebaut</span>' : '<button type="button" class="btn sm" data-buy="' + p.id + '">' + (p.max > 1 ? (lvl ? '+ Stufe ' + (lvl + 1) : 'Einbauen') : 'Einbauen') + '</button>') + '</span>' + '</div>'; }).join("") +
    (base.legend ? '' : '<button type="button" class="btn ghost sm" data-reset="1">Tuning zurücksetzen</button>') + '</div></div>' +

    (base.real ? realCard(base.real) : '') + (base.legend ? legendCard(base.legend) : '') + CM_CREDIT;
  const on = gEl.querySelector(".gcar.on"); if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth + 4) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 8;
  gEl.querySelectorAll(".gtabs .on").forEach((t) => { const p = t.parentNode; if (p.scrollWidth > p.clientWidth + 4) p.scrollLeft = t.offsetLeft - p.offsetLeft - 8; });
}
// Handy: Autowahl als waagrechter Streifen direkt unter dem Spielfeld (wischen), Tabs ebenfalls wischbar
(function pickCss() { const st = document.createElement("style"); st.textContent = ".gpickbox{margin:6px 0 14px}.gpickbox .gpick{margin:4px 0 8px}@media (max-width:760px){.gpickbox .gtabs{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.gpickbox .gtabs button{flex:0 0 auto;white-space:nowrap}.gpickbox .gcars{display:flex;flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px;padding:2px 2px 8px;margin:8px 0;-webkit-overflow-scrolling:touch}.gpickbox .gcar{flex:0 0 44%;scroll-snap-align:start;min-width:0}.gpickbox .gcar b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gpickbox .gcar small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.gpickbox .ggrp{margin:10px 0 0;font-size:14px}.gpickbox .gtip{font-size:13px}}"; document.head.appendChild(st); })();
if (gEl) gEl.addEventListener("change", (e) => { if (e.target.dataset.brand) { gBrand = e.target.value; garage(); } });
if (gEl) gEl.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || state === "run" || state === "count") return;
  if (b.dataset.tab) { gTab = b.dataset.tab; garage(); return; }
  const id = gCar().id, u = tune(id);
  if (b.dataset.real) { openShow("r:" + b.dataset.real); showInView(); return; }
  else if (b.dataset.legend) { openShow("l:" + b.dataset.legend); showInView(); return; }
  else if (b.dataset.pick) { openShow(b.dataset.pick); showInView(); return; }
  else if (b.dataset.paint) u.paint = b.dataset.paint;
  else if (b.dataset.rim) u.rim = b.dataset.rim;
  else if (b.dataset.buy) { const p = PARTS.find((x) => x.id === b.dataset.buy), lv = u[p.id] || 0; if (lv < p.max) u[p.id] = lv + 1; }
  else if (b.dataset.down) { const p = PARTS.find((x) => x.id === b.dataset.down), lv = u[p.id] || 0; if (lv > 0) u[p.id] = lv - 1; }
  else if (b.dataset.reset) { PARTS.forEach((p) => { u[p.id] = 0; }); }
  else return;
  saveProf(); if (id === prof.sel) rebuildPlayer(); garage();
  if (state === "show" || state === "menu" || state === "end") openShow(id);
});

/* ---------- Showroom: Auto vor dem Wählen in Ruhe begutachten ---------- */
const baseById = (id) => id.startsWith("l:") ? legendBase(LEGENDS.find((x) => "l:" + x.id === id)) : id.startsWith("r:") ? realBase(REAL.find((x) => "r:" + x.id === id)) : CARS.find((c) => c.id === id);
const showScene = new THREE.Scene(), showCam = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 200);
showScene.background = new THREE.Color(0x14181d); showScene.fog = new THREE.Fog(0x14181d, 16, 34);
let showEnvMade = false;
{
  const floorTex = canvasTex(512, 512, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "#343a42"); gr.addColorStop(0.45, "#22272e"); gr.addColorStop(1, "#14181d"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 72), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6, metalness: 0.05, envMapIntensity: 0.18 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; showScene.add(floor);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.36, 0.05, 96), new THREE.MeshStandardMaterial({ color: 0x23282f, roughness: 0.55, metalness: 0.35, envMapIntensity: 0.45 })); disc.position.y = 0.025; disc.receiveShadow = true; showScene.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.33, 0.012, 6, 128), new THREE.MeshBasicMaterial({ color: 0x2bb3c0 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.052; showScene.add(ring);
  showScene.add(new THREE.HemisphereLight(0xe4ecff, 0x1a1d22, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 3.3); key.position.set(4, 8, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; showScene.add(key);
  const rim = new THREE.DirectionalLight(0xe8f0ff, 2.6); rim.position.set(-6, 3, -5); showScene.add(rim);
}
const hudEl = $("hud");
const SH = { obj: null, id: null, yaw: 0.7, pitch: 0.2, zoom: 1, dist: 7, idle: 0, prev: "menu", panelHidden: true, ptr: new Map(), pinch: 0, ui: null };
function showCss() {
  if ($("show-css")) return; const st = document.createElement("style"); st.id = "show-css";
  st.textContent = ".showui{position:absolute;inset:0;z-index:30;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:14px;font:500 14px/1.35 system-ui,-apple-system,sans-serif;color:#eef3f8}" +
    ".showui>*{pointer-events:auto}.sh-card{max-width:min(380px,62%);background:rgba(12,16,21,.72);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px 14px}" +
    ".sh-card h3{margin:0 0 2px;font-size:20px;letter-spacing:.01em;color:#fff}.stage.showing .tools,.stage.showing .pad{display:none!important}.stage.shfull{position:fixed;inset:0;z-index:2147483000;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center;margin:0}.stage.shfull .showui{padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}@media (max-height:500px){.sh-card p,.sh-card .gb{display:none!important}.sh-card{max-width:46%}}.sh-card p{margin:0 0 8px;opacity:.8;font-size:13px}.sh-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.sh-chips span{background:rgba(255,255,255,.09);border-radius:8px;padding:3px 8px;font-size:12px}" +
    ".sh-card .gb{display:flex;align-items:center;gap:8px;margin:3px 0;font-size:12px}.sh-card .gb span{width:130px}.sh-card .gb i{flex:1;height:6px;background:rgba(255,255,255,.12);border-radius:4px;overflow:hidden}.sh-card .gb em{display:block;height:100%;background:#2bb3c0}" +
    ".sh-arr{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(12,16,21,.6);color:#fff;font:700 24px/1 system-ui;cursor:pointer;display:flex;align-items:center;justify-content:center}.sh-arr.l{left:10px}.sh-arr.r{right:10px}.sh-cnt{font-size:12px;opacity:.7;margin-left:6px;font-weight:500}" +
    ".showui.small{padding:6px}.showui.small .sh-card{max-width:62%;padding:5px 9px;border-radius:10px}.showui.small .sh-card h3{font-size:14px}.showui.small .sh-card p,.showui.small .sh-card .gb,.showui.small .sh-hint{display:none}.showui.small .sh-chips{margin:2px 0 0;gap:4px}.showui.small .sh-chips span{font-size:10px;padding:1px 5px}.showui.small .sh-chips span:nth-child(n+3){display:none}.showui.small .sh-arr{width:34px;height:34px;font-size:18px}.showui.small .sh-act button{padding:7px 12px;font-size:13px}.showui.small .sh-bot{flex-direction:row;justify-content:center}" +
    ".sh-bot{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}.sh-hint{opacity:.7;font-size:12px;background:rgba(12,16,21,.55);border-radius:8px;padding:4px 8px}.sh-act{display:flex;gap:8px}" +
    ".sh-act button{font:600 15px system-ui,sans-serif;border-radius:12px;padding:11px 18px;border:1px solid rgba(255,255,255,.25);background:rgba(12,16,21,.7);color:#fff;cursor:pointer}.sh-act .go{background:#2bb3c0;border-color:#2bb3c0;color:#06222a}.sh-act .go[disabled]{opacity:.45;cursor:not-allowed}" +
    "";
  document.head.appendChild(st);
}
function t100Of(st) { const k = aeroK(st.shape, MASS[st.shape] || 1600); let v = 0, tt = 0; while (v < 27.78 && tt < 30) { v += Math.max(0.01, st.acc * driveK(st, v) - k * v * v - 0.12) * 0.005; tt += 0.005; } return tt; }
function showInfo(base) {
  const st = stats(base), owned = !base.price || prof.cars[base.id] || base.real || base.legend, price = owned ? 0 : base.price, drv = (base.real && base.real.drv) || DRV[st.shape] || "RWD";
  const chips = base.real ? [base.real.kw ? nf(base.real.kw) + " kW" : null, "0–100 in " + nf(base.real.t) + " s", nf(base.real.vmax) + " km/h", base.real.bat ? nf(base.real.bat) + " kWh" : null, nf(base.real.rng) + " km " + base.real.cyc, drv || null]
    : base.legend ? [nf(base.legend.vmax) + " km/h Rekord", base.legend.kw + " kW", base.legend.mass + " kg", base.legend.len + " × " + base.legend.wid + " × " + base.legend.hei + " m"]
    : ["0–100 in " + nf(t100Of(st).toFixed(1)) + " s", Math.round(st.vmax * 3.6) + " km/h Spitze", { AWD: "Allrad", RWD: "Heckantrieb", FWD: "Frontantrieb" }[drv] || drv, (MASS[st.shape] || 1600) + " kg", st.eng ? "⛽ " + st.eng.n + " · " + st.eng.g + " Gänge" : "⚡ Elektro"];
  const note = base.real ? (base.real.body || "Elektroauto") + " · echte Fahrwerte, eigener Entwurf" : base.legend ? "Historisches Elektroauto von 1899" : base.note || "";
  return '<div class="sh-card"><h3>' + esc(base.name) + '</h3><p>' + esc(note) + '</p><div class="sh-chips">' + chips.filter(Boolean).map((c) => '<span>' + esc(c) + '</span>').join("") + '</div>' +
    bar("Spitze " + Math.round(st.vmax * 3.6) + " km/h", st.vmax * 3.6 / 420) + bar("Beschleunigung", st.acc / 30) + bar("Grip", (st.grip + st.down) / 1.6) + bar("Effizienz", 0.45 / st.use) + '</div>' +
    '<button type="button" class="sh-arr l" data-sh="prev" aria-label="Vorheriges Auto">‹</button><button type="button" class="sh-arr r" data-sh="next" aria-label="Nächstes Auto">›</button>' +
    '<div class="sh-bot"><span class="sh-hint">' + (touchDev ? "Ziehen zum Drehen · schnell wischen oder Pfeile zum Wechseln" : "Ziehen zum Drehen · Pfeile oder ←/→ zum Wechseln · Mausrad zoomt") + '</span><div class="sh-act">' +
    (base.id === prof.sel ? '<button type="button" class="go" data-sh="race">Los geht\'s ▶</button>' : '<button type="button" class="go" data-sh="go"' + (price && !UNL && prof.credits < price ? " disabled" : "") + '>' + (price && !UNL ? (prof.credits < price ? "Noch " + (price - prof.credits) + " Credits sammeln" : "Kaufen · " + price + " Credits") : "Dieses Auto wählen") + '</button>') + '</div></div>';
}
function showList(id) {
  if (id.startsWith("r:")) { const r = REAL.find((x) => "r:" + x.id === id); return REAL.filter((x) => x.b === (r ? r.b : gBrand)).map((x) => "r:" + x.id); }
  if (id.startsWith("l:")) return LEGENDS.map((l) => "l:" + l.id);
  const c = CARS.find((x) => x.id === id), cat = c ? carCat(c) : "volta"; return CARS.filter((x) => carCat(x) === cat).map((x) => x.id);
}
function showStep(k) { const L = showList(SH.id), i = L.indexOf(SH.id); openShow(L[(i + k + L.length) % L.length], true); }
function openShow(id, user) {
  const base = baseById(id); if (!base) return;
  showCss(); if (!showEnvMade) { showScene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; showEnvMade = true; }
  const same = !!SH.obj && SH.id === id && state === "show";
  if (SH.obj) { showScene.remove(SH.obj); disposeObj(SH.obj); }
  const st = stats(base); SH.id = id;
  SH.obj = st.shape === "torpedo" ? makeTorpedo() : FUT[st.shape] ? makeFuturistic(st.shape, st.look) : makeCar(st.shape, Object.assign({ vid: st.vid }, st.look), true);
  SH.obj.traverse((o) => { if (o.isMesh) o.castShadow = o.material.depthWrite !== false || o.material === glassMat; }); SH.obj.position.set(0, 0.05, 0); showScene.add(SH.obj);
  (SH.obj.userData.steer || []).forEach((p) => { p.rotation.y = 0.32; });
  const bb = new THREE.Box3().setFromObject(SH.obj), sz = bb.getSize(new THREE.Vector3()); const S = SH.obj.userData.S || {}; // feste Masse je Auto, damit die Kamera beim Tunen nicht springt
  SH.dist = (S.L && S.H ? S.L * 1.15 : Math.max(sz.x, sz.z)) * 1.55 + 2.2; SH.h = (S.H ? S.H + 0.05 : sz.y) * 0.42;
  if (state !== "show") { SH.prev = state; SH.panelHidden = panel.hidden; SH.yaw = 0.75; SH.pitch = 0.18; SH.zoom = 1; }
  state = "show"; if (!stage.classList.contains("showing")) { stage.classList.add("showing"); resize(); } SH.pop = same ? 1 : 0; panel.hidden = true; if (hudEl) hudEl.style.visibility = "hidden"; cv.style.touchAction = "none";
  if (!SH.ui) { SH.ui = document.createElement("div"); SH.ui.className = "showui"; stage.appendChild(SH.ui); SH.ui.addEventListener("click", showClick); }
  SH.ui.innerHTML = showInfo(base); SH.ui.hidden = false; SH.idle = 0;
  if (gShown !== id) garage();
}
function closeShow() {
  if (state !== "show") return;
  stage.classList.remove("showing"); stage.classList.remove("shfull"); resize(); state = SH.prev === "show" ? "menu" : SH.prev; panel.hidden = SH.panelHidden; if (hudEl) hudEl.style.visibility = ""; cv.style.touchAction = ""; if (SH.ui) SH.ui.hidden = true;
  if (SH.obj) { showScene.remove(SH.obj); disposeObj(SH.obj); SH.obj = null; }
}
function showClick(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.sh === "back") { closeShow(); return; }
  if (b.dataset.sh === "prev" || b.dataset.sh === "next") { showStep(b.dataset.sh === "next" ? 1 : -1); return; }
  if (b.dataset.sh === "race") { freeDrive(); start(); return; }
  if (b.dataset.sh === "go") {
    const id = SH.id, c = CARS.find((x) => x.id === id);
    if (c && !prof.cars[c.id] && c.price) { if (!UNL && prof.credits < c.price) { say("Zu wenig Credits"); return; } if (!UNL) prof.credits -= c.price; prof.cars[c.id] = 1; }
    prof.sel = id; saveProf(); rebuildPlayer(); garage(); openShow(id); say(selCar().name + " ist bereit");
  }
}
function showTick(dt) {
  if (SH.ui) SH.ui.classList.toggle("small", stage.clientWidth < 640);
  if (SH.obj) { SH.pop = Math.min(1, (SH.pop || 0) + dt * 3.5); const k = 1 - Math.pow(1 - SH.pop, 3); SH.obj.scale.setScalar(0.82 + 0.18 * k); SH.obj.rotation.y = (1 - k) * -0.9; }
  SH.idle += dt; if (!SH.ptr.size) SH.yaw += dt * 0.32; // dreht sich immer, ausser während man zieht
  const d = SH.dist * SH.zoom * (camera.aspect < 0.8 ? 1.12 : stage.clientWidth < 900 && touchDev ? 1.12 : 1), cp = Math.cos(SH.pitch);
  const asp = camera.aspect; showCam.aspect = asp; showCam.fov = asp < 1.2 ? 34 * (1 + (1.2 - asp) * 0.9) : 34;
  showCam.position.set(Math.sin(SH.yaw) * d * cp, SH.h + Math.sin(SH.pitch) * d, Math.cos(SH.yaw) * d * cp); showCam.lookAt(0, SH.h, 0);
  // Bildmitte leicht nach oben verschieben: oben liegt die Infokarte, unten die Knöpfe – das Auto soll in der freien Mitte stehen
  const ui = SH.ui && !SH.ui.hidden ? SH.ui : null, H = cv.clientHeight || 1;
  if (ui) { const card = ui.querySelector(".sh-card"), bot = ui.querySelector(".sh-bot"), W = cv.clientWidth || 1;
    let sx = 0, sy = 0;
    if (asp < 1.2) { const top = card ? card.offsetTop + card.offsetHeight : 0, bt = bot ? bot.offsetTop : H, mid = (Math.min(top, H * 0.45) + Math.max(bt, H * 0.6)) / 2; sy = (mid - H / 2) / H; }
    else if (card && card.offsetTop + card.offsetHeight > H * 0.45) { const cr = (card.offsetLeft + card.offsetWidth) / W; if (cr < 0.62) sx = ((cr + 1) / 2 - 0.5) * 0.45; } // Querformat: Infokarte links, Auto in die freie rechte Hälfte
    showCam.setViewOffset(1000 * asp, 1000, Math.round(-sx * 1000 * asp), Math.round(-sy * 1000), 1000 * asp, 1000); } else showCam.clearViewOffset();
  showCam.updateProjectionMatrix();
  if (SH.obj && SH.obj.userData.wheels) SH.obj.userData.wheels.forEach((w) => { w.rotation.x = 0; });
}
cv.addEventListener("pointerdown", (e) => { if (state !== "show") return; SH.down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw: SH.yaw }; SH.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); SH.idle = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (SH.ptr.size === 2) { const [a, b] = [...SH.ptr.values()]; SH.pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
cv.addEventListener("pointermove", (e) => {
  if (state !== "show" || !SH.ptr.has(e.pointerId)) return; const q = SH.ptr.get(e.pointerId), dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; SH.idle = 0;
  if (SH.ptr.size === 1) { SH.yaw -= dx * 0.008; SH.pitch = Math.max(0.02, Math.min(1.1, SH.pitch + dy * 0.005)); }
  else if (SH.ptr.size === 2) { const [a, b] = [...SH.ptr.values()], dd = Math.hypot(a.x - b.x, a.y - b.y); if (SH.pinch) SH.zoom = Math.max(0.5, Math.min(1.7, SH.zoom * SH.pinch / dd)); SH.pinch = dd; }
});
const ptrUp = (e) => { const was = SH.ptr.size; SH.ptr.delete(e.pointerId); SH.pinch = 0;
  if (state === "show" && was === 1 && SH.down) { const dx = e.clientX - SH.down.x, dy = e.clientY - SH.down.y, dtm = performance.now() - SH.down.t; if (dtm < 300 && Math.abs(dx) > 55 && Math.abs(dy) < 45) { SH.yaw = SH.down.yaw; showStep(dx < 0 ? 1 : -1); } } SH.down = null; }; cv.addEventListener("pointerup", ptrUp); cv.addEventListener("pointercancel", ptrUp);
cv.addEventListener("wheel", (e) => { if (state !== "show") return; e.preventDefault(); SH.idle = 0; SH.zoom = Math.max(0.5, Math.min(1.7, SH.zoom * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
addEventListener("keydown", (e) => { if (state !== "show" || e.repeat) return; if (e.code === "ArrowLeft") { e.preventDefault(); showStep(-1); } if (e.code === "ArrowRight") { e.preventDefault(); showStep(1); }
  if (e.code === "Enter") { const g = SH.ui && SH.ui.querySelector(".sh-act .go:not([disabled])"); if (g) g.click(); } SH.idle = 0; });

/* ---------- Reifenspuren, Staub und Reifenrauch ---------- */
const SKN = 1400, skPos = new Float32Array(SKN * 4 * 3), skCol = new Float32Array(SKN * 4 * 3), skIdx = [];
for (let i = 0; i < SKN; i++) { const a = i * 4; skIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
const skGeo = new THREE.BufferGeometry(); skGeo.setAttribute("position", new THREE.BufferAttribute(skPos, 3)); skGeo.setAttribute("color", new THREE.BufferAttribute(skCol, 3)); skGeo.setIndex(skIdx);
const skMesh = new THREE.Mesh(skGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -4 }));
skMesh.frustumCulled = false; scene.add(skMesh);
let skHead = 0; const skLast = [null, null, null, null];
function skidAt(k, p, side, str) {
  const prev = skLast[k];
  if (!prev || str <= 0 || prev.distanceTo(p) > 3) { skLast[k] = str > 0 ? p.clone() : null; return; }
  if (prev.distanceTo(p) < 0.35) return;
  const i = skHead++ % SKN, a = i * 12, w = 0.12, dx = p.x - prev.x, dz = p.z - prev.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w;
  skPos.set([prev.x + nx, prev.y + 0.045, prev.z + nz, prev.x - nx, prev.y + 0.045, prev.z - nz, p.x + nx, p.y + 0.045, p.z + nz, p.x - nx, p.y + 0.045, p.z - nz], a);
  const c = 1 - Math.min(0.75, str * 0.6); for (let j = 0; j < 12; j++) skCol[a + j] = c;
  skGeo.attributes.position.needsUpdate = skGeo.attributes.color.needsUpdate = true; skLast[k] = p.clone();
}
const puffTex = glowTex("rgba(255,255,255,0.7)"), PUFF = [];
for (let i = 0; i < 90; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); PUFF.push({ sp, life: 0, v: new THREE.Vector3() }); }
let puffI = 0;
function puff(p, col, size, op) { const q = PUFF[puffI++ % PUFF.length]; q.sp.position.copy(p); q.sp.material.color.set(col); q.sp.scale.setScalar(size); q.sp.visible = true; q.life = 1; q.op = op; q.size = size; q.v.set((Math.random() - 0.5) * 1.2, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 1.2); }
function fxTick(dt) {
  for (const q of PUFF) if (q.life > 0) { q.life -= dt * 0.7; q.sp.position.addScaledVector(q.v, dt); q.sp.scale.setScalar(q.size * (2.2 - q.life * 1.2)); q.sp.material.opacity = Math.max(0, q.life) * q.op; if (q.life <= 0) q.sp.visible = false; }
  if (state !== "run") return;
  const spray = MOODS[mood].wet && KU.uRain.value > 0.5 ? smooth(9, 40, P.vx) : 0;
  const b = playerObj.children[0], S = playerObj.userData.S; b.updateMatrixWorld(true);
  const str = Math.max(0, P.slip - 0.35), gravel = P.surf < 1;
  [[S.W / 2 - 0.25, -S.L / 2 + 0.82], [-S.W / 2 + 0.25, -S.L / 2 + 0.82], [S.W / 2 - 0.25, S.L / 2 - 0.85], [-S.W / 2 + 0.25, S.L / 2 - 0.85]].forEach(([x, z], k) => {
    const p = b.localToWorld(new THREE.Vector3(x, 0, z)); p.y = frame(P.s).y;
    skidAt(k, p, k % 2, gravel ? 0 : str * (k < 2 ? 1 : 0.6));
    if (spray && k < 2 && Math.random() < dt * 26 * spray) puff(p.clone().add(new THREE.Vector3(0, 0.25, 0)), mood === "nacht" ? 0x3a4250 : 0xaab4bd, 0.8 + spray * 0.7, 0.16);
    if (gravel && !MOODS[mood].wet && P.v > 5 && Math.random() < dt * 25 && k < 2) puff(p.add(new THREE.Vector3(0, 0.3, 0)), 0xb9a98c, 1.2, 0.55);
    else if (str > 0.25 && P.v > 4 && Math.random() < dt * 18 * str && k < 2) puff(p.add(new THREE.Vector3(0, 0.3, 0)), 0xe8ecef, 1.0, 0.4);
  });
}
function clearSkids() { skPos.fill(0); skGeo.attributes.position.needsUpdate = true; skHead = 0; skLast.fill(null); }

/* ---------- Hauptschleife ---------- */

/* ---------- Karriere: Zeitfahren, Grand Prix, Tageschallenge, Fahrer-Rang ---------- */
const STG = {
  tal: { n: "Talsprint", a: S_START, b: SEG0[11] - 40, km: "1,2 km" },
  kehren: { n: "Kehrenwerk", a: SEG0[10] + 5, b: SEG0[20] + 60, km: "0,6 km, 5 Haarnadeln" },
  gipfel: { n: "Galerie & Gipfel", a: SEG0[20] + 10, b: S_END, km: "1,3 km mit Lawinengalerie" },
  pass: { n: "Ganzer Pass", a: S_START, b: S_END, km: "3,1 km" }
};
const KS = { tal: 1.2, kehren: 1.13, gipfel: 1.17, pass: 1.36 };
const TYN = { zeit: "⏱ Zeitfahren", clean: "🛡 Ohne Berührung", bolts: "⚡ Blitzjagd", eco: "🔋 Effizienz", duell: "👻 Duell", gp: "🏁 Grand Prix" };
// Zeitfahren: jede Etappe mit deinem eigenen Auto, Zielzeiten passend zu deinem Auto
const EVS = [["tal", 0], ["kehren", 1], ["gipfel", 1], ["pass", 2]].map(([s, tier]) => ({ id: "z-" + s, tier, n: STG[s].n, st: s, ty: "zeit", car: "own", tip: "Zeitfahren mit deinem Auto – Gold heisst: fast perfekt gefahren." }));
// Grand Prix: mehrere Etappen hintereinander gegen drei Rivalen, Punkte pro Etappe, Preisgeld für die Gesamtwertung
const GPS = [
  { id: "gp1", n: "Alpen-Cup", lv: "Amateur", ref: "i-wrc", st: ["tal", "kehren", "gipfel"], pace: [1.21, 1.13, 1.07], prize: [900, 500, 300], tier: 1 },
  { id: "gp2", n: "Pass-Meisterschaft", lv: "Profi", ref: "s-gtnord", st: ["kehren", "tal", "gipfel", "pass"], pace: [1.12, 1.06, 1.02], prize: [1800, 1000, 600], tier: 2 },
  { id: "gp3", n: "Hypercar-Grand-Prix", lv: "Meister", ref: "h-vortex", st: ["gipfel", "kehren", "tal", "pass"], pace: [1.08, 1.035, 1.0], prize: [3500, 1800, 1000], tier: 3 }
];
const nameList = (L) => { L = L.map((n, i) => i ? n.replace(/^Die /, "die ") : n); return L.length > 1 ? L.slice(0, -1).join(", ") + " und " + L[L.length - 1] : L.join(""); }; // A, B und die C
const GP_RIV = [["Lia Brunner", "#3d7bd9"], ["Marco Steiner", "#e2483d"], ["Die Bergkönigin", "#f2b33d"]];
const GP_PTS = [10, 6, 4, 2], GP_D = [0.55, 2.95, 1.75];
const RANKS = [[0, "Rookie"], [300, "Clubfahrer"], [800, "Regionalfahrer"], [1600, "Pass-Profi"], [2800, "Werksfahrer"], [4500, "Bergkönig"], [7000, "Alpen-Legende"]];
const MEDAL = ["", "🥉", "🥈", "🥇"], MEDN = ["", "Bronze", "Silber", "Gold"], PLACE = ["🥇", "🥈", "🥉", "4."];
const K = () => { const k = prof.k || (prof.k = { m: {}, bt: {}, xp: 0, day: null }); if (!k.cup) k.cup = {}; return k; };
const rankOf = (xp) => { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++; return i; };
const today = (o = 0) => { const d = new Date(Date.now() + o * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function stockStats(id) { const b = CARS.find((c) => c.id === id) || CARS[0]; return stats(b, true); }
// Ideallinie als Geschwindigkeitsprofil: Kurvengrenze, Bremsen vorausschauend, Beschleunigen mit Motorkennlinie
function profile(st, a, b, pace = 1) {
  const n = Math.max(2, Math.round(b - a)), v = new Float32Array(n + 1), mu = (st.grip + 0.5 * (st.down || 0)) * 0.9 * pace;
  for (let i = 0; i <= n; i++) { const k = Math.abs(frame(a + i).k) + 1e-4; v[i] = Math.min(st.vmax * 0.985, Math.sqrt(mu * G / k)); }
  for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * 7.5 * pace));
  v[0] = 0; for (let i = 1; i <= n; i++) { const p = v[i - 1], ac = Math.max(0.3, Math.min(st.acc * driveK(st, p), mu * G) - aeroK(st.shape, MASS[st.shape] || 1600) * p * p - 0.12); v[i] = Math.min(v[i], Math.sqrt(p * p + 2 * ac)); }
  let tt = 0; const T = new Float32Array(n + 1); for (let i = 1; i <= n; i++) { tt += 2 / Math.max(0.5, v[i] + v[i - 1]); T[i] = tt; }
  return { v, T, t: tt, a, n };
}
const R1 = (x) => Math.round(x * 10) / 10;
function evPrep(e) {
  const S = STG[e.st], own = e.car === "own", st = own ? stats(selCar()) : stockStats(e.car);
  const ref = own ? (e.ref ? stockStats(e.ref) : st) : stockStats(e.car);
  const pr = profile(ref, S.a, S.b), base = pr.t * (KS[e.st] || 1.2); // Faktor: gemessen mit dem Autopiloten (≈ guter Fahrer)
  const x = { e, S, st, own, refName: own && !e.ref ? selCar().name : (CARS.find((c) => c.id === (e.ref || e.car)) || CARS[0]).name };
  if (e.ty === "zeit") x.tg = [R1(base), R1(base * 1.1), R1(base * 1.25)];
  if (e.ty === "clean") x.tg = [R1(base * 1.08), R1(base * 1.2), R1(base * 1.38)];
  if (e.ty === "bolts") { x.nb = bolts.filter((q) => q.s > S.a && q.s < S.b).length; x.tg = [R1(base * 1.1), R1(base * 1.22), R1(base * 1.4)]; }
  if (e.ty === "eco") { x.bat0 = e.bat; x.eco = e.eco; x.lim = R1(base * 1.45); }
  if (e.ty === "duell") { x.rv = pr; x.rvT = R1(base); x.tg = [x.rvT, R1(x.rvT * 1.04), R1(x.rvT * 1.1)]; x.rvs = [{ T: x.rvT, d: 0.4, n: e.rv }]; }
  if (e.ty === "gp") { const g = GPS.find((q) => q.id === e.gp); x.rv = pr; x.rvs = g.pace.map((p, i) => ({ T: R1(base * p), d: GP_D[i], n: GP_RIV[i][0], col: GP_RIV[i][1] })); }
  return x;
}
function goalText(x) {
  if (x.e.ty === "eco") return "🥇 ≥ " + x.eco[0] + " % · 🥈 ≥ " + x.eco[1] + " % · 🥉 ≥ " + x.eco[2] + (car.eng ? " % im Tank" : " % Restakku") + " · Limit " + fmt(x.lim);
  if (x.e.ty === "duell") return "Rivale " + fmt(x.rvT) + " · 🥇 Sieg · 🥈 bis +" + (x.tg[1] - x.rvT).toFixed(1).replace(".", ",") + " s · 🥉 bis +" + (x.tg[2] - x.rvT).toFixed(1).replace(".", ",") + " s";
  if (x.e.ty === "gp") return "Gegen " + nameList(x.rvs.map((r) => r.n));
  return "🥇 " + fmt(x.tg[0]) + " · 🥈 " + fmt(x.tg[1]) + " · 🥉 " + fmt(x.tg[2]) + (x.e.ty === "bolts" ? " · alle " + x.nb + " Blitze" : "");
}
// Tageschallenge: jeden Tag eine neue, für alle gleich (aus dem Datum erzeugt)
function daily() {
  const d = today(), h = vhash("tag" + d), pool = ["tal", "kehren", "gipfel", "pass"], tys = ["zeit", "clean", "bolts", "zeit", "duell"];
  const cars = CARS.filter((c) => !c.hide && c.id !== "city"); const c = cars[h % cars.length];
  return { id: "d:" + d, tier: 0, daily: 1, n: "Tageschallenge", st: pool[(h >>> 4) % 4], ty: tys[(h >>> 8) % tys.length], car: c.id, rv: "Tagesrivale", tip: "Probefahrt im " + c.name + " – Bronze reicht für die Belohnung." };
}
let EV = null, evHits = 0, rivals = [], lastEv = null, GPR = null;
const evDone = () => { const k = K(); return k.day && k.day.d === today() && k.day.ok; };
function stageGantry(S) {
  if (!stageGantry.g) stageGantry.g = { a: gantry(S.a + 6, "START"), b: gantry(S.b, "ZIEL") };
  const G2 = stageGantry.g, fa = frame(S.a + 6), fb = frame(S.b);
  G2.a.position.set(fa.x, fa.y, fa.z); G2.a.rotation.y = fa.th; G2.b.position.set(fb.x, fb.y, fb.z); G2.b.rotation.y = fb.th;
  G2.a.visible = S.a !== S_START; G2.b.visible = S.b !== S_END;
}
function setStage(S) { sA = S.a; sB = S.b; stageGantry(S); }
function clearRivals() { rivals.forEach((r) => { scene.remove(r.obj); disposeObj(r.obj); }); rivals = []; }
function ghostCar(rs, col) {
  const o = rs.shape === "torpedo" ? makeTorpedo() : FUT[rs.shape] ? makeFuturistic(rs.shape, Object.assign({}, rs.look, { paint: col })) : makeCar(rs.shape, Object.assign({}, rs.look, { paint: col, rim: "#9aa3ad", vid: rs.vid }), false);
  o.traverse((m) => { if (m.isMesh) { m.material = [].concat(m.material).map((q) => { q = q.clone(); q.transparent = true; q.opacity = 0.42; q.depthWrite = false; return q; }); if (m.material.length === 1) m.material = m.material[0]; m.castShadow = false; } });
  return o;
}
function startEvent(e) {
  if (state === "run" || state === "count") return;
  EV = evPrep(e); lastEv = e; evHits = 0;
  setStage(EV.S); clearRivals();
  if (EV.rvs) { const rs = e.ty === "gp" ? stockStats(e.ref) : EV.own ? stockStats(e.ref) : EV.st; EV.rvs.forEach((r) => { const o = ghostCar(rs, r.col || "#d9e6f2"); scene.add(o); rivals.push({ obj: o, s: sA, k: 0, T: r.T, d: r.d, n: r.n }); }); }
  start();
}
const gpLeg = (R) => { const g = R.g; return { id: g.id + "-" + R.leg, gp: g.id, tier: g.tier, n: g.n + " · Etappe " + (R.leg + 1) + "/" + g.st.length, st: g.st[R.leg], ty: "gp", car: "own", ref: g.ref }; };
function startGp(g) { GPR = { g, leg: 0, pts: [0, 0, 0, 0], tt: [0, 0, 0, 0], last: null, done: false }; startEvent(gpLeg(GPR)); }
function freeDrive() { EV = null; GPR = null; setStage(STG.pass); clearRivals(); }
function evTick() {
  if (!rivals.length || !EV) return;
  const pr = EV.rv;
  for (const rv of rivals) {
    const tt = state === "run" || state === "end" ? Math.min(t, rv.T + 3) * (pr.t / rv.T) : 0; let i = rv.k; while (i < pr.n && pr.T[i + 1] < tt) i++; rv.k = i;
    const f = i < pr.n ? (tt - pr.T[i]) / Math.max(1e-4, pr.T[i + 1] - pr.T[i]) : 0; rv.s = Math.min(sB + 30, pr.a + i + Math.max(0, Math.min(1, f)));
    placeCar(rv.obj, rv.s, rv.d, 0, 0, 0); const ud = rv.obj.userData; if (ud.wheels && state === "run") ud.wheels.forEach((w) => { w.rotation.x += pr.v[Math.min(i, pr.n)] * 0.016 / (ud.r || 0.33); });
  }
}
function evHit(what) { if (!EV || state !== "run") return; evHits++; if (EV.e.ty === "clean") { EV.fail = what; finish(false); } }
function grantXp(n) { const k = K(), r0 = rankOf(k.xp); k.xp += n; const r1 = rankOf(k.xp); return r1 > r0 ? RANKS[r1][1] : null; }
function gpTable(R) { const names = ["Du", ...GP_RIV.map((r) => r[0])]; return [0, 1, 2, 3].sort((a, b) => R.pts[b] - R.pts[a] || R.tt[a] - R.tt[b]).map((i, p) => (p + 1) + ". " + names[i] + " " + R.pts[i]); }
function gpFinish(ok) {
  const R = GPR, x = EV, g = R.g, k = K(), last = R.leg === g.st.length - 1;
  const times = [ok ? t : 1e9, ...x.rvs.map((r) => r.T)], order = [0, 1, 2, 3].sort((a, b) => times[a] - times[b]), place = order.indexOf(0);
  R.last = { order, times };
  const legLine = (ok ? "Platz " + (place + 1) + " in " + fmt(t) : (car.eng ? "Tank leer" : "Batterie leer") + " – keine Punkte") + " · Sieger der Etappe: " + (order[0] ? GP_RIV[order[0] - 1][0] + " " + fmt(times[order[0]]) : "Du");
  let cr = 50 + [120, 70, 40, 0][place] * (g.tier), xp = 40 + (3 - place) * 15 * g.tier;
  if (last) {
    gpCommit(); const rank = [0, 1, 2, 3].sort((a, b) => R.pts[b] - R.pts[a] || R.tt[a] - R.tt[b]).indexOf(0), prize = g.prize[rank] || 0;
    cr += prize; xp += [300, 180, 100, 40][rank] * g.tier; R.done = true;
    const old = k.cup[g.id] || 9, first = rank < old - 1 || (old === 9 && rank < 3); if (rank + 1 < old) k.cup[g.id] = rank + 1;
    const rk = grantXp(xp); prof.credits += cr; saveProf(); garage(); career();
    showPanel((rank < 3 ? PLACE[rank] + " " : "") + g.n + ": Gesamtrang " + (rank + 1), legLine + " · Endstand: " + gpTable(R).join(" · ") + " · +" + xp + " EP" + (rk ? " · Neuer Rang: " + rk + "!" : "") + (rank === 0 ? " 🏆 Cup gewonnen!" : ""), true);
    $("start").textContent = "Cup nochmals fahren"; evButtons(0, false);
  } else {
    const rk = grantXp(xp); prof.credits += cr; saveProf(); garage(); career();
    const pv = { pts: R.pts.slice(), tt: R.tt.slice(), g }; order.forEach((ix, p) => { pv.pts[ix] += GP_PTS[p]; pv.tt[ix] += Math.min(times[ix], 999); });
    showPanel("Etappe " + (R.leg + 1) + "/" + g.st.length + " · " + STG[g.st[R.leg]].n, legLine + " · Zwischenstand: " + gpTable(pv).join(" · ") + (rk ? " · Neuer Rang: " + rk + "!" : ""), true);
    $("start").textContent = "Etappe wiederholen"; evButtons(0, true);
  }
}
function gpCommit() { const R = GPR; if (!R || !R.last) return; R.last.order.forEach((ix, p) => { R.pts[ix] += GP_PTS[p]; R.tt[ix] += Math.min(R.last.times[ix], 999); }); R.last = null; }
function evFinish(ok) {
  if (EV.e.ty === "gp" && GPR) return gpFinish(ok);
  const x = EV, e = x.e, k = K(); let med = 0, line = "";
  if (ok) {
    if (e.ty === "eco") { med = P.bat >= x.eco[0] ? 3 : P.bat >= x.eco[1] ? 2 : P.bat >= x.eco[2] ? 1 : 0; line = Math.round(P.bat) + (car.eng ? " % im Tank in " : " % Restakku in ") + fmt(t); }
    else if (e.ty === "bolts" && bolted < x.nb) { line = "Nur " + bolted + " von " + x.nb + " Blitzen – Zeit " + fmt(t); }
    else { med = t <= x.tg[0] ? 3 : t <= x.tg[1] ? 2 : t <= x.tg[2] ? 1 : 0; line = e.ty === "duell" ? (t <= x.rvT ? "Sieg! " + (x.rvT - t).toFixed(2) + " s vor " + e.rv : (t - x.rvT).toFixed(2) + " s hinter " + e.rv) + " · " + fmt(t) : "Zeit " + fmt(t) + (e.ty === "clean" ? " ohne Berührung" : ""); }
  } else line = x.fail ? x.fail + " – nicht geschafft." : x.lim && t > x.lim ? "Zeitlimit überschritten." : car.eng ? "Tank leer." : "Batterie leer.";
  const T = [150, 300, 500, 800][e.tier], fac = [0, 1, 1.6, 2.5];
  let cr = 40 + Math.round(T * 0.1), xp = 40 + (ok ? 30 : 0), extra = "";
  if (e.daily) {
    if (med >= 1 && !evDone()) { const L = k.dayLast, streak = L && L.d === today(-1) ? (L.s || 1) + 1 : 1; k.day = { d: today(), ok: 1, s: streak }; k.dayLast = k.day; const b = 300 + 60 * Math.min(streak - 1, 6); cr += b; xp += 150; extra = " · Tagesbelohnung +150 EP (Serie " + streak + " Tag" + (streak > 1 ? "e" : "") + ")"; }
    else if (!evDone()) extra = " · Für die Tagesbelohnung brauchst du mindestens Bronze.";
  } else {
    const old = k.m[e.id] || 0;
    if (med > old) { const bonus = Math.round(T * (fac[med] - fac[old])); cr += bonus; xp += 60 * (e.tier + 1) * (med - old); k.m[e.id] = med; extra = " · neue Medaille"; }
    if (ok && (!k.bt[e.id] || t < k.bt[e.id]) && e.ty !== "eco") { k.bt[e.id] = R1(t); extra += " · neue Bestzeit"; }
  }
  const rk = grantXp(xp);
  prof.credits += cr; saveProf(); garage(); career();
  showPanel((med ? MEDAL[med] + " " + MEDN[med] + " – " : ok ? "Keine Medaille – " : "") + (e.ty === "zeit" && !e.daily ? "Zeitfahren " : "") + e.n, line + " · +" + xp + " EP" + extra + (rk ? " · Neuer Rang: " + rk + "!" : ""), true);
  $("start").textContent = "Nochmals versuchen";
  evButtons(med, false);
}
function evButtons(med, gpNext) {
  let w = panel.querySelector(".evb"); if (!w) { w = document.createElement("div"); w.className = "evb"; panel.appendChild(w); }
  const nx = EV && !EV.e.daily && EV.e.ty === "zeit" ? EVS[(EVS.indexOf(EVS.find((q) => q.id === EV.e.id)) + 1) % EVS.length] : null;
  w.innerHTML = (gpNext ? '<button type="button" class="btn" data-gpn="1">Nächste Etappe ▶</button>' : '') + (nx && med ? '<button type="button" class="btn" data-ev="' + nx.id + '">Weiter: ' + esc(nx.n) + '</button>' : '') + '<button type="button" class="btn ghost" data-free="1">Freie Fahrt</button><button type="button" class="btn ghost" data-car="1">Karriere ansehen</button>';
  w.hidden = false;
}
panel.addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b || !b.closest(".evb")) return;
  if (b.dataset.gpn && GPR) { panel.querySelector(".evb").hidden = true; gpCommit(); GPR.leg++; state = "end"; startEvent(gpLeg(GPR)); }
  else if (b.dataset.ev) { panel.querySelector(".evb").hidden = true; GPR = null; startEvent(EVS.find((q) => q.id === b.dataset.ev)); }
  else if (b.dataset.free) { freeDrive(); panel.querySelector(".evb").hidden = true; rebuildPlayer(); showPanel("Freie Fahrt", "Der ganze Pass mit deinem Auto – alle Autos und das ganze Tuning sind frei.", false); }
  else if (b.dataset.car && cEl) cEl.scrollIntoView({ block: "start", behavior: "smooth" });
});
function hudGoal() {
  evTick();
  if (!H.goal) { H.goal = document.createElement("div"); H.goal.className = "h-goal"; (hudEl || stage).appendChild(H.goal); }
  if (!EV) { H.goal.hidden = true; return; }
  H.goal.hidden = false; let live = "";
  if (EV.e.ty === "gp" && state === "run") { const ahead = rivals.filter((r) => r.s > P.s + 1).length; live = " · Platz " + (ahead + 1) + "/4"; H.goal.textContent = EV.e.n + live; return; }
  if (rivals.length && state === "run") { const gap = rivals[0].s - P.s; live = gap > 2 ? " · Rivale " + Math.round(gap) + " m vorne" : gap < -2 ? " · Du führst " + Math.round(-gap) + " m" : " · Kopf an Kopf"; }
  if (EV.e.ty === "bolts") live = " · ⚡ " + bolted + "/" + EV.nb;
  if (EV.e.ty === "clean") live = " · keine Berührung!";
  H.goal.textContent = (EV.e.ty === "zeit" && !EV.e.daily ? "Zeitfahren " : "") + EV.e.n + " · " + goalText(EV) + live;
}
/* Karriere-Bereich unter dem Spiel */
const cEl = (() => { if (!gEl) return null; const s = document.createElement("section"); s.id = "career"; s.className = "career"; s.setAttribute("aria-label", "Karriere"); gEl.parentNode.insertBefore(s, gEl.nextSibling); return s; })();
(function careerCss() {
  const st = document.createElement("style");
  st.textContent = ".career{margin-top:18px;border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--panel)}" +
    ".career h2{margin:0}.ctop{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.crank{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14px}" +
    ".crank b{background:#1C2733;color:#fff;border-radius:999px;padding:4px 12px}.cxp{width:160px;height:8px;border-radius:4px;background:var(--line);overflow:hidden}.cxp i{display:block;height:100%;background:linear-gradient(90deg,#2BB3C0,#3DDC84)}" +
    ".cstats{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0;font-size:13px}.cstats span{border:1px solid var(--line);border-radius:999px;padding:3px 10px;background:var(--bg)}" +
    ".cday{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0 4px;padding:12px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(242,179,61,.18),rgba(43,179,192,.12));border:1px solid rgba(242,179,61,.5)}" +
    ".cday small{display:block;color:var(--muted);font-size:12.5px}.ctier{margin-top:16px}.ctier h3{margin:0 0 2px;font-size:16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ctier h3 em{font-style:normal;font-weight:500;font-size:12.5px;color:var(--muted)}" +
    ".cevs{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px;margin-top:8px}" +
    ".cev{text-align:left;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);color:var(--text);font:inherit;cursor:pointer;display:grid;gap:3px;position:relative}" +
    ".cev:hover{border-color:var(--cyan)}.cev b{font-size:14.5px;padding-right:34px}.cev small{color:var(--muted);font-size:12px;line-height:1.35}.cev .md{position:absolute;right:10px;top:8px;font-size:22px}.cev .ty{font-size:12px;font-weight:600;color:var(--cyan)}" +
    ".cev.gp{background:linear-gradient(135deg,var(--bg),rgba(43,179,192,.08))}.cev .lv{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}" +
    ".ggrp{margin:16px 0 0;font-size:15px}.gpick{margin:22px 0 8px;font-size:18px}" +
    ".evb{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.evb[hidden]{display:none}" +
    ".h-goal{position:absolute;left:50%;transform:translateX(-50%);top:calc(4% + 1.1em);max-width:64%;text-align:center;background:rgba(8,14,20,.55);border-radius:10px;padding:.3em .8em;font-size:.92em;font-weight:600}.h-goal[hidden]{display:none}" +
    "@media (max-width:600px){.h-goal{max-width:92%;top:calc(4% + 1em);font-size:.95em}.cxp{width:110px}}";
  document.head.appendChild(st);
})();
function career() {
  if (!cEl) return;
  const k = K(), r = rankOf(k.xp), nx = RANKS[r + 1], d = daily(), dx = evPrep(d), done = evDone();
  const owned = CARS.filter((c) => prof.cars[c.id]).length, golds = EVS.filter((e) => k.m[e.id] === 3).length, wins = GPS.filter((g) => k.cup[g.id] === 1).length;
  const card = (e, x) => { const m = k.m[e.id] || 0; return '<button type="button" class="cev" data-ev="' + e.id + '"><span class="md">' + (m ? MEDAL[m] : "") + '</span><b>' + esc(e.n) + '</b><span class="ty">⏱ ' + esc(x.S.km) + '</span><small>mit deinem ' + esc(x.refName) + '</small><small>' + goalText(x) + '</small>' + (k.bt[e.id] ? '<small>Deine Bestzeit ' + fmt(k.bt[e.id]) + '</small>' : '') + '</button>'; };
  const gcard = (g) => { const c = k.cup[g.id]; return '<button type="button" class="cev gp" data-gp="' + g.id + '"><span class="md">' + (c ? (c === 1 ? "🏆" : PLACE[c - 1]) : "") + '</span><span class="lv">' + g.lv + '</span><b>' + esc(g.n) + '</b><span class="ty">🏁 ' + g.st.length + ' Etappen: ' + g.st.map((s) => esc(STG[s].n)).join(" → ") + '</span><small>Gegen ' + nameList(GP_RIV.map((q) => q[0])) + ', alle im ' + esc(CARS.find((q) => q.id === g.ref).name) + '</small><small>Punkte pro Etappe ' + GP_PTS.join("/") + ' · Preisgeld ' + g.prize.join(" / ") + ' Credits</small>' + (c ? '<small>Dein bester Gesamtrang: ' + c + '.</small>' : '') + '</button>'; };
  cEl.innerHTML = '<div class="ctop"><h2>Karriere</h2><div class="crank"><b>' + RANKS[r][1] + '</b><span class="cxp"><i style="width:' + (nx ? Math.round((k.xp - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100) : 100) + '%"></i></span><span>' + k.xp + (nx ? " / " + nx[0] : "") + ' EP</span></div></div>' +
    '<div class="cstats"><span>🏆 ' + wins + '/' + GPS.length + ' Cups gewonnen</span><span>🥇 ' + golds + '/' + EVS.length + ' Gold im Zeitfahren</span><span>🚗 ' + owned + '/' + CARS.filter((c) => !c.hide).length + ' Autos</span><span>🔓 Alles frei</span></div>' +
    '<div class="cday"><div><b>📅 Tageschallenge: ' + TYN[d.ty].slice(2) + ' · ' + esc(dx.S.n) + '</b><small>' + esc(d.tip) + ' ' + goalText(dx) + '</small><small>' + (done ? "✅ Heute geschafft · Serie " + k.day.s + " Tag" + (k.day.s > 1 ? "e" : "") + " – morgen gibt es eine neue." : "Belohnung 150 EP – baue deine Serie aus.") + '</small></div><button type="button" class="btn" data-daily="1">' + (done ? "Nochmals fahren" : "Starten") + '</button></div>' +
    '<div class="ctier"><h3>🏁 Grand Prix <em>drei Rivalen, mehrere Etappen, Punkte wie im Motorsport – mit deinem Auto aus der Garage</em></h3><div class="cevs">' + GPS.map(gcard).join("") + '</div></div>' +
    '<div class="ctier"><h3>⏱ Zeitfahren <em>gegen die Uhr, Zielzeiten passend zu deinem Auto</em></h3><div class="cevs">' + EVS.map((e) => card(e, evPrep(e))).join("") + '</div></div>';
}
if (cEl) cEl.addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b || b.disabled || state === "run" || state === "count") return;
  if (b.dataset.gp) { startGp(GPS.find((g) => g.id === b.dataset.gp)); return; }
  const e = b.dataset.daily ? daily() : EVS.find((q) => q.id === b.dataset.ev); if (!e) return;
  GPR = null; startEvent(e);
});
window.__career = { EVS, GPS, STG, startEvent, startGp, get GPR() { return GPR; }, daily, evPrep, freeDrive, career, get EV() { return EV; }, K, profile, stockStats };

/* ---------- Eigener Klang pro Auto: Drehzahl-Übersetzung, Obertöne, Getriebe-Heulen, Umrichter ---------- */
const VOX = {
  city: { f0: 40, k: 36, h2: 2.02, w2: "triangle", g: [0.5, 0.18, 0.22, 0.03], wh: 0.02, hw: 9, inv: 1.15, lp: 200, vr: 23, vd: 3, vol: 0.85 },
  suv: { f0: 24, k: 21, h2: 1.5, w2: "triangle", g: [0.6, 0.12, 0.45, 0.1], wh: 0.04, hw: 5.5, inv: 0.8, lp: -350, vr: 17, vd: 2, vol: 1.1 },
  erally: { f0: 34, k: 30, h2: 3.0, w2: "square", g: [0.5, 0.07, 0.25, 0.05], wh: 0.13, hw: 7.3, inv: 1, lp: 0, vr: 23, vd: 3, vol: 1 },
  rally: { f0: 36, k: 33, h2: 2.5, w2: "square", g: [0.45, 0.08, 0.2, 0.05], wh: 0.18, hw: 9.1, inv: 1.05, lp: 150, vr: 27, vd: 3, vol: 1 },
  gravel: { f0: 22, k: 23, h2: 2.02, w2: "sawtooth", g: [0.55, 0.06, 0.4, 0.14], wh: 0.07, hw: 5, inv: 0.85, lp: -250, vr: 14, vd: 4, vol: 1.1 },
  kamm: { f0: 30, k: 34, h2: 1.5, w2: "triangle", g: [0.5, 0.3, 0.3, 0.03], wh: 0.05, hw: 11, inv: 0.9, lp: 100, vr: 0, vd: 0, vol: 1 },
  hyper: { f0: 44, k: 46, h2: 2.0, w2: "sawtooth", g: [0.45, 0.12, 0.2, 0.05], wh: 0.2, hw: 6.5, inv: 1.35, lp: 500, vr: 31, vd: 2, vol: 1.15 },
  velo: { f0: 38, k: 40, h2: 1.25, w2: "triangle", g: [0.5, 0.25, 0.22, 0.02], wh: 0.1, hw: 8, inv: 1.1, lp: 300, vr: 0, vd: 0, vol: 1.05 },
  retro: { f0: 30, k: 32, h2: 2.0, w2: "square", g: [0.4, 0.2, 0.3, 0.04], wh: 0.03, hw: 6, inv: 0.6, lp: 0, vr: 6, vd: 9, vol: 1 },
  aurora: { f0: 50, k: 38, h2: 1.5, w2: "sine", g: [0.45, 0.35, 0.3, 0], wh: 0.04, hw: 3.01, inv: 0.5, lp: 200, vr: 0, vd: 0, vol: 0.9 },
  blade: { f0: 55, k: 52, h2: 3.01, w2: "sawtooth", g: [0.4, 0.15, 0.15, 0.03], wh: 0.22, hw: 4.2, inv: 1.4, lp: 700, vr: 0, vd: 0, vol: 1.15 },
  proto: { f0: 48, k: 50, h2: 2.0, w2: "square", g: [0.42, 0.1, 0.18, 0.04], wh: 0.26, hw: 12, inv: 1.2, lp: 600, vr: 35, vd: 2, vol: 1.2 },
  b4: { f0: 30, k: 28, h2: 2.5, w2: "square", g: [0.5, 0.1, 0.3, 0.08], wh: 0.22, hw: 8.2, inv: 0.95, lp: 50, vr: 21, vd: 3, vol: 1.05 },
  wrc: { f0: 34, k: 31, h2: 3.0, w2: "square", g: [0.48, 0.09, 0.24, 0.06], wh: 0.24, hw: 9.6, inv: 1.05, lp: 120, vr: 25, vd: 3, vol: 1.05 },
  wedge: { f0: 28, k: 30, h2: 2.0, w2: "sawtooth", g: [0.45, 0.12, 0.3, 0.07], wh: 0.12, hw: 7, inv: 0.9, lp: 80, vr: 12, vd: 5, vol: 1.05 },
  saetta: { f0: 46, k: 44, h2: 2.5, w2: "sawtooth", g: [0.45, 0.14, 0.2, 0.05], wh: 0.16, hw: 7.5, inv: 1.25, lp: 450, vr: 0, vd: 0, vol: 1.1 },
  gtnord: { f0: 32, k: 36, h2: 1.5, w2: "triangle", g: [0.55, 0.28, 0.32, 0.04], wh: 0.06, hw: 10, inv: 0.9, lp: 150, vr: 0, vd: 0, vol: 1.05 },
  kaze: { f0: 42, k: 42, h2: 2.02, w2: "triangle", g: [0.48, 0.2, 0.22, 0.03], wh: 0.12, hw: 8.5, inv: 1.15, lp: 350, vr: 0, vd: 0, vol: 1.05 },
  vortex: { f0: 58, k: 55, h2: 2.0, w2: "sawtooth", g: [0.42, 0.14, 0.2, 0.06], wh: 0.24, hw: 5.2, inv: 1.45, lp: 750, vr: 0, vd: 0, vol: 1.2 },
  zenit: { f0: 52, k: 50, h2: 1.5, w2: "triangle", g: [0.45, 0.26, 0.24, 0.03], wh: 0.14, hw: 6.4, inv: 1.3, lp: 600, vr: 0, vd: 0, vol: 1.15 },
  tempesta: { f0: 50, k: 54, h2: 3.01, w2: "square", g: [0.4, 0.1, 0.18, 0.05], wh: 0.3, hw: 13, inv: 1.3, lp: 700, vr: 38, vd: 2, vol: 1.2 },
  nova: { f0: 56, k: 52, h2: 1.5, w2: "triangle", g: [0.44, 0.24, 0.22, 0.03], wh: 0.2, hw: 6.8, inv: 1.4, lp: 680, vr: 0, vd: 0, vol: 1.15 },
  venturi: { f0: 60, k: 50, h2: 2.0, w2: "triangle", g: [0.42, 0.2, 0.2, 0.04], wh: 0.22, hw: 7.4, inv: 1.35, lp: 640, vr: 0, vd: 0, vol: 1.15 },
  arco: { f0: 38, k: 44, h2: 1.5, w2: "sawtooth", g: [0.5, 0.22, 0.28, 0.05], wh: 0.1, hw: 6, inv: 1.2, lp: 380, vr: 0, vd: 0, vol: 1.2 },
  jarl: { f0: 54, k: 58, h2: 2.0, w2: "sawtooth", g: [0.4, 0.12, 0.2, 0.07], wh: 0.28, hw: 9, inv: 1.45, lp: 820, vr: 0, vd: 0, vol: 1.2 },
  freccia: { f0: 48, k: 46, h2: 1.5, w2: "triangle", g: [0.48, 0.28, 0.22, 0.02], wh: 0.1, hw: 5.6, inv: 1.25, lp: 520, vr: 0, vd: 0, vol: 1.1 },
  torpedo: { f0: 16, k: 13, h2: 2.0, w2: "sawtooth", g: [0.4, 0.1, 0.35, 0.32], wh: 0, hw: 4, inv: 0, lp: -500, vr: 9, vd: 7, vol: 1.1 }
};
/* Eigener Klang je Modell (Wunsch Iskender 2026-12-27): w2r/w2g zweiter Motor- oder Getriebeton, av Fussgänger-Warnton bis 25 km/h [Ton1, Ton2, Stärke],
   bei Verbrennern ex Auspuff, tb Turbo, pop Fehlzündungen, lb Helligkeit, gk geradverzahntes Renngetriebe (Heulen nach Tempo) */
const VOXM = {
  city: { pp: 1.45, pg: 0.07, wh: 0.09, hw: 11.2, w2r: 1.5, w2g: 0.03, av: [523, 784, 0.05], vol: 0.8, lp: 450 },
  suv: { pp: 0.78, pg: 0.15, wh: 0.06, hw: 4.2, w2r: 0.5, w2g: 0.05, av: [220, 277, 0.06], g: [0.62, 0.1, 0.5, 0.16], vol: 1.15 },
  erally: { pp: 1.12, pg: 0.1, wh: 0.24, hw: 7.3, w2r: 1.37, w2g: 0.13, av: [392, 392, 0], inv: 1.5, vol: 1.05 },
  vortex: { pp: 1.2, pg: 0.13, wh: 0.22, hw: 5.2, w2r: 1.5, w2g: 0.15, av: [330, 494, 0.04] },
  zenit: { pp: 0.92, pg: 0.17, wh: 0.15, hw: 6.4, w2r: 1.19, w2g: 0.04, av: [349, 523, 0.045], inv: 0.7, vol: 1.0 },
  nova: { pp: 1.0, pg: 0.15, wh: 0.2, hw: 6.8, w2r: 1.26, w2g: 0.17, av: [440, 554, 0.045], inv: 1.6 },
  venturi: { pp: 1.3, pg: 0.12, wh: 0.27, hw: 9.4, w2r: 1.41, w2g: 0.12, av: [494, 740, 0.04], lp: 1100 },
  "i-b4": { ex: 0.62, vr: 11, vd: 7, pop: 1.6, tb: 1.2, lb: -250 },
  "i-wrc": { ex: 0.55, pop: 2.6, tb: 1.6, gk: 21, wh: 0.1, lb: 150 },
  "i-wedge": { ex: 0.5, w2: "square", lb: 0, pop: 0.8 },
  "s-saetta": { ex: 0.38, lb: 900, g: [0.4, 0.42, 0.08, 0.02], pop: 1.2 },
  "s-gtnord": { ex: 0.72, lb: -650, vr: 8, vd: 6, pop: 1.4 },
  "s-kaze": { ex: 0.3, tb: 2, lb: -100, pop: 0.6 },
  "h-tempesta": { ex: 0.24, lb: 1200, pop: 0.7 },
  "h-arco": { ex: 0.4, tb: 2.4, lb: -350, pop: 0.5 },
  "h-jarl": { ex: 0.58, lb: 700, w2: "sawtooth", tb: 1.4, pop: 2 },
  "h-freccia": { ex: 0.45, lb: 400, wh: 0.09, gk: 30, pop: 1 }
};
const VOX_REAL = { suv: "suv", suvc: "city", hatch: "city", wagon: "kamm", sedan: "velo", hyper: "hyper" };
const ICEV = { 4: { g: [0.5, 0.26, 0.1, 0.06], w2: "sawtooth", h2: 2, vol: 1.5, vr: 0, vd: 0, ex: 0.5 }, 6: { g: [0.48, 0.3, 0.14, 0.05], w2: "square", h2: 2, vol: 1.5, vr: 0, vd: 0, ex: 0.45 }, 8: { g: [0.42, 0.18, 0.36, 0.16], w2: "sawtooth", h2: 2, vol: 1.6, vr: 7, vd: 5, ex: 0.6 },
  10: { g: [0.44, 0.38, 0.06, 0.02], w2: "sawtooth", h2: 2, vol: 1.45, vr: 0, vd: 0, ex: 0.35 }, 12: { g: [0.46, 0.36, 0.04, 0.02], w2: "triangle", h2: 2, vol: 1.45, vr: 0, vd: 0, ex: 0.28 }, 16: { g: [0.55, 0.22, 0.26, 0.12], w2: "sawtooth", h2: 1.5, vol: 1.6, vr: 0, vd: 0, ex: 0.5 } };
function carVoice(c) {
  if (c.eng) { const E = c.eng, b = ICEV[E.cyl] || ICEV[8]; return Object.assign({ ice: 1, f0: 0, k: 0, wh: 0, hw: 1, inv: 0, lp: 0 }, b, E.burble ? { vr: 8, vd: 6 } : {}, VOXM[c.id] || {}); }
  let v = VOX[c.shape] || VOX[VOX_REAL[c.shape]] || VOX.city; if (!c.real && VOXM[c.shape]) v = Object.assign({}, v, VOXM[c.shape]);
  if (c.real || !VOX[c.shape]) { const h = vhash(c.vid || c.id), j = (i) => (VR(h, i) - 0.5); v = Object.assign({}, v, { f0: v.f0 * (1 + 0.3 * j(1)), k: v.k * (1 + 0.3 * j(2)), h2: [2.02, 1.5, 2.5, 3.0, 1.25][h % 5], wh: Math.max(0.04, v.wh + 0.14 * j(3)), hw: 5 + 7 * VR(h, 4), lp: v.lp + 500 * j(5), w2r: [1.26, 1.5, 1.19, 1.33, 0.75][(h >> 3) % 5], w2g: 0.02 + 0.1 * VR(h, 6), pp: 0.8 + 0.6 * VR(h, 7), pg: 0.08 + 0.08 * VR(h, 8), av: [262 * Math.pow(2, (h % 12) / 12), 262 * Math.pow(2, ((h % 12) + [4, 7, 3][h % 3]) / 12), 0.045] }); }
  return v;
}
function applyVoice() {
  if (!snd) return; const v = carVoice(car); snd.vox = v;
  try { snd.m2.o.type = v.w2; } catch (e) {}
  snd.m1.g.gain.value = v.g[0]; snd.m2.g.gain.value = v.g[1]; snd.m3.g.gain.value = v.g[2]; snd.m4.g.gain.value = v.g[3];
  if (snd.vib) { snd.vib.frequency.value = v.vr || 1; snd.vibG.gain.value = v.vd; }
}
let paused = false;
/* ---------- Pause und zurück zum Menü während der Fahrt ---------- */
const pauseBtn = document.createElement("button"); pauseBtn.type = "button"; pauseBtn.className = "pz"; pauseBtn.textContent = "❚❚"; pauseBtn.setAttribute("aria-label", "Pause und Menü"); pauseBtn.title = "Pause (Esc oder P)"; stage.appendChild(pauseBtn);
const pauseEl = document.createElement("div"); pauseEl.className = "pzm"; pauseEl.hidden = true;
pauseEl.innerHTML = '<div><h2>Pause</h2><button type="button" class="btn" data-pz="go">▶ Weiterfahren</button><button type="button" class="btn ghost" data-pz="again">↻ Neu starten</button><button type="button" class="btn ghost" data-pz="menu">☰ Zurück zum Menü</button></div>';
stage.appendChild(pauseEl);
(function pzCss() { const st = document.createElement("style"); st.textContent = ".pz{position:absolute;z-index:6;top:calc(3% + 4.4em);right:2%;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(8,14,20,.6);color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center;font-size:20px;font-weight:800;line-height:1}.racing .pz{display:flex}.kfull.racing .pz{top:calc(env(safe-area-inset-top) + 10px);right:auto;left:calc(env(safe-area-inset-left) + 50% - 22px)}" +
  ".pzm{position:absolute;inset:0;z-index:7;display:grid;place-items:center;background:rgba(6,10,14,.62);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}.pzm[hidden]{display:none}.pzm>div{display:grid;gap:10px;min-width:230px;text-align:center}.pzm h2{margin:0 0 6px;color:#fff}.pzm .btn{justify-content:center}.pzm .btn.ghost{color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.5)}" +
  "@media (max-width:600px){.pz{top:calc(3% + 3.6em)}}"; document.head.appendChild(st); })();
function setPause(on) {
  if (on && state !== "run" && state !== "count") return;
  paused = on; pauseEl.hidden = !on; for (const k in keys) keys[k] = false; for (const k in touch) touch[k] = 0;
  try { if (AC) on ? AC.suspend() : AC.resume(); } catch (e) {}
  if (!on) last = performance.now();
}
function toMenu() {
  paused = false; pauseEl.hidden = true; try { if (AC) AC.resume(); } catch (e) {}
  state = "menu"; racingClass(); freeDrive(); rebuildPlayer(); resetRace(); panel.hidden = false;
  showPanel("Bereit für den Pass?", "Wähle ein Auto, starte eine Karriere-Prüfung unten oder fahr frei über den Pass.", false);
  openShow(prof.sel);
}
pauseBtn.addEventListener("click", (e) => { e.stopPropagation(); setPause(!paused); });
pauseEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const a = b.dataset.pz;
  if (a === "go") setPause(false); else if (a === "again") { setPause(false); state = "end"; start(); } else if (a === "menu") toMenu(); });
addEventListener("keydown", (e) => { if ((e.code === "Escape" || e.code === "KeyP") && (state === "run" || state === "count")) { e.preventDefault(); setPause(!paused); } });
document.addEventListener("visibilitychange", () => { if (document.hidden && state === "run" && !paused) setPause(true); });

/* ---------- Stimmung wählen: unter dem Spiel, in der Pause und mit Taste L ---------- */
const moodBtns = () => Object.keys(MOODS).map((k) => '<button type="button" class="mdb' + (k === mood ? " on" : "") + '" data-mood="' + k + '" aria-pressed="' + (k === mood) + '">' + MOODS[k].n + "</button>").join("");
const moodEls = [];
function pickMood(k) { if (!MOODS[k]) return; if (k !== mood) applyMood(k); try { localStorage.setItem("evc24-mood", k); } catch (e) {} moodEls.forEach((e) => { e.innerHTML = moodBtns(); }); say(MOODS[k].n); if (paused && state === "run") { updateCamera(0); draw(scene, camera); } }
{
  const st = document.createElement("style"); st.textContent = ".moods{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.mdb{font:600 14px system-ui,-apple-system,sans-serif;padding:10px 14px;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--text);cursor:pointer}.mdb.on{border-color:#2BB3C0;box-shadow:0 0 0 2px rgba(43,179,192,.35)}.moodsec{margin-top:18px;border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--panel)}.moodsec h2{margin:0 0 10px;font-size:18px}" +
    ".pzm .moods{display:grid;grid-template-columns:1fr 1fr;max-width:330px}.pzm .mdb{color:#fff;background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.4);padding:8px 10px}.pzm .mdb.on{background:#2bb3c0;color:#06222a}@media (max-height:460px){.pzm>div{gap:6px}.pzm h2{display:none}.pzm .moods{grid-template-columns:repeat(4,auto);max-width:none}}"; st.textContent += ".pzm{overflow-y:auto;place-items:safe center!important;padding:8px 0}.stage:not(.kfull) .pzm>div{gap:6px}.stage:not(.kfull) .pzm h2{display:none}.stage:not(.kfull) .pzm .btn{padding:7px 12px;min-height:38px}.stage:not(.kfull) .pzm .mdb{min-height:38px;padding:4px 8px;font-size:13px}"; document.head.appendChild(st);
  const hook = (e) => { moodEls.push(e); e.innerHTML = moodBtns(); e.addEventListener("click", (v) => { const b = v.target.closest("[data-mood]"); if (b) { v.stopPropagation(); pickMood(b.dataset.mood); } }); };
  if (gEl) { const s = document.createElement("section"); s.className = "moodsec"; s.innerHTML = '<h2>Wetter und Licht auf der Strecke</h2><div class="moods"></div>'; gEl.parentNode.insertBefore(s, gEl.nextSibling); hook(s.lastChild); } // unter der Garage, damit die Autowahl direkt unter dem Spielfeld steht
  const p = document.createElement("div"); p.className = "moods"; pauseEl.firstChild.appendChild(p); hook(p);
  addEventListener("keydown", (e) => { if (e.code === "KeyL" && !e.repeat && state !== "show") { const K2 = Object.keys(MOODS); pickMood(K2[(K2.indexOf(mood) + 1) % 4]); } });
}
mirHide.push(terrainObj, road, rain, skMesh, lampCone, beam, posts); applyMood(mood);
rebuildPlayer(); spawnAI(); garage(); career();
const ab = $("aid"); if (ab) { ab.style.opacity = [1, 0.75, 0.45][aidLvl]; ab.addEventListener("click", nextAid); }
if (state === "menu") openShow(prof.sel); // sofort in den Ausstellungsraum: kein erstes Bild der ganzen Strecke, das beim Laden Sekunden für Shader kostet
// Strecken-Shader im Hintergrund vorbereiten, während das Menü schon läuft – dann startet die Fahrt ohne Hänger
let warmed = false; // einmal unsichtbar in ein winziges Bild zeichnen: Shader, Geometrie und Texturen der Strecke liegen dann schon auf der Grafikkarte
Promise.all([cmGet("hatch"), cmGet("suv")]).catch(() => {}).then(() => new Promise((ok) => setTimeout(ok, 2000))).then(function warm() { if (warmed) return; if (state !== "show" && state !== "menu") return; if (paused || CMPEND.length) { setTimeout(warm, 1500); return; } warmed = true; renderer.shadowMap.needsUpdate = true;
  try { const rt = new THREE.WebGLRenderTarget(64, 64), tv = treeCells.map((o) => o.m.visible), p0 = camera.position.clone(), q0 = camera.quaternion.clone();
    const ov = [playerObj, ...AI.map((x) => x.obj)].filter(Boolean), vv = ov.map((o) => o.visible); ov.forEach((o) => { o.visible = true; }); treeCells.forEach((o) => { o.m.visible = true; }); camera.position.copy(worldAt(sA, 0, 3)); camera.lookAt(worldAt(sA + 40, 0, 1)); camera.updateMatrixWorld();
    { const hid = []; scene.traverse((o) => { if (!o.visible && !o.isLight) { hid.push(o); o.visible = true; } }); try { renderer.compile(scene, camera); } catch (e) {} hid.forEach((o) => { o.visible = false; }); } // auch gerade Unsichtbares (Flammen, Leuchten, Cockpit) vorbereiten
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); rt.dispose();
    treeCells.forEach((o, i) => { o.m.visible = tv[i]; }); ov.forEach((o, i) => { o.visible = vv[i]; }); camera.position.copy(p0); camera.quaternion.copy(q0); } catch (e) {} });
panel.querySelector("p").textContent = "Wähle unten in der Garage dein Auto und tune es mit Bodykit, Heckflügel und mehr Leistung. Pfeiltasten oder WASD, C wechselt die Kamera, L Wetter und Licht, M schaltet den Ton, N die Musik.";
stage.classList.add("r3d");
let last = performance.now();
function loop(now) {
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  cmFlush();
  if (paused) { requestAnimationFrame(loop); return; }
  perf(dt);
  if (state === "show") { showTick(dt); if (mus) musicTick(); draw(showScene, showCam); lateFree(); requestAnimationFrame(loop); return; }
  if (state === "count") { count -= dt; if (count <= -0.5) { state = "run"; t = 0; } }
  if (state === "run") { const n = Math.ceil(dt / (1 / 240)), h = dt / n; for (let i = 0; i < n && state === "run"; i++) step(h); t += dt; aiStep(dt); soundTick(1); }
  else { aiStep(state === "count" ? 0 : dt * 0.6); soundTick(0); }
  if (shake > 0) shake = Math.max(0, shake - dt * 2.2);
  if (msgT > 0) { msgT -= dt; if (msgT <= 0 && H.msg) H.msg.classList.remove("on"); }
  { const E = car.eng, sh = E && state !== "show" ? (P.v < 3 ? 0.0028 : 0.0009) * (E.cyl <= 4 ? 1.4 : E.cyl >= 12 ? 0.5 : 1) : 0; // Verbrenner zittert im Leerlauf leicht
    placeCar(playerObj, P.s, P.d, P.psi, P.roll + (Math.random() - 0.5) * sh * 0.6, P.pitch, (P.heave || 0) + (Math.random() - 0.5) * sh); }
  if (!playerObj.userData.fl) { const L = []; playerObj.traverse((o) => { if (o.userData && o.userData.flame) L.push(o); }); playerObj.userData.fl = L; }
  { const E = car.eng, L = playerObj.userData.fl; // Fehlzündungen: kurze Flammen aus dem Auspuff beim Gaswegnehmen und Hochschalten
    if (E && state === "run") { const rx = (P.rpm || 0) / E.red; if (P.shUp > 0 && rx > 0.5) P.fireT = 0.07; else if (P.load <= 0 && rx > 0.5 && Math.random() < dt * 3 * rx) P.fireT = 0.04 + Math.random() * 0.05; }
    P.fireT = Math.max(0, (P.fireT || 0) - dt); for (const o of L) { o.visible = P.fireT > 0; if (o.visible) { const k = 0.6 + Math.random() * 0.7; o.scale.set(k, 0.7 + Math.random() * 0.8, k); o.material.color.setHSL(0.06 + Math.random() * 0.05, 1, 0.55); } } }
  { const ud = playerObj.userData; // Federung je Rad: das Rad im Kies oder an der Kante federt einzeln ein und aus
    if (!ud.piv) { ud.piv = []; for (const w of ud.wheels) { let o = w; while (o.parent && o.parent !== playerObj) o = o.parent; if (o.parent === playerObj && !ud.piv.includes(o)) { ud.piv.push(o); o.userData.py0 = o.position.y; } } }
    if (ud.piv.length && state === "run") { const out = Math.abs(P.d) > HW - 0.55, kb = (P.kerbT = Math.max(0, (P.kerbT || 0) - dt)) > 0, f = frame(P.s), rr = rightOf(f.th), v = new THREE.Vector3(), c = playerObj.position, a = Math.min(1, P.v / 18);
      for (const o of ud.piv) { v.copy(o.position); playerObj.localToWorld(v); const side = Math.sign((v.x - c.x) * rr[0] + (v.z - c.z) * rr[1]), hit = side === Math.sign(P.d) && (out || kb);
        o.position.y = o.userData.py0 + (hit ? (out ? Math.random() * 0.022 : 0.03 * P.kerbT / 0.18) * a : 0); } } else for (const o of ud.piv) o.position.y = o.userData.py0; }
  const ud = playerObj.userData; ud.wheels.forEach((w) => { w.rotation.x += P.vx * dt / ud.r; }); ud.steer.forEach((p) => { p.rotation.y = -P.delta; });
  const braking = (keys.ArrowDown || keys.KeyS || touch.brake) && state === "run"; ud.tail.emissiveIntensity = braking ? 7 : MOODS[mood].wet ? 3.2 : 1.6;
  bolts.forEach((b) => { if (!b.got) { const p = worldAt(b.s, b.d, 1.2 + Math.sin(now / 300 + b.s) * 0.15); b.g.position.copy(p); b.g.children[0].rotation.y = now / 500; } });
  fxTick(dt); updateCamera(dt); hudTick();
  draw(scene, camera); lateFree();
  requestAnimationFrame(loop);
}
/* Nachbearbeitung wie bei einer Kinokamera: Leuchten heller Lichter, Lichtstrahlen, Tempo-Unschärfe am Rand, Farbabstimmung, Vignette, Filmkorn.
   Läuft auch auf dem Handy in einer schlanken Fassung; wird das Bild zu langsam, schaltet perf() stufenweise zurück. */
var FX = null; const sunP = new THREE.Vector3();
function makeFX() {
  try {
    const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: TOUCH ? 2 : 4 });
    const comp = new EffectComposer(renderer, rt), rp = new RenderPass(scene, camera); comp.addPass(rp);
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.6, 0.92); comp.addPass(bloom);
    if (TOUCH) { const ss = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => ss(w / 1.4, h / 1.4); }
    const lens = new ShaderPass(new THREE.ShaderMaterial({ toneMapped: false, uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: 0.5 }, uT: { value: 0 }, uV: { value: 0.32 }, uBl: { value: 0 }, uSat: { value: 1 }, uCon: { value: 1 }, uLift: { value: V3(0, 0, 0) }, uGain: { value: V3(1, 1, 1) }, uSun: { value: V3(0, 0, 0) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uV, uBl, uSat, uCon; uniform vec3 uLift, uGain, uSun; varying vec2 vUv;
        #include <tonemapping_pars_fragment>
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ vec2 d = vUv - 0.5; float r2 = dot(d, d), j = h(vUv * 917.0 + uT); vec3 c = texture2D(tDiffuse, vUv).rgb;
          float bl = uBl * smoothstep(0.07, 0.42, r2); if (bl > 0.001) { for (int i = 1; i < 6; i++) c += texture2D(tDiffuse, vUv - d * bl * (float(i) - j) * 0.2).rgb; c /= 6.0; }
          #ifdef RAYS
          if (uSun.z > 0.0) { vec2 sd = (uSun.xy - vUv) / 16.0; vec2 p = vUv + sd * j; float a = 0.0, w = 1.0; for (int i = 0; i < 16; i++) { vec3 q = texture2D(tDiffuse, clamp(p, 0.0, 1.0)).rgb; a += smoothstep(1.2, 3.5, dot(q, vec3(0.33))) * w; p += sd; w *= 0.95; } c += vec3(1.0, 0.72, 0.42) * a / 16.0 * uSun.z * 3.0 * exp(-length(uSun.xy - vUv) * 1.6); }
          #endif
          c = ACESFilmicToneMapping(max(c, 0.0)); c = linearToOutputTexel(vec4(c, 1.0)).rgb;
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat); c = c * uGain + uLift * (1.0 - c) * (1.0 - l); c = (c - 0.36) * uCon + 0.36;
          c *= 1.0 - uV * r2 * 1.5; c += (j - 0.5) * 0.022; gl_FragColor = vec4(c, 1.0); }` }));
    if (Q >= 3) lens.material.defines.RAYS = 1;
    comp.addPass(lens);
    return { comp, rp, lens, bloom };
  } catch (e) { return null; }
}
function draw(sc, cam) {
  const race = sc === scene, g = race ? GR : GR_SHOW;
  if (race) { treeLOD(cam.position); for (const a of AI) if (a.obj) { const d = a.obj.position.distanceTo(cam.position); a.obj.visible = d < 420; if (a.obj.userData.gl) for (const g2 of a.obj.userData.gl) g2.visible = d > 8; } kinoTick(cam); if (Q >= 2 && KU.uWet.value > 0) { if (mirCount++ > 0) mirror(cam); } else KU.uHasR.value = 0; }
  KU.uDrops.value = race && Q >= 2 ? KU.uWet.value : 0; renderer.toneMappingExposure = g.exp;
  if (Q >= 1 && !FX) { FX = makeFX(); if (!FX) Q = 0; fxSize(); }
  if (Q >= 1 && FX) {
    const u = FX.lens.uniforms; FX.rp.scene = sc; FX.rp.camera = cam; FX.bloom.strength = g.bloom; FX.bloom.threshold = g.th; FX.bloom.enabled = Q >= 1;
    u.uT.value = (u.uT.value + 0.37) % 100; u.toneMappingExposure.value = g.exp; u.uV.value = g.vig; u.uSat.value = g.sat; u.uCon.value = g.con; u.uLift.value.fromArray(g.lift); u.uGain.value.fromArray(g.gain);
    u.uBl.value = race && Q >= 2 && state === "run" && camMode !== 3 ? smooth(22, 75, P.vx) * 0.13 : 0;
    u.uSun.value.z = 0; if (race && g.rays && Q >= 3) { sunP.copy(cam.position).addScaledVector(sunDir, 1000).project(cam); if (sunP.z < 1 && Math.abs(sunP.x) < 1.6 && Math.abs(sunP.y) < 1.6) u.uSun.value.set(sunP.x * 0.5 + 0.5, sunP.y * 0.5 + 0.5, g.rays); }
    FX.comp.render();
  } else renderer.render(sc, cam);
}
function fxSize() { if (!FX) return; const v = renderer.getSize(new THREE.Vector2()); FX.comp.setPixelRatio(renderer.getPixelRatio()); FX.comp.setSize(v.x, v.y); }
requestAnimationFrame(loop);
let AUTO_DIGITAL = false;
function autopilot() {
  const L = Math.max(7, P.vx * 0.75), f = frame(P.s + L * 0.6);
  let vs = 1e9; const mu = car.grip * 0.88;
  for (let k = 0; k < 160; k += 4) { const kk = Math.abs(frame(P.s + k).k) + 1e-4, vc = Math.sqrt(mu * G / kk); vs = Math.min(vs, Math.sqrt(vc * vc + 2 * 7.5 * Math.max(0, k - P.vx * 0.3))); }
  const psiDes = Math.atan((LANE - P.d + f.k * L * L / 2) / L) + f.k * 0;
  const err = psiDes - P.psi - P.beta * 0;
  INP.steer = AUTO_DIGITAL ? (err > 0.03 ? 1 : err < -0.03 ? -1 : 0) : Math.max(-1, Math.min(1, err * 3.2));
  keys.ArrowUp = P.vx < vs - 0.5; keys.ArrowDown = P.vx > vs + 1;
}
window.__rallye = { get state() { return state; }, camera, get AI() { return AI; }, step, get RAIL() { return RAIL; }, get P() { return P; }, get t() { return t; }, len: S_END, start, renderer, scene, roadTex,
  dbg: {
    mood(m) { pickMood(m); }, q(v) { if (v !== undefined) Q = v; return Q; }, shot() { placeCar(playerObj, P.s, P.d, P.psi, P.roll, P.pitch); updateCamera(0.016); draw(scene, camera); draw(scene, camera); return cv.toDataURL("image/jpeg", 0.9); },
    sim(sec, auto = true) { paused = true; if (state === "count") { state = "run"; } const n = Math.round(sec * 240); for (let i = 0; i < n && state === "run"; i++) { if (auto && i % 2 === 0) autopilot(); step(1 / 240); t += 1 / 240; if (i % 24 === 0) aiStep(0.1); } return { s: +P.s.toFixed(1), v: +(P.v * 3.6).toFixed(1), bat: +P.bat.toFixed(1), d: +P.d.toFixed(2), psi: +P.psi.toFixed(3), beta: +P.beta.toFixed(3), slip: +P.slip.toFixed(2), t: +t.toFixed(2), state }; },
    frame(cm) { if (cm !== undefined) camMode = cm; placeCar(playerObj, P.s, P.d, P.psi, P.roll, P.pitch); seedCam = true; updateCamera(0.016); hudTick(); draw(scene, camera); },
    cfov(v) { camFov = v; }, pause(v) { paused = v; }, vox() { return snd && { wh: +snd.wh.g.gain.value.toFixed(3), whf: snd.wh.o.frequency.value | 0, w2: +snd.wh2.g.gain.value.toFixed(3), w2f: snd.wh2.o.frequency.value | 0, av: +snd.av1.g.gain.value.toFixed(3), lp: snd.mlp.frequency.value | 0, w2g: snd.vox.w2g, id: car.id, st: state }; }, digital(v) { AUTO_DIGITAL = v; }, sndTest() { initSound(); state = "run"; P.vx = 20; P.load = 1; P.slip = 0.8; P.surf = 0.7; P.hit = 0.5; soundTick(1); return !!snd; }, keys, look(s, d, h, s2, back) { const p = worldAt(s, d, h), t2 = worldAt(s2, 0, 1); camera.position.copy(p); camera.lookAt(t2); camera.fov = 60; camera.updateProjectionMatrix(); renderer.render(scene, camera); }, setP(s, d) { P.s = s; P.d = d; P.psi = 0; }, k() { return +frame(P.s).k.toFixed(4); }, orbit(v) { orbit = v; }, obj() { return playerObj; }, show(id) { openShow(id); showTick(0.016); renderer.render(showScene, showCam); }, showYaw(y, z) { SH.yaw = y; if (z) SH.zoom = z; SH.idle = 0; showTick(0); renderer.render(showScene, showCam); }, THREE_V: THREE.Vector3, menuFrame() { placeCar(playerObj, P.s, P.d, P.psi, 0, 0); seedCam = true; updateCamera(0); hudTick(); renderer.render(scene, camera); }
  } };

function fallback2d() {
  stage.classList.add("r2d");
  const s = document.createElement("script"); s.src = "/assets/game.js"; document.body.appendChild(s);
}
