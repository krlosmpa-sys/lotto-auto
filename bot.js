const fs = require('fs');
const URL_LOTO = ["https://", "https://lotoven.com", "animalito/", "lottoactivo/", "resultados/"].join("");
const URL_HIST = ["https://", "https://lotoven.com", "animalito/", "lottoactivo/", "historial/"].join("");
const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function leerPagina(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (!res.ok) return [];
    const html = (await res.text()).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // Buscar parejas exactas de numero + animal (ej. "15 zorro", "31 lapa")
    const regex = /\b(00|[0-9]|[1-2][0-9]|3[0-6])\s*[-–:]?\s*(delfin|ballena|carnero|toro|ciempies|alacran|leon|rana|perico|raton|aguila|tigre|gato|caballo|mono|paloma|zorro|oso|pavo|burro|chivo|cochino|gallo|camello|cebra|iguana|gallina|vaca|perro|zamuro|elefante|caiman|lapa|ardilla|pescado|venado|jirafa|culebra)\b/g;
    const enc = [...html.matchAll(regex)];
    return enc.map(m => mapa[m[2]]);
  } catch (e) { return []; }
}

async function correr() {
  let db = JSON.parse(fs.readFileSync('datos.json', 'utf8'));
  let lista = await leerPagina(URL_LOTO);
  if (lista.length < 2) lista = await leerPagina(URL_HIST);

  if (lista.length > 0) {
    // Los resultados en web vienen del mas nuevo arriba al mas viejo abajo -> los invertimos para orden cronologico
    const cronologico = lista.slice(0, 120).reverse();
    const hoy12 = cronologico.slice(-12);
    const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
    db.historial = cronologico;
    db.pizarraHoy = hoy12.map((num, i) => ({ hora: horas[i] || "07:00 PM", num: num }));
    db.ultimo = cronologico[cronologico.length - 1];
    console.log("Lotto Activo sincronizado. Ultimo:", db.ultimo);
  }
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
