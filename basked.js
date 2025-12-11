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

const containers = document.getElementById("containers");
const viewMoreBtn = document.getElementById("viewMoreButton");
const upArrowBtn = document.getElementById("filluparrow");
const clearAllBtn = document.getElementById("clearAllBasket");
const basketTotalEl = document.getElementById("basketTotal");
const basketTotalPriceEl = document.getElementById("BasketTotalPrice");

let allBasketProducts = [];
let visibleBasketCount = 8;


const GetBasketProducts = async () => {
    try {
        const token = localStorage.getItem("accessToken");  
        if (!token) {
            alert("Zəhmət olmasa giriş edin!");
            window.location.href = "http://127.0.0.1:5500/Login.html";
            return;
        }

        const res = await apiFetch("https://ilkinibadov.com/api/v1/basket/products", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        if (res.status === 401 && localStorage.getItem("refreshToken")) {
            const refreshed = await refreshToken();
            if (refreshed) return GetBasketProducts();
        }

        const data = await res.json();
        console.log(data);
        return data.content || [];


    } catch (err) {
        console.error(err);
        return [];
    }
};
GetBasketProducts();

const createProductCard = (content, product) => {
    const card = document.createElement("div");
    const img = document.createElement("img");
    const productName = document.createElement("h2");
    const productPrice = document.createElement("p");
    const removeBtn = document.createElement("button");

    img.src = content.image;
    productName.innerText = content.title;
    productPrice.innerText = `${content.pricePerItem} ₼`;
    removeBtn.innerHTML = "🗑️";
    removeBtn.classList.add(
        "absolute", 
        "top-2", 
        "right-2", 
        "bg-white",
        "p-2",
        "rounded-full",
        "shadow",
        "hover:bg-red-100",
        "hover:text-red-600",
        "transition"
    );
    removeBtn.addEventListener("click", async (e) => {
        e.stopPropagation();

        const basketItemId = content.id || content._id || content.productId;
        if (!basketItemId) return;

        const token = localStorage.getItem("accessToken");
        if (!token) return alert("Zəhmət olmasa giriş edin!");

        try {
            const res = await apiFetch(`https://ilkinibadov.com/api/v1/basket/delete/${basketItemId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (res.ok) {
                allBasketProducts = allBasketProducts.filter(p => p.id !== basketItemId);
                renderProducts();
            } else {
                console.log("Delete failed:", res.status);
            }

        } catch (err) {
            console.error("Basket delete error:", err);
        }
    });

    img.classList.add("w-full", "h-60", "object-cover", "rounded-lg");
    productName.classList.add("text-lg", "font-semibold", "text-gray-800", "mx-2");
    productPrice.classList.add("text-red-500", "mx-2");

        card.classList.add(
        "relative", 
        "rounded-lg",
        "shadow-lg",
        "transition",
        "transform",
        "hover:scale-105",
        "hover:shadow-2xl",
    );

    card.append(img, removeBtn, productName, productPrice);

    card.addEventListener('click', () => {
        const id = content.productId || content.id || content._id;
        if (id) {
            window.location.href = `ProductDetalis.html?id=${encodeURIComponent(id)}`;
        }
    });

    return card;
};

const renderProducts = () => {
    if (!containers) {
        console.error(error);
        return;
    }
    containers.innerHTML = "";
    containers.classList.add("grid", "grid-cols-4", "gap-6","mx-auto","max-w-[1170px]");

    if (!allBasketProducts || allBasketProducts.length === 0) {
        const empty = document.createElement('p');
        empty.innerText = 'Səbət boşdur';
        empty.classList.add('col-span-4','text-center','text-gray-600');
        containers.appendChild(empty);
        
        return;
    }

    if (!containers) return;
    
    let totalBasket = 0;
    containers.innerHTML = "";

    const toShow = allBasketProducts.slice(0, visibleBasketCount);

    toShow.forEach(content => {
        const card = createProductCard(content);
        containers.append(card);

        const price = Number(content.total ?? 0);

        totalBasket += price;
    });

    if (basketTotalPriceEl) {
        const rounded = totalBasket.toFixed(2); 
        basketTotalPriceEl.innerHTML = `
        <span style="color:black">Total price:</span>
        <span style="color:red">${rounded} ₼</span>
        `;
    }

};

// renderProducts();

const init = async () => {
  allBasketProducts = await GetBasketProducts();
  console.log('basked.js — parsed allBasketProducts:', allBasketProducts);
  renderProducts();

  if (viewMoreBtn) {
    viewMoreBtn.addEventListener('click', () => {
      visibleBasketCount = Math.min(visibleBasketCount + 8, allBasketProducts.length || 8);
      renderProducts();
      window.scrollBy({ top: 200, behavior: 'smooth' });
    });
  }

  if (upArrowBtn) {
    upArrowBtn.addEventListener('click', () => {
      if (visibleBasketCount > 8) {
        visibleBasketCount = Math.max(8, visibleBasketCount - 4);
        renderProducts();
        window.scrollBy({ top: -600, behavior: 'smooth' });
      } else {
        visibleBasketCount = 8;
      }
    });
  }

  if (basketTotalEl) {
    basketTotalEl.innerText = `Basket (${allBasketProducts.length || 0})`;
  }
};

init();

// const basketButtonBasket = document.getElementById("Basket");

// basketButtonBasket.addEventListener("click", () => {
//   window.location.href = "Basket.html";
// });

