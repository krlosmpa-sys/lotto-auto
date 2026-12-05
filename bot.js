const fs = require('fs');
const URL_OFICIAL = ["https://", "https://lottoactivo.com"].join("");
const URL_RESPALDO = ["https://", "https://loteriadehoy.com", "animalito/", "lottoactivo/", "resultados/"].join("");

const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function buscarEn(url) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
    });
    if (!res.ok) return [];
    const txt = (await res.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const nombres = Object.keys(mapa).join("|");
    // Detecta "15 zorro" o "zorro 15"
    const reg1 = new RegExp("\\b(00|[0-9]|[1-2][0-9]|3[0-6])\\s*[-–:]?\\s*(" + nombres + ")\\b", "g");
    const m1 = [...txt.matchAll(reg1)];
    if (m1.length > 0) return m1.map(x => mapa[x[2]]);

    const reg2 = new RegExp("\\b(" + nombres + ")\\s*[-–:]?\\s*(00|[0-9]|[1-2][0-9]|3[0-6])\\b", "g");
    const m2 = [...txt.matchAll(reg2)];
    if (m2.length > 0) return m2.map(x => mapa[x[1]]);
  } catch (e) {}
  return [];
}

async function correr() {
  let db = { historial: ["31", "9"], pizarraHoy: [] };
  try { db = JSON.parse(fs.readFileSync('datos.json', 'utf8')); } catch (e) {}

  let lista = await buscarEn(URL_OFICIAL);
  let fuente = "OFICIAL (lottoactivo.com)";
  if (lista.length === 0) {
    lista = await buscarEn(URL_RESPALDO);
    fuente = "RESPALDO (loteriadehoy.com)";
  }

  if (lista.length > 0) {
    const hoy = lista.slice(0, 12).reverse();
    const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
    db.pizarraHoy = hoy.map((num, i) => ({ hora: horas[i] || "07:00 PM", num: num }));
    const ult = hoy[hoy.length - 1];
    if (ult && ult !== db.historial[db.historial.length - 1]) db.historial.push(ult);
    console.log("Exito desde", fuente, "-> Sorteos:", hoy.join(", "));
  } else {
    console.log("Sin resultados nuevos disponibles aun.");
  }
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
