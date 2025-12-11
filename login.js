const loginEmailInput = document.getElementById("loginEmailInput");
const loginPasswordInput = document.getElementById("loginPasswordInput");
const loginButton = document.getElementById("loginButton");

const LoginUser = async () => {
  try {
    const res = await fetch("https://ilkinibadov.com/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: loginEmailInput.value,
        password: loginPasswordInput.value,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    console.log(data);

    if (res.ok) {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      window.location.href = "http://127.0.0.1:5500/homepage.html";
    } else {
      alert(data.error);
    }
  } catch (error) {
    console.error(error);
  }
  console.log("Login button clicked", loginEmailInput.value, loginPasswordInput.value);
};

if (loginButton) {
  loginButton.addEventListener("click", LoginUser);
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

