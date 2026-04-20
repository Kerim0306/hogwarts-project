const container = document.getElementById("container");

let students = [];
let myStudents = JSON.parse(localStorage.getItem("myStudents")) || [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

let currentFilter = "all"; 


// fetch elever
async function getStudents() {
  try {
    const res = await fetch("https://hp-api.onrender.com/api/characters/students");
    const data = await res.json();
    return data;
  } catch (err) {
    console.log("Feil:", err);
  }
}


// lage kort
function makeCard(student) {
  const div = document.createElement("div");
  div.classList.add("card");

  let age = "Ukjent";
  if (student.yearOfBirth) {
    age = new Date().getFullYear() - student.yearOfBirth;
  }

  // hus farger
  if (student.house === "Gryffindor") div.style.backgroundColor = "darkred";
  else if (student.house === "Slytherin") div.style.backgroundColor = "darkgreen";
  else if (student.house === "Ravenclaw") div.style.backgroundColor = "darkblue";
  else if (student.house === "Hufflepuff") div.style.backgroundColor = "goldenrod";

  div.innerHTML = `
    <img src="${student.image}" onerror="this.src='https://via.placeholder.com/200'">

    <h3>${student.name}</h3>
    <p>${student.house}</p>
    <p>Alder: ${age}</p>

    <button onclick="addFavorite('${student.name}')">Lagre</button>
    <button onclick="deleteStudent('${student.name}')">Slett</button>
    <button onclick="editStudent('${student.name}')">Rediger</button>
  `;

  return div;
}


// vise elever
function showStudents(list) {
  container.innerHTML = "";
  list.forEach(student => {
    container.appendChild(makeCard(student));
  });
}


// start app
async function start() {
  const data = await getStudents();
  students = data;

  updateView();
  showFavorites();
}

start();


// update view
function updateView() {
  let all = students.concat(myStudents);

  if (currentFilter === "all") {
    showStudents(all);
  } else {
    const filtered = all.filter(s => s.house === currentFilter);
    showStudents(filtered);
  }
}


// filter
function filterHouse(house) {
  currentFilter = house;
  updateView();
}

function showAll() {
  currentFilter = "all";
  updateView();
}


// legg til elev
function addStudent(e) {
  if (e) e.preventDefault();

  const nameInput = document.getElementById("name");
  const ageInput = document.getElementById("age");
  const houseInput = document.getElementById("house");
  const wandInput = document.getElementById("wand");

  const name = nameInput.value.trim();
  const age = ageInput.value.trim();
  const house = houseInput.value.trim();
  const wand = wandInput.value.trim();

  if (name === "" || age === "" || house === "") {
    alert("Fyll inn alle feltene!");
    return;
  }

  const newStudent = {
    name: name,
    house: house,
    yearOfBirth: new Date().getFullYear() - Number(age),
    wand: { wood: wand },
    image: ""
  };

  myStudents.push(newStudent);
  localStorage.setItem("myStudents", JSON.stringify(myStudents));

  showAll();

  nameInput.value = "";
  ageInput.value = "";
  houseInput.value = "";
  wandInput.value = "";
}


// favoritter
function addFavorite(name) {
  if (favorites.length >= 3) {
    alert("Max 3 favoritter!");
    return;
  }

  const all = students.concat(myStudents);
  const student = all.find(s => s.name === name);

  if (favorites.find(f => f.name === name)) {
    alert("Allerede lagret!");
    return;
  }

  favorites.push(student);
  localStorage.setItem("favorites", JSON.stringify(favorites));

  showFavorites();
}

function showFavorites() {
  const favDiv = document.getElementById("favorites");
  favDiv.innerHTML = "";

  favorites.forEach(f => {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <p>${f.name}</p>
      <button onclick="removeFavorite('${f.name}')">Fjern</button>
    `;

    favDiv.appendChild(div);
  });
}

function removeFavorite(name) {
  favorites = favorites.filter(f => f.name !== name);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showFavorites();
}


// slett elev
function deleteStudent(name) {
  myStudents = myStudents.filter(s => s.name !== name);
  favorites = favorites.filter(f => f.name !== name);

  localStorage.setItem("myStudents", JSON.stringify(myStudents));
  localStorage.setItem("favorites", JSON.stringify(favorites));

  updateView();
  showFavorites();
}


// rediger elev
function editStudent(name) {
  const all = students.concat(myStudents);
  const student = all.find(s => s.name === name);

  const newName = prompt("Nytt navn:", student.name);
  const newHouse = prompt("Nytt hus:", student.house);
  const newAge = prompt("Ny alder:");

  if (newName) student.name = newName;
  if (newHouse) student.house = newHouse;
  if (newAge) student.yearOfBirth = new Date().getFullYear() - newAge;

  localStorage.setItem("myStudents", JSON.stringify(myStudents));

  updateView();
  showFavorites();
}


// BATTLE GAME


let fighter1, fighter2;

// hent spells
async function getSpells() {
  const res = await fetch("https://hp-api.onrender.com/api/spells");
  return await res.json();
}

// start kamp
function startBattle() {
  const all = students.concat(myStudents);

  if (all.length < 2) {
    alert("Trenger minst 2 karakterer!");
    return;
  }

  fighter1 = { ...all[Math.floor(Math.random() * all.length)] };
  fighter2 = { ...all[Math.floor(Math.random() * all.length)] };

  fighter1.hp = fighter1.hogwartsStaff ? 800 : 500;
  fighter2.hp = fighter2.hogwartsStaff ? 800 : 500;

  document.getElementById("log").innerText = "Kampen starter!";
  updateBattleUI();
}

// angrep
async function attackRound() {
  if (!fighter1 || !fighter2) {
    alert("Start kampen først!");
    return;
  }

  if (fighter1.hp <= 0 || fighter2.hp <= 0) return;

  const spells = await getSpells();
  const spell = spells[Math.floor(Math.random() * spells.length)];

  let damage = Math.floor(Math.random() * 40) + 10;

  // lærer bonus
  if (fighter1.hogwartsStaff) {
    damage *= 1.1;
  }

  // critical hit
  if (Math.random() < 0.2) {
    damage *= 2;
  }

  // low hp bonus
  if (fighter1.hp < 100) {
    damage += 20;
  }

  fighter2.hp -= Math.floor(damage);

  document.getElementById("log").innerText =
    `${fighter1.name} brukte ${spell.name} og gjorde ${Math.floor(damage)} damage`;

  // bytt tur
  [fighter1, fighter2] = [fighter2, fighter1];

  updateBattleUI();
}

// vis battle
function updateBattleUI() {
  const div = document.getElementById("battle");

  if (fighter1.hp <= 0 || fighter2.hp <= 0) {
    const winner = fighter1.hp > 0 ? fighter1.name : fighter2.name;
    div.innerHTML = `<h3>Vinner: ${winner}</h3>`;
    return;
  }

  div.innerHTML = `
    <div class="fighter">
      <h3>${fighter1.name}</h3>
      <p>HP: ${fighter1.hp}</p>
    </div>

    <div class="fighter">
      <h3>${fighter2.name}</h3>
      <p>HP: ${fighter2.hp}</p>
    </div>
  `;
}