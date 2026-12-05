const fs = require('fs');
const URL_OFICIAL = ["https://", "https://lottoactivo.com"].join("");
const URL_LDH = ["https://", "https://loteriadehoy.com", "animalito/", "lottoactivo/", "resultados/"].join("");
const URL_LV = ["https://", "https://lotoven.com", "animalito/", "lottoactivo/", "resultados/"].join("");

const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function buscarEn(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (!res.ok) return [];
    const txt = (await res.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const nombres = Object.keys(mapa).join("|");
    // Buscar animalito seguido o precedido por hora (ej. "15 zorro 08:00 am" o "08:00 am 15 zorro")
    const regHora = new RegExp("(?:(00|[0-9]|[1-2][0-9]|3[0-6])\\s+(" + nombres + ")\\s+(0[89]|1[0-2]|0[1-7]):00\\s*[ap]m)|(?:(0[89]|1[0-2]|0[1-7]):00\\s*[ap]m\\s+(00|[0-9]|[1-2][0-9]|3[0-6])\\s+(" + nombres + "))", "g");
    const m = [...txt.matchAll(regHora)];
    if (m.length > 0) {
      return m.map(x => mapa[x[2] || x[6]]);
    }
  } catch (e) {}
  return [];
}

async function correr() {
  let db = { historial: ["31", "9"], pizarraHoy: [] };
  try { db = JSON.parse(fs.readFileSync('datos.json', 'utf8')); } catch (e) {}

  let lista = await buscarEn(URL_LDH);
  if (lista.length === 0) lista = await buscarEn(URL_LV);
  if (lista.length === 0) lista = await buscarEn(URL_OFICIAL);

  if (lista.length > 0) {
    const hoy = lista.slice(0, 12);
    const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
    db.pizarraHoy = hoy.map((num, i) => ({ hora: horas[i] || "07:00 PM", num: num }));
    const ult = hoy[hoy.length - 1];
    if (ult && ult !== db.historial[db.historial.length - 1]) db.historial.push(ult);
    console.log("Exito! Sorteos de hoy:", hoy.join(", "));
  }
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
