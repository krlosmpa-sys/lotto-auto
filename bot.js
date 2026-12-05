const fs = require('fs');
const URL_LDH = ["https://", "https://loteriadehoy.com", "animalito/", "lottoactivo/", "resultados/"].join("");
const URL_LV = ["https://", "https://lotoven.com", "animalito/", "lottoactivo/", "resultados/"].join("");
const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function obtenerPizarraHoy() {
  for (const url of [URL_LDH, URL_LV]) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) continue;
      const html = (await res.text()).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const regex = /\b(00|[0-9]|[1-2][0-9]|3[0-6])\s+(delfin|ballena|carnero|toro|ciempies|alacran|leon|rana|perico|raton|aguila|tigre|gato|caballo|mono|paloma|zorro|oso|pavo|burro|chivo|cochino|gallo|camello|cebra|iguana|gallina|vaca|perro|zamuro|elefante|caiman|lapa|ardilla|pescado|venado|jirafa|culebra)\b/g;
      const matches = [...html.matchAll(regex)];
      if (matches.length > 0) {
        // Tomar hasta los ultimos 12 sorteos del bloque de Lotto Activo en orden cronologico
        const bloque = matches.slice(0, 12).map(m => mapa[m[2]]).reverse();
        return bloque;
      }
    } catch (e) {}
  }
  return [];
}

async function correr() {
  let db = JSON.parse(fs.readFileSync('datos.json', 'utf8'));
  const sorteosHoy = await obtenerPizarraHoy();
  if (sorteosHoy.length > 0) {
    const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
    db.pizarraHoy = sorteosHoy.map((num, idx) => ({ hora: horas[idx] || "07:00 PM", num: num }));
    const ultimoNuevo = sorteosHoy[sorteosHoy.length - 1];
    if (ultimoNuevo !== db.historial[db.historial.length - 1]) {
      db.historial.push(ultimoNuevo);
    }
    console.log("Pizarra actualizada con", sorteosHoy.length, "sorteos. Ultimo:", ultimoNuevo);
  }
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
