// -------------------------------
// Trend Data (hard-coded for prototype)
// -------------------------------
let vp2Items = [
  {
    id: 1,
    name: "Paisley Coffee",
    category: "Food",
    rating: 4.8,
    price: "$$",
    description: "Independent coffee shop with latte art and quiet corners.",
    likes: 42,
    saves: 18,
    popularity: 95,
  },
  {
    id: 2,
    name: "Pink's Burgers",
    category: "Food",
    rating: 4.6,
    price: "$$",
    description: "Local burger joint popular with students and families.",
    likes: 35,
    saves: 15,
    popularity: 88,
  },
  {
    id: 3,
    name: "Hamilton Art Loft",
    category: "Art",
    rating: 4.7,
    price: "$$",
    description: "Loft-style gallery hosting rotating exhibits and events.",
    likes: 29,
    saves: 22,
    popularity: 90,
  },
  {
    id: 4,
    name: "James St. Vintage Market",
    category: "Attractions",
    rating: 4.3,
    price: "$$",
    description: "Weekend vintage + artisan market with local music.",
    likes: 20,
    saves: 9,
    popularity: 80,
  },
  {
    id: 5,
    name: "Waterfront Bike Rentals",
    category: "Transport",
    rating: 4.5,
    price: "$",
    description: "Bike rentals by the waterfront trail.",
    likes: 24,
    saves: 11,
    popularity: 84,
  },
];

const VP2_STORAGE_KEY = "nearme_v2_state_v1";

const vp2State = {
  liked: new Set(),
  saved: new Set(),
};

function vp2PersistState() {
  localStorage.setItem(
    VP2_STORAGE_KEY,
    JSON.stringify({
      liked: Array.from(vp2State.liked),
      saved: Array.from(vp2State.saved),
      items: vp2Items.map((item) => ({
        id: item.id,
        likes: item.likes,
        saves: item.saves,
      })),
    })
  );
}

function vp2LoadState() {
  try {
    const raw = localStorage.getItem(VP2_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;

    if (Array.isArray(parsed.liked)) {
      parsed.liked
        .map(Number)
        .filter((id) => Number.isFinite(id))
        .forEach((id) => vp2State.liked.add(id));
    }
    if (Array.isArray(parsed.saved)) {
      parsed.saved
        .map(Number)
        .filter((id) => Number.isFinite(id))
        .forEach((id) => vp2State.saved.add(id));
    }
    if (Array.isArray(parsed.items)) {
      parsed.items.forEach((savedItem) => {
        const current = vp2Items.find((item) => item.id === savedItem.id);
        if (!current) return;
        if (Number.isFinite(savedItem.likes)) current.likes = Math.max(0, savedItem.likes);
        if (Number.isFinite(savedItem.saves)) current.saves = Math.max(0, savedItem.saves);
      });
    }
  } catch (_) {
    // Ignore malformed storage and use defaults.
  }
}

// -------------------------------
// Render Cards
// -------------------------------
function vp2RenderFeed(list) {
  const $feed = $("#vp2-feed").empty();

  if (list.length === 0) {
    $feed.append(
      `<p class="vp2-empty-state">No places match this filter. Try switching category.</p>`
    );
    return;
  }

  list.forEach((item) => {
    const isLiked = vp2State.liked.has(item.id);
    const isSaved = vp2State.saved.has(item.id);

    const $card = $(`
      <article class="vp2-card" data-id="${item.id}">
        <div class="vp2-card-main">
          <h2 class="vp2-name">${item.name}</h2>
          <p>${item.category} • ★ ${item.rating.toFixed(1)} • ${item.price}</p>
          <p>${item.description}</p>
          <p class="vp2-meta">Popularity score: ${item.popularity}</p>
        </div>

        <div class="vp2-actions">
          <div class="vp2-stats">
            <span class="vp2-likes-count">${item.likes}</span> likes ·
            <span class="vp2-saves-count">${item.saves}</span> saves
          </div>
          <button class="vp2-like-btn ${isLiked ? "liked" : ""}">
            ${isLiked ? "Liked" : "Like"}
          </button>
          <button class="vp2-save-btn ${isSaved ? "saved" : ""}">
            ${isSaved ? "Saved" : "Save"}
          </button>
          <button class="vp2-details-btn">Details</button>
        </div>
      </article>
    `);

    $feed.append($card);
  });
}

// -------------------------------
// Filters + Sorting
// -------------------------------
function vp2ApplyFilterHighlights() {
  $(".vp2-filter-label").removeClass("active-filter");
  if ($("#vp2-category").val() !== "All") {
    $("#vp2-category").closest(".vp2-filter-label").addClass("active-filter");
  }
}

function vp2ApplyFilters() {
  const cat = $("#vp2-category").val();
  const sortKey = $("#vp2-sort").val();

  let list = vp2Items.filter(
    (item) => cat === "All" || item.category === cat
  );

  list = list.slice().sort((a, b) => {
    if (sortKey === "rating") return b.rating - a.rating;
    if (sortKey === "name") return a.name.localeCompare(b.name);
    return b.popularity - a.popularity; // default: popularity
  });

  vp2ApplyFilterHighlights();
  vp2RenderFeed(list);
  $("#vp2-results-count").text(`${list.length} place${list.length === 1 ? "" : "s"} shown`);
}

// -------------------------------
// Modal (Wizard-of-Oz Fake Details)
// -------------------------------
function vp2OpenModal(item) {
  $("#vp2-modal-name").text(item.name);
  $("#vp2-modal-category").text(item.category);
  $("#vp2-modal-rating").text(`★ ${item.rating} — ${item.price}`);
  $("#vp2-modal-description").text(item.description);
  $("#vp2-modal-price").text(`Price range: ${item.price}`);
  $("#vp2-modal").removeClass("hidden");
}

function vp2CloseModal() {
  $("#vp2-modal").addClass("hidden");
}

// -------------------------------
// INIT
// -------------------------------
$(function () {
  vp2LoadState();
  vp2ApplyFilters(); // initial render

  $("#vp2-category, #vp2-sort").on("change", vp2ApplyFilters);
  $("#vp2-reset-btn").on("click", function () {
    $("#vp2-category").val("All");
    $("#vp2-sort").val("popularity");
    vp2ApplyFilters();
  });

  // Like button
  $("#vp2-feed").on("click", ".vp2-like-btn", function () {
    const id = Number($(this).closest(".vp2-card").data("id"));
    const item = vp2Items.find((i) => i.id === id);
    if (!item) return;

    if (vp2State.liked.has(id)) {
      vp2State.liked.delete(id);
      item.likes = Math.max(0, item.likes - 1);
    } else {
      vp2State.liked.add(id);
      item.likes++;
    }

    vp2PersistState();
    vp2ApplyFilters();
  });

  // Save button
  $("#vp2-feed").on("click", ".vp2-save-btn", function () {
    const id = Number($(this).closest(".vp2-card").data("id"));
    const item = vp2Items.find((i) => i.id === id);
    if (!item) return;

    if (vp2State.saved.has(id)) {
      vp2State.saved.delete(id);
      item.saves = Math.max(0, item.saves - 1);
    } else {
      vp2State.saved.add(id);
      item.saves++;
    }

    vp2PersistState();
    vp2ApplyFilters();
  });

  // Details button → open modal
  $("#vp2-feed").on("click", ".vp2-details-btn", function () {
    const id = Number($(this).closest(".vp2-card").data("id"));
    const item = vp2Items.find((i) => i.id === id);
    if (item) vp2OpenModal(item);
  });

  // Modal close
  $(".vp2-modal-close").on("click", vp2CloseModal);
  $("#vp2-modal").on("click", function (e) {
    if (e.target.id === "vp2-modal") vp2CloseModal();
  });
});
