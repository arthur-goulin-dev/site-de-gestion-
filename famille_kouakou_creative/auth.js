const defaultUsers = [
  { username: 'ARTHUR', password: 'arthur123', fullname: "Arthur Kouakou", email: "arthur@famillekouakou.ci" },
  { username: 'AUDE', password: 'aude123', fullname: "Aude Kouakou", email: "aude@famillekouakou.ci" },
  { username: 'ELIEZER', password: 'eliezr123', fullname: "Eliezer Kouakou", email: "eliezer@famillekouakou.ci" },
  { username: 'ROMARIC', password: 'romaric123', fullname: "Romaric Kouakou", email: "romaric@famillekouakou.ci" }
];

const form = document.getElementById('loginForm');

if (localStorage.getItem('connectedUser')) {
  window.location.href = "dashboard.html";
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  const u = document.getElementById('username').value.toUpperCase();
  const p = document.getElementById('password').value;
  const user = defaultUsers.find(user => user.username === u && user.password === p);
  if (user) {
    // Stocker uniquement l'username
    localStorage.setItem('connectedUser', JSON.stringify({
      username: user.username,
      fullname: user.fullname,
      email: user.email
    }));
    window.location.href = "dashboard.html";
  } else {
    alert('Nom d’utilisateur ou mot de passe incorrect.');
  }
});
