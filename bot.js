const fs = require('fs');
const URL_LDH = ["https://", "https://loteriadehoy.com", "animalito/", "lottoactivo/", "resultados/"].join("");
const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function correr() {
  let db = { historial: ["31", "9"], pizarraHoy: [] };
  try { db = JSON.parse(fs.readFileSync('datos.json', 'utf8')); } catch (e) {}

  try {
    const res = await fetch(URL_LDH, { headers: { "User-Agent": "Mozilla/5.0" } });
    const full = (await res.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // Saltar el menu superior y ubicarse directo en el bloque de Lotto Activo
    const pos = full.indexOf("resultados lotto activo");
    const bloque = pos !== -1 ? full.slice(pos, pos + 2500) : full;

    const regex = /\b(00|[0-9]|[1-2][0-9]|3[0-6])\s+(delfin|ballena|carnero|toro|ciempies|alacran|leon|rana|perico|raton|aguila|tigre|gato|caballo|mono|paloma|zorro|oso|pavo|burro|chivo|cochino|gallo|camello|cebra|iguana|gallina|vaca|perro|zamuro|elefante|caiman|lapa|ardilla|pescado|venado|jirafa|culebra)\b/g;
    const enc = [...bloque.matchAll(regex)];

    if (enc.length > 0) {
      const hoy = enc.slice(0, 12).map(m => mapa[m[2]]).reverse();
      const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
      db.pizarraHoy = hoy.map((num, i) => ({ hora: horas[i] || "07:00 PM", num: num }));
      const ult = hoy[hoy.length - 1];
      if (ult && ult !== db.historial[db.historial.length - 1]) db.historial.push(ult);
      console.log("Lotto Activo real detectado:", hoy.join(", "));
    }
  } catch (e) {}
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
