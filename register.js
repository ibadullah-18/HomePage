const registerNameInput = document.getElementById("registerNameInput");
const registerLastInput = document.getElementById("registerLastInput");
const registerEmailInput = document.getElementById("registerEmailInput");
const registerPaswordInput = document.getElementById("registerPaswordInput");
const registerButton = document.getElementById("registerButton");

const registerUser = async () => {
  try {
    const res = await fetch("https://ilkinibadov.com/api/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        firstname: registerNameInput.value,
        lastname: registerLastInput.value,
        email: registerEmailInput.value,
        password: registerPaswordInput.value,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    console.log(data);
    
    if (res.ok) {
      window.location.href = "http://127.0.0.1:5500/Login.html";
    } else {
      alert(data.error);
    }
  } catch (error) {
    console.error(error);
  }
};

if (registerButton) {
  registerButton.addEventListener("click", registerUser);
}

// -------------------- Dark Mode ---------------------------- //

const darkButton = document.getElementById('darkButton');
const body = document.getElementById('body');
const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
  body.classList.add('dark');
  if (darkButton) darkButton.textContent = 'Normal';
} else {
  if (darkButton) darkButton.textContent = 'Dark';
}

if (darkButton) {
  darkButton.addEventListener('click', () => {
    const isDark = body.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    darkButton.textContent = isDark ? 'Normal' : 'Dark';
  });
}
