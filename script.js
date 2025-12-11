async function apiFetch(url, options = {}) {
  let accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`
    }
  });

  // Token bitibsə -> 401 gəlir
  if (res.status === 401 && refreshToken) {
    const refreshRes = await fetch("https://ilkinibadov.com/api/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken })
    });

    // refresh alınırsa yeni access token alırıq
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      localStorage.setItem("accessToken", data.accessToken);

      // İndi requesti təkrar göndəririk
      accessToken = data.accessToken;

      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${accessToken}`
        }
      });
    } else {
      // refresh token də bitibsə
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      alert("Sessiyanız bitdi, yenidən daxil olun!");
      return res;
    }
  }

  return res;
}


