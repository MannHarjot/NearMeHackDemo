// ===============================
// NearMe - Main Prototype Logic
// ===============================

const STORAGE_KEYS = {
  pastVisits: "nearme_past_visits_v1",
};

const businesses = [
  {
    id: 1,
    name: "Paisley Coffee",
    category: "Food",
    rating: 4.8,
    price: "$$",
    tags: ["coffee", "local", "independent"],
    area: "Westdale",
    distance: "8 min",
    isNew: false,
    isTrending: true,
    isRecommended: true,
    description:
      "Cozy local coffee shop with house-roasted beans and quiet study corners.",
  },
  {
    id: 2,
    name: "Pink's Burgers",
    category: "Food",
    rating: 4.6,
    price: "$$",
    tags: ["burger", "local", "fries"],
    area: "James St N",
    distance: "12 min",
    isNew: true,
    isTrending: true,
    isRecommended: true,
    description:
      "Classic burger spot using locally sourced ingredients and student-friendly prices.",
  },
  {
    id: 3,
    name: "Hamilton Art Loft",
    category: "Art",
    rating: 4.7,
    price: "$$",
    tags: ["gallery", "art", "events"],
    area: "Downtown",
    distance: "10 min",
    isNew: false,
    isTrending: true,
    isRecommended: true,
    description:
      "Independent gallery featuring rotating exhibits from local artists.",
  },
  {
    id: 4,
    name: "James St. Vintage Market",
    category: "Attractions",
    rating: 4.3,
    price: "$$",
    tags: ["market", "vintage", "weekend"],
    area: "Corktown",
    distance: "15 min",
    isNew: true,
    isTrending: false,
    isRecommended: false,
    description:
      "Weekend-only market with handmade goods, vintage clothing, and local snacks.",
  },
  {
    id: 5,
    name: "Waterfront Bike Rentals",
    category: "Transport",
    rating: 4.2,
    price: "$",
    tags: ["bike", "waterfront", "outdoors"],
    area: "Bayfront",
    distance: "18 min",
    isNew: false,
    isTrending: false,
    isRecommended: true,
    description: "Affordable bikes to explore the waterfront trail and nearby parks.",
  },
];

const homeMapLocations = {
  "Paisley Coffee": [43.2565, -79.869],
  "Pink's Burgers": [43.2582, -79.8735],
  "Hamilton Art Loft": [43.26, -79.8681],
  "James St. Vintage Market": [43.259, -79.8655],
  "Waterfront Bike Rentals": [43.2702, -79.8598],
};

const DEFAULT_PAST_VISITS = [1, 3];

let pastVisits = [];
let currentSearchResults = [...businesses];
let resultsMap;
let resultsMarkerLayer;

function readSavedPastVisits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.pastVisits);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.map(Number).filter((id) => Number.isFinite(id));
  } catch (_) {
    return null;
  }
}

function persistPastVisits() {
  const ids = pastVisits.map((item) => item.id);
  localStorage.setItem(STORAGE_KEYS.pastVisits, JSON.stringify(ids));
}

function initializePastVisits() {
  const savedIds = readSavedPastVisits();
  const idsToUse = savedIds && savedIds.length > 0 ? savedIds : DEFAULT_PAST_VISITS;

  pastVisits = idsToUse
    .map((id) => businesses.find((biz) => biz.id === id))
    .filter(Boolean);
}

function createCard(biz) {
  const tags = [];
  if (biz.isTrending) tags.push("Trending");
  if (biz.isNew) tags.push("New");

  const categoryCoverClass = `cover-${biz.category.toLowerCase()}`;
  const categoryIconMap = {
    Food: "☕",
    Art: "🎨",
    Attractions: "🧭",
    Transport: "🚲",
  };
  const icon = categoryIconMap[biz.category] || "📍";

  return $(`
    <article class="card" data-id="${biz.id}" role="button" tabindex="0" aria-label="Open details for ${biz.name}">
      <div class="card-cover ${categoryCoverClass}">
        <span class="cover-label">${biz.category}</span>
        <span class="cover-icon">${icon}</span>
      </div>
      <div class="card-title">${biz.name}</div>
      <div class="card-category">${biz.area}</div>
      <div class="card-meta">
        <span class="badge-rating">★ ${biz.rating.toFixed(1)}</span>
        <span class="badge-price">${biz.price}</span>
      </div>
      <div class="card-secondary">
        <span>${biz.distance} away</span>
        <span>Independent</span>
      </div>
      <div class="card-tag-row">${tags
        .map((tag) => `<span class="card-tag">${tag}</span>`)
        .join("")}</div>
    </article>
  `);
}

function renderCardList($container, items, emptyText) {
  $container.empty();

  if (items.length === 0) {
    $container.append(`<p class="empty-state">${emptyText}</p>`);
    return;
  }

  items.forEach((item) => $container.append(createCard(item)));
}

function openDetailsModal(biz) {
  $("#modal-name").text(biz.name);
  $("#modal-category").text(`Category: ${biz.category}`);
  $("#modal-rating").text(`Rating: ${biz.rating.toFixed(1)} ★`);
  $("#modal-price").text(`Price: ${biz.price}`);
  $("#modal-description").text(biz.description);

  const alreadySaved = pastVisits.some((visit) => visit.id === biz.id);
  $("#modal-save-btn")
    .data("id", biz.id)
    .prop("disabled", alreadySaved)
    .text(alreadySaved ? "Already in past visits" : "Save to past visits");

  $("#details-modal").addClass("visible").attr("aria-hidden", "false");
}

function closeDetailsModal() {
  $("#details-modal").removeClass("visible").attr("aria-hidden", "true");
}

function renderHomeSections() {
  const recommended = businesses.filter((b) => b.isRecommended);
  const trending = businesses.filter((b) => b.isTrending);
  const newlyAdded = businesses.filter((b) => b.isNew);

  renderCardList($("#recommended-list"), recommended, "No recommendations yet.");
  renderCardList($("#trending-list"), trending, "No trending places right now.");
  renderCardList($("#new-list"), newlyAdded, "No new places right now.");
  renderCardList($("#past-list"), pastVisits, "No saved visits yet.");
}

function renderTrendingAndPastPages() {
  const trending = businesses.filter((b) => b.isTrending);
  renderCardList($("#trending-page-list"), trending, "No trending places found.");
  renderCardList($("#past-page-list"), pastVisits, "No saved visits yet.");
}

function renderSearchResults(list) {
  renderCardList(
    $("#results-list"),
    list,
    "No matching businesses. Try a different keyword or filter."
  );
  $("#search-results-count").text(`${list.length} result${list.length === 1 ? "" : "s"}`);
}

function runSearch() {
  const query = $("#search-input").val().trim().toLowerCase();
  const category = $("#filter-category").val();
  const minRating = parseFloat($("#filter-rating").val());
  const price = $("#filter-price").val();

  const filtered = businesses.filter((b) => {
    const matchesQuery =
      !query ||
      b.name.toLowerCase().includes(query) ||
      b.tags.some((tag) => tag.toLowerCase().includes(query)) ||
      b.description.toLowerCase().includes(query);
    const matchesCategory = category === "All" || b.category === category;
    const matchesRating = b.rating >= minRating;
    const matchesPrice = price === "Any" || b.price === price;
    return matchesQuery && matchesCategory && matchesRating && matchesPrice;
  });

  currentSearchResults = filtered;
  renderSearchResults(filtered);

  if ($(".toggle-btn.active").data("view") === "map") {
    updateResultsMap(filtered);
  }
}

function showSection(section) {
  $(".nav-link").removeClass("active");
  $(`.nav-link[data-section='${section}']`).addClass("active");
  $(".page-section").removeClass("visible");
  $("#" + section + "-section").addClass("visible");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (section === "search" && $(".toggle-btn.active").data("view") === "map") {
    initResultsMap();
    updateResultsMap(currentSearchResults);
  }
}

function saveToPastVisits(id) {
  const biz = businesses.find((item) => item.id === id);
  if (!biz) return;
  if (pastVisits.some((item) => item.id === id)) return;

  pastVisits = [biz, ...pastVisits].slice(0, 8);
  persistPastVisits();
  renderHomeSections();
  renderTrendingAndPastPages();
}

function initHomeMap() {
  const map = L.map("home-map").setView([43.2557, -79.8711], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  businesses.forEach((business) => {
    const coords = homeMapLocations[business.name];
    if (!coords) return;

    L.marker(coords)
      .addTo(map)
      .bindPopup(`<b>${business.name}</b><br>${business.category}<br>★ ${business.rating}`)
      .on("click", () => openDetailsModal(business));
  });
}

function initResultsMap() {
  if (resultsMap) return;

  resultsMap = L.map("results-map").setView([43.2557, -79.8711], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
  }).addTo(resultsMap);

  resultsMarkerLayer = L.layerGroup().addTo(resultsMap);
  setTimeout(() => resultsMap.invalidateSize(), 250);
}

function updateResultsMap(list) {
  initResultsMap();
  resultsMarkerLayer.clearLayers();

  const coords = [];

  list.forEach((business) => {
    const location = homeMapLocations[business.name];
    if (!location) return;
    coords.push(location);

    L.marker(location)
      .addTo(resultsMarkerLayer)
      .bindPopup(`<b>${business.name}</b><br>${business.category}<br>★ ${business.rating}`)
      .on("click", () => openDetailsModal(business));
  });

  if (coords.length > 0) {
    $("#results-map-status").text("");
    resultsMap.fitBounds(L.latLngBounds(coords), { padding: [40, 40] });
  } else {
    $("#results-map-status").text("No mapped results for current filters.");
    resultsMap.setView([43.2557, -79.8711], 12);
  }
}

$(function () {
  initializePastVisits();
  renderHomeSections();
  renderTrendingAndPastPages();
  renderSearchResults(businesses);
  initHomeMap();

  $(document).on("click", ".card", function () {
    const id = Number($(this).data("id"));
    const business = businesses.find((item) => item.id === id);
    if (business) openDetailsModal(business);
  });

  $(document).on("keydown", ".card", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    $(this).trigger("click");
  });

  $(".hero-card-stack").on("click", ".mini-card", function () {
    const name = $(this).text().trim();
    const business = businesses.find((item) => item.name === name);
    if (business) openDetailsModal(business);
  });

  $(".modal-close, #details-modal").on("click", function (event) {
    if (event.target === this) closeDetailsModal();
  });

  $(document).on("keydown", function (event) {
    if (event.key === "Escape" && $("#details-modal").hasClass("visible")) {
      closeDetailsModal();
    }
  });

  $("#modal-save-btn").on("click", function () {
    saveToPastVisits(Number($(this).data("id")));
    closeDetailsModal();
  });

  $(".nav-link").on("click", function (event) {
    event.preventDefault();
    showSection($(this).data("section"));
  });

  $(".nearme-logo").on("click", function (event) {
    event.preventDefault();
    showSection("home");
  });

  $("#hero-search-btn").on("click", function () {
    const text = $("#hero-search-input").val().trim();
    $("#search-input").val(text);
    showSection("search");
    runSearch();
  });

  $("#hero-search-input").on("keyup", function (event) {
    if (event.key === "Enter") $("#hero-search-btn").trigger("click");
  });

  $(".pill-filter").on("click", function () {
    $("#filter-category").val($(this).data("category"));
    showSection("search");
    runSearch();
  });

  $("#search-btn").on("click", runSearch);
  $("#search-input").on("keyup", function (event) {
    if (event.key === "Enter") runSearch();
  });
  $("#filter-category, #filter-rating, #filter-price").on("change", runSearch);

  $(".toggle-btn").on("click", function () {
    const view = $(this).data("view");
    $(".toggle-btn").removeClass("active");
    $(this).addClass("active");

    if (view === "list") {
      $("#results-list").show();
      $("#results-map").removeClass("visible");
      $("#results-map-status").text("");
      return;
    }

    $("#results-list").hide();
    $("#results-map").addClass("visible");
    updateResultsMap(currentSearchResults);
  });
});
