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

function getQueryParam(name) {
	const params = new URLSearchParams(window.location.search);
	return params.get(name);
}

async function fetchProductById(id) {
	try {
		const res = await fetch(`https://ilkinibadov.com/api/v1/products/${id}/details`);
		if (!res.ok) throw new Error('Product not found');
		const data = await res.json();
		return data.product || data;
	} catch (err) {
		console.error(err);
		return null;
	}
}

const imgContainer = document.getElementById('img');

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


function renderProduct(product) {
	const container = document.getElementById('productContainer');
	if (!container) return;
	if (!product) {
		container.innerHTML = '<p>Product not found.</p>';
		return;
	}

	const images = product.images || [];
	const imgTag = images.length ? `<img src="${images[0]}" class="w-full h-96 object-cover rounded-lg mb-4">` : '';
	const title = product.title || 'No title';
	const price = product.price ? `${product.price} ₼` : '';
	const description = product.description || product.desc || '';
	const stock = typeof product.stock === 'number' ? product.stock : (product.count || 0);
	const stockText = stock > 0
		? '<p class="text-green-500 ml-3">In Stock</p>'
		: '<p class="text-red-500 ml-3">Out of Stock</p>';

	container.innerHTML = `
		<div class="flex gap-30">
			<div class="w-full h-full border rounded-lg ">${imgTag}</div>
			<div class="w-[500px] h-[200px] border-b">
			<h1 class="text-2xl font-bold mb-2">${title}</h1>
				<div class="w-[71px] [h-21px] border-l border-black">${stockText}</div>
				<p class="text-xl mb-4 mt-3">${price}</p>
				<p class="mb-6">${description}</p>
				<div class="flex items-center gap-11 mt-20">
						<div class="flex border border-gray-300 rounded overflow-hidden w-[160px] h-[44px]">
						<button id="decreaseQtyBtn"
						type="button"
						class="w-12 h-full flex items-center justify-center text-2xl bg-white hover:bg-gray-100">
						−
						</button>
                        
						<input id="quantityInput"
						type="text"
						value="1"
						class="w-full h-full text-center text-xl font-medium outline-none border-l border-r border-gray-300"/>
                        
						<button id="increaseQtyBtn"
						type="button"
						class="w-12 h-full flex items-center justify-center text-2xl bg-red-500 text-white hover:bg-red-600">+
						</button>
						</div>
					<button id="addToCartBtn" class="bg-black text-white w-[220px] h-[44px] my-10 rounded">Add to Basket</button>
				</div>
				<div class="w-[500px] h-[180px] border rounded-[3px] items-center mt-10 p-2"> 
					<div class="border-gray-300 border-b flex gap-4 p-4"> 
						<img src="./png/icon-delivery.png"/>
						<div class="flex flex-col ">
						<p>Free Delivery</p>
						<p>Enter your postal code for Delivery Availability</p>
						</div>
					</div>
					<div class="flex gap-4 p-4"> 
						<img src="./png/icon-return.png"/>
						<div class="flex flex-col ">
						<p>Free Delivery</p>
						<p>Enter your postal code for Delivery Availability</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	`;

	const decreaseQtyBtn = document.getElementById('decreaseQtyBtn');
	const increaseQtyBtn = document.getElementById('increaseQtyBtn');
	const quantityInput = document.getElementById('quantityInput');

	const quantity = () => {
	if(decreaseQtyBtn && increaseQtyBtn && quantityInput) {
		decreaseQtyBtn.addEventListener('click', () => {
			let currentQty = parseInt(quantityInput.value) || 1;    
			if (currentQty > 1) {
				quantityInput.value = currentQty - 1;
			}
		});
		increaseQtyBtn.addEventListener('click', () => {
			let currentQty = parseInt(quantityInput.value) || 1;
			quantityInput.value = currentQty + 1;
		});
	}
	return parseInt(quantityInput.value) || 1;
	};
	quantity();

	const addBtn = document.getElementById('addToCartBtn');
	if (addBtn) {
		addBtn.addEventListener('click', async () => {
			const qty = quantity() || 1;
			await addToBasket(product.id || product._id);
			alert(`Added ${qty} of "${title}" to cart.`);
		});
	}
}

(async function init() {
	const id = getQueryParam('id');
	const container = document.getElementById('productContainer');
	if (!id) {
		if (container) container.innerHTML = '<p>No product id provided.</p>';
		return;
	}

	if (container) container.innerHTML = '<p>Loading...</p>';
	const product = await fetchProductById(id);
	renderProduct(product);

	
})();


// -------------------------------------------------------- // 
const container = document.getElementById("container");
const viewMoreBtn = document.getElementById("viewMoreBtn");

let allProducts = [];
let visibleCount = 4; 

const GetProductss = async (id) => {
  try {
    const res = await fetch(`https://ilkinibadov.com/api/v1/products/${id}/similar`);
    const data = await res.json();
    console.log(data);
    data.forEach(element => {
		createProductCard(element);
	});
	console.log(data);
  } catch (error) {
    console.error(error);
    return [];
	
  }
};
GetProductss(getQueryParam('id'));

const createProductCard = (product) => {
  const card = document.createElement("div");
  const imgWrapper = document.createElement("div");
  const img = document.createElement("img");
  const productName = document.createElement("h2");
  const productPrice = document.createElement("p");
  const addToBasked = document.createElement("button");

  img.src = product.images[0];
  productName.innerText = product.title;
  productPrice.innerText = `${product.price} ₼`;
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
  container.classList.add("grid", "grid-cols-4", "gap-6","ml-[135px]");
  container.appendChild(card);
}


// const basketButtonProductDetalis = document.getElementById("Baskett");

// basketButtonProductDetalis.addEventListener("click", () => {
//   window.location.href = "Basket.html";
// });