const PLANETS = [
  { id:"mercury", ka:"მერკური", en:"Mercury", w:"მერკური (პლანეტა)", a:["merkuri","mercury"], r:"2,439 km", g:"3.70 m/s²", m:0, c:"#9ca3af", d:"მზესთან ყველაზე ახლო კლდოვანი პლანეტა." },
  { id:"venus", ka:"ვენერა", en:"Venus", w:"ვენერა (პლანეტა)", a:["venera","venus"], r:"6,051 km", g:"8.87 m/s²", m:0, c:"#eab308", d:"ყველაზე ცხელი პლანეტა სქელი ღრუბლებით." },
  { id:"earth", ka:"დედამიწა", en:"Earth", w:"დედამიწა", a:["dedamiwa","earth","მიწა"], r:"6,371 km", g:"9.81 m/s²", m:1, c:"#38bdf8", d:"ჩვენი სახლი ოკეანეებითა და სიცოცხლით." },
  { id:"mars", ka:"მარსი", en:"Mars", w:"მარსი (პლანეტა)", a:["mars","წითელი"], r:"3,389 km", g:"3.72 m/s²", m:2, c:"#ef4444", d:"წითელი პლანეტა ვულკანებითა და კანიონებით." },
  { id:"jupiter", ka:"იუპიტერი", en:"Jupiter", w:"იუპიტერი (პლანეტა)", a:["iupiteri","jupiter"], r:"69,911 km", g:"24.79 m/s²", m:95, c:"#f59e0b", d:"უდიდესი გაზის გიგანტი." },
  { id:"saturn", ka:"სატურნი", en:"Saturn", w:"სატურნი (პლანეტა)", a:["saturni","saturn"], r:"58,232 km", g:"10.44 m/s²", m:146, c:"#fde047", d:"ცნობილია შთამბეჭდავი რგოლებით." },
  { id:"uranus", ka:"ურანი", en:"Uranus", w:"ურანი (პლანეტა)", a:["urani","uranus"], r:"25,362 km", g:"8.69 m/s²", m:28, c:"#22d3ee", d:"ყინულის გიგანტი." },
  { id:"neptune", ka:"ნეპტუნი", en:"Neptune", w:"ნეპტუნი (პლანეტა)", a:["neptuni","neptune"], r:"24,622 km", g:"11.15 m/s²", m:16, c:"#3b82f6", d:"მზისგან ყველაზე შორეული პლანეტა." }
];

const grid = document.getElementById("planetGrid");
const input = document.getElementById("searchInput");
const cache = new Map();

function svgFallback(label, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="#0b1224"/><circle cx="200" cy="120" r="70" fill="${color}"/><text x="200" y="218" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="18">${label}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

async function fetchWiki(title) {
  if (cache.has(title)) return cache.get(title);
  try {
    const res = await fetch("https://ka.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title));
    if (!res.ok) return null;
    const data = await res.json();
    cache.set(title, data);
    return data;
  } catch {
    return null;
  }
}

function renderGrid(list) {
  grid.innerHTML = "";
  for (const p of list) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<img class="card-img" src="${svgFallback(p.ka, p.color)}" alt="${p.ka}" /><strong>${p.ka}</strong><div class="muted">${p.en}</div>`;
    card.onclick = () => selectPlanet(p);
    grid.appendChild(card);

    fetchWiki(p.w).then((data) => {
      const img = card.querySelector("img");
      if (data?.thumbnail?.source && img) img.src = data.thumbnail.source;
    });
  }
}

async function selectPlanet(p) {
  const hero = document.getElementById("pImage");
  hero.src = svgFallback(p.ka, p.color);
  document.getElementById("pName").textContent = `${p.ka} (${p.en})`;
  document.getElementById("pSubtitle").textContent = "პლანეტის პროფილი";
  document.getElementById("pDesc").textContent = p.d;
  document.getElementById("pStats").innerHTML = `
    <div class="stat"><span class="muted">რადიუსი</span><div>${p.r}</div></div>
    <div class="stat"><span class="muted">გრავიტაცია</span><div>${p.g}</div></div>
    <div class="stat"><span class="muted">მთვარეები</span><div>${p.m}</div></div>
    <div class="stat"><span class="muted">სტატუსი</span><div>აქტიური</div></div>
  `;
  const wikiBox = document.getElementById("wikiBox");
  wikiBox.textContent = "იტვირთება...";
  const data = await fetchWiki(p.w);
  if (data?.originalimage?.source || data?.thumbnail?.source) {
    hero.src = data.originalimage?.source || data.thumbnail?.source;
  }
  wikiBox.innerHTML = data?.extract ? `<strong>Wikipedia:</strong> ${data.extract}` : "ლოკალური ბაზა (Wikipedia მიუწვდომელია).";
}

async function runSearch() {
  const q = input.value.trim().toLowerCase();
  if (!q) {
    renderGrid(PLANETS);
    selectPlanet(PLANETS[2]);
    return;
  }
  const found = PLANETS.filter((p) => [p.ka, p.en, ...p.a].some((x) => x.toLowerCase().includes(q)));
  if (found.length) {
    renderGrid(found);
    selectPlanet(found[0]);
    return;
  }
  renderGrid(PLANETS);
  document.getElementById("wikiBox").textContent = "ასეთი პლანეტა ვერ მოიძებნა.";
}

document.getElementById("searchBtn").onclick = runSearch;
document.getElementById("resetBtn").onclick = () => {
  input.value = "";
  renderGrid(PLANETS);
  selectPlanet(PLANETS[2]);
};
input.addEventListener("keydown", (e) => e.key === "Enter" && runSearch());

renderGrid(PLANETS);
selectPlanet(PLANETS[2]);