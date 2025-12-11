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

  if (res.status === 401 && refreshToken) {
    const refreshRes = await fetch("https://ilkinibadov.com/api/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken })
    });

    if (refreshRes.ok) {
      const data = await refreshRes.json();
      localStorage.setItem("accessToken", data.accessToken);

      accessToken = data.accessToken;

      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${accessToken}`
        }
      });
    } else {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      alert("Sessiyanız bitdi, yenidən daxil olun!");
      return res;
    }
  }

  return res;
}

const container = document.getElementById("container");
const viewMoreBtn = document.getElementById("viewMoreBtn");
const viewMoreText = document.getElementById("viewMoreText");
const upArrowBtn = document.getElementById("filluparrow");

let allProducts = [];
let visibleCount = 8; 

const GetProducts = async () => {
  try {
    const res = await fetch("https://ilkinibadov.com/api/v1/products");
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    console.error(error);
    return [];
  }
};


const addToBasket = async (productId) => {
    try {
        const token = localStorage.getItem("accessToken");

  
        if (!token) {
            alert("Zəhmət olmasa əvvəlcə daxil olun!");
            window.location.href = "http://127.0.0.1:5500/Login.html";
            return;
        }

        const res = await apiFetch("https://ilkinibadov.com/api/v1/basket/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`  
            },
            body: JSON.stringify({ productId })
        });

        const data = await res.json();

        if (res.status === 401 && localStorage.getItem("refreshToken")) {
            const refreshed = await refreshToken();
            if (refreshed) return addToBasket(productId);
        }

        if (res.ok) {
            alert("Məhsul səbətə əlavə edildi!");
        } else {
            alert(data.message || "Məhsulu əlavə etmək mümkün olmadı.");
        }

    } catch (err) {
        console.error("Səbətə əlavə edilmə xətası:", err);
    }
};


const createProductCard = (product) => {
  const card = document.createElement("div");
  const imgWrapper = document.createElement("div");
  const img = document.createElement("img");
  const productName = document.createElement("h2");
  const productPrice = document.createElement("p");
  const addToBasked = document.createElement("button");
  // defensive image fallback: support `images` array or single `image` string
  const imgSrc = (product && ((product.images && product.images[0]) || product.image)) || 'png/placeholder.png';
  img.src = imgSrc;
  productName.innerText = product.title || product.name || 'Unnamed';
  productPrice.innerText = `${product.price ?? product.cost ?? 0} ₼`;
  addToBasked.innerText = "Add to Basket";

  img.classList.add("w-full", "h-60", "object-cover", "rounded-lg");
  productName.classList.add("text-lg", "font-semibold", "text-gray-800", "mx-4");
  productPrice.classList.add("text-red-500", "mx-2");
  addToBasked.classList.add(
    "bg-black",
    "text-white",
    "rounded-b-lg",
    "py-2",
    "w-full",
    "absolute",
    "bottom-[1px]",
    "transform"
  );

  imgWrapper.classList.add("relative", "group");
  card.classList.add(
    "rounded-lg",
    "shadow-lg",
    "transition",
    "transform",
    "hover:scale-105",
    "hover:shadow-2xl",
  );

  addToBasked.style.opacity = "0";
  imgWrapper.addEventListener("mouseenter", () => {
    addToBasked.style.opacity = "1";
  });
  imgWrapper.addEventListener("mouseleave", () => {
    addToBasked.style.opacity = "0";
  });

  imgWrapper.append(img, addToBasked);
  card.append(imgWrapper, productName, productPrice);

  card.classList.add('cursor-pointer');
  card.addEventListener('click', (e) => {
    if (e.target === addToBasked || addToBasked.contains(e.target)) return;
    const id = product.id || product._id || product.productId;
    if (id) {
      window.location.href = `ProductDetalis.html?id=${encodeURIComponent(id)}`;
    }
  });

  addToBasked.addEventListener('click', async (ev) => {
    ev.stopPropagation();
    await addToBasket(product.id || product._id);
  });

  return card;
};

const renderProducts = () => {
  if (!container) return;
  container.innerHTML = "";
  container.classList.add("grid", "grid-cols-4", "gap-6","mx-auto","max-w-[1900px]");
  if (!Array.isArray(allProducts)) {
    console.error("allProducts ARRAY deyil:", allProducts);
    return;
  }
  console.log('renderProducts — allProducts length:', allProducts.length);
  const toShow = allProducts.slice(0, visibleCount);
  if (!toShow || toShow.length === 0) console.log('renderProducts — toShow empty:', toShow);
  toShow.forEach((product, idx) => {
    console.log(`renderProducts — product[${idx}] preview:`, { id: product && (product.id || product._id || product.productId), title: product && (product.title || product.name) });
    try {
      const card = createProductCard(product);
      container.append(card);
    } catch (err) {
      console.error('renderProducts — createProductCard error for index', idx, err, product);
    }
  });
};

const init = async () => {
  allProducts = await GetProducts();
  renderProducts();

  if (viewMoreBtn) {
    viewMoreBtn.addEventListener('click', () => {
      visibleCount = Math.min(visibleCount + 8, allProducts.length);
      renderProducts();
      window.scrollBy({ top: 200, behavior: 'smooth' });
    });
  }

  if (upArrowBtn) {
    upArrowBtn.addEventListener('click', () => {
      if(visibleCount>8 ){
      visibleCount = Math.min(visibleCount - 4, allProducts.length);
      renderProducts();
      }else{                            
        visibleCount=8;
      }
    });
  }
};

init();


const basketButton = document.getElementById("Basket");
//////aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa//
basketButton.addEventListener("click", () => {
  window.location.href = "http://127.0.0.1:5500/Basket.html";
});



const categorys = document.getElementById("CategoryContainer");

const categoryItems = async (categoryId) => {
  if (!categoryId) return [];

  try {
    const token = localStorage.getItem("accessToken");
    const res = await apiFetch(`https://ilkinibadov.com/api/v1/products/category/${categoryId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await res.json();
    console.log("Category products:", data);

    return data
  } catch (err) {
    console.error('categoryItems error:', err);
    return [];
  }
};





const renderCategoryProducts = (products) => {
  if (!container) return;

  container.innerHTML = ""; 
  container.classList.add("grid", "grid-cols-4", "gap-6", "mx-auto", "max-w-[1900px]");

  console.log(products);
  console.log( products.length);
  
  // if (!Array.isArray(products) || products.length === 0) {
  //   container.innerHTML = "<p class='text-center col-span-4'>Bu kateqoriyada məhsul yoxdur</p>";
  //   return;
  // }

  products.forEach((product) => {
    const card = createProductCard(product);
    container.append(card);
    console.log(card);
    
  });
  
};

categorys.addEventListener("click", async (e) => {
  const card = e.target.closest(".category-card");
  if (!card) return;

  const categoryId = card.dataset.id;
  console.log("Seçilən kateqoriya:", categoryId);

  const products = await categoryItems(categoryId); 
  console.log("Products to render:", products);

  renderCategoryProducts(products); 
});


document.getElementById("logout").addEventListener("click", async () => {
    try {
        const response = await fetch("https://ilkinibadov.com/api/v1/auth/logout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
            }
        });

        if (response.ok) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");

        } else {
            console.error("Logout uğursuz oldu");
        }
    } catch (err) {
        console.error("Xəta baş verdi:", err);
    }
});

const logenButton = document.getElementById("logen");

    logenButton.addEventListener("click", () => {
    window.location.href = "http://127.0.0.1:5500/Login.html";
});