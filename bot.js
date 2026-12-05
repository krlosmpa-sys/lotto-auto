const fs = require('fs');
const URL_LV = ["https://", "https://lotoven.com", "animalito/", "lottoactivo/", "historial/"].join("");
const mapa = {"delfin":"0","ballena":"00","carnero":"1","toro":"2","ciempies":"3","alacran":"4","leon":"5","rana":"6","perico":"7","raton":"8","aguila":"9","tigre":"10","gato":"11","caballo":"12","mono":"13","paloma":"14","zorro":"15","oso":"16","pavo":"17","burro":"18","chivo":"19","cochino":"20","gallo":"21","camello":"22","cebra":"23","iguana":"24","gallina":"25","vaca":"26","perro":"27","zamuro":"28","elefante":"29","caiman":"30","lapa":"31","ardilla":"32","pescado":"33","venado":"34","jirafa":"35","culebra":"36"};

async function correr() {
  let db = JSON.parse(fs.readFileSync('datos.json', 'utf8'));
  try {
    const res = await fetch(URL_LV, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    const html = (await res.text()).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const regex = /\b(delfin|ballena|carnero|toro|ciempies|alacran|leon|rana|perico|raton|aguila|tigre|gato|caballo|mono|paloma|zorro|oso|pavo|burro|chivo|cochino|gallo|camello|cebra|iguana|gallina|vaca|perro|zamuro|elefante|caiman|lapa|ardilla|pescado|venado|jirafa|culebra)\b/g;
    const matches = html.match(regex);
    if (matches && matches.length >= 12) {
      const hoy12 = matches.slice(0, 12).map(n => mapa[n]).reverse();
      const horas = ["08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM","01:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM","07:00 PM"];
      db.pizarraHoy = hoy12.map((num, i) => ({ hora: horas[i], num: num }));
      db.historial = matches.slice(0, 100).map(n => mapa[n]).reverse();
      console.log("Cargados 100 sorteos reales y los 12 de hoy:", hoy12.join(", "));
    }
  } catch (e) {
    console.log("Error leyendo tabla:", e.message);
  }
  fs.writeFileSync('datos.json', JSON.stringify(db, null, 2));
}
correr();
