// -------------------------------
// Fake business data
// -------------------------------
const v1Businesses = [
  {
    id: 1,
    name: "Paisley Coffee",
    category: "Food",
    rating: 4.8,
    price: "$$",
    description: "Independent coffee shop with latte art and quiet corners.",
  },
  {
    id: 2,
    name: "Pink's Burgers",
    category: "Food",
    rating: 4.6,
    price: "$$",
    description: "Local burger joint popular with students and families.",
  },
  {
    id: 3,
    name: "Hamilton Art Loft",
    category: "Art",
    rating: 4.7,
    price: "$$",
    description: "Loft-style gallery hosting rotating exhibits and events.",
  },
  {
    id: 4,
    name: "James St. Vintage Market",
    category: "Attractions",
    rating: 4.3,
    price: "$$",
    description: "Weekend vintage + artisan market with local music.",
  },
  {
    id: 5,
    name: "Waterfront Bike Rentals",
    category: "Transport",
    rating: 4.5,
    price: "$",
    description: "Bike rentals by the waterfront trail.",
  },
];

const V1_STORAGE_KEY = "nearme_v1_itinerary_v1";

// Map coordinates (fake but consistent)
const v1MapLocations = {
  "Paisley Coffee": [43.2565, -79.869],
  "Pink's Burgers": [43.2582, -79.8735],
  "Hamilton Art Loft": [43.26, -79.8681],
  "James St. Vintage Market": [43.259, -79.8655],
  "Waterfront Bike Rentals": [43.2702, -79.8598],
};

// State
const v1State = {
  itinerary: new Set(),
  selectedId: null,
};

let v1Map;
let v1MarkerLayer;

// -------------------------------
// Map initialization
// -------------------------------
function v1InitMap() {
  v1Map = L.map("v1-map").setView([43.2557, -79.8711], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors",
  }).addTo(v1Map);

  v1MarkerLayer = L.layerGroup().addTo(v1Map);

  // In case of initial layout issues
  setTimeout(() => {
    v1Map.invalidateSize();
  }, 300);
}

// Render markers for current list
function v1RenderMarkers(list) {
  v1MarkerLayer.clearLayers();
  const coords = [];

  list.forEach((b) => {
    const markerCoords = v1MapLocations[b.name];
    if (!markerCoords) return;
    coords.push(markerCoords);

    const marker = L.marker(markerCoords).addTo(v1MarkerLayer);
    marker.bindPopup(`<b>${b.name}</b><br>${b.category}<br>★ ${b.rating}`);

    marker.on("click", () => {
      v1State.selectedId = b.id;
      v1HighlightSelectedCard();
    });
  });

  if (coords.length === 0) {
    $("#v1-map-status").text("No mapped results for these filters.");
    v1Map.setView([43.2557, -79.8711], 12);
    return;
  }

  $("#v1-map-status").text("");
  v1Map.fitBounds(L.latLngBounds(coords), { padding: [35, 35] });
}

// Zoom to specific business
function v1FocusOnBusiness(business) {
  const coords = v1MapLocations[business.name];
  if (!coords) return;
  v1Map.setView(coords, 15, { animate: true });
}

// -------------------------------
// Filtering & search
// -------------------------------
function v1FilterBusinesses() {
  const cat = $("#v1-filter-category").val();
  const rating = parseFloat($("#v1-filter-rating").val());
  const price = $("#v1-filter-price").val();
  const query = $("#v1-search-input").val().toLowerCase().trim();

  let list = v1Businesses.filter((b) => {
    if (cat !== "All" && b.category !== cat) return false;
    if (b.rating < rating) return false;
    if (price !== "Any" && b.price !== price) return false;
    if (
      query &&
      !b.name.toLowerCase().includes(query) &&
      !b.description.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  v1RenderResults(list);
  v1RenderMarkers(list);
  v1UpdateFilterHighlights();
  v1UpdateResultsSummary(list);
}

// Filter highlight
function v1UpdateFilterHighlights() {
  $(".v1-filters label").removeClass("active-filter");

  if ($("#v1-filter-category").val() !== "All") {
    $("#v1-filter-category").closest("label").addClass("active-filter");
  }
  if ($("#v1-filter-rating").val() !== "0") {
    $("#v1-filter-rating").closest("label").addClass("active-filter");
  }
  if ($("#v1-filter-price").val() !== "Any") {
    $("#v1-filter-price").closest("label").addClass("active-filter");
  }
}

// Results count text
function v1UpdateResultsSummary(list) {
  if (list.length === 0) {
    $("#v1-results-count").text("No matches found.");
  } else if (list.length === 1) {
    $("#v1-results-count").text("1 place found.");
  } else {
    $("#v1-results-count").text(`${list.length} places found.`);
  }
}

// -------------------------------
// Render results list
// -------------------------------
function v1RenderResults(list) {
  const $list = $("#v1-results-list").empty();

  if (list.length === 0) {
    $list.append(
      `<p class="v1-empty-state">No matching places. Try different filters or search terms.</p>`
    );
    return;
  }

  list.forEach((b) => {
    const added = v1State.itinerary.has(b.id);

    const $card = $(`
      <article class="v1-card" data-id="${b.id}">
        <div class="v1-card-main">
          <h2>${b.name}</h2>
          <p>${b.category} • ★ ${b.rating.toFixed(1)} • ${b.price}</p>
          <p>${b.description}</p>
          <p class="v1-meta">Click to focus on map or use buttons for actions.</p>
        </div>
        <div class="v1-card-actions">
          <button class="v1-add-btn ${added ? "added" : ""}">
            ${added ? "Added" : "Add to itinerary"}
          </button>
          <button class="v1-details-btn">Details</button>
        </div>
      </article>
    `);

    $list.append($card);
  });

  v1HighlightSelectedCard();
}

// Highlight selected card
function v1HighlightSelectedCard() {
  $(".v1-card").removeClass("selected");
  if (v1State.selectedId != null) {
    $(`.v1-card[data-id="${v1State.selectedId}"]`).addClass("selected");
  }
}

// -------------------------------
// Itinerary rendering
// -------------------------------
function v1RenderItinerary() {
  const $ul = $("#v1-itinerary-list").empty();

  if (v1State.itinerary.size === 0) {
    $ul.append("<li>No places added yet.</li>");
    return;
  }

  v1Businesses
    .filter((b) => v1State.itinerary.has(b.id))
    .forEach((b) => {
      $ul.append(`<li>${b.name} – ${b.category}</li>`);
    });
}

function v1PersistItinerary() {
  localStorage.setItem(
    V1_STORAGE_KEY,
    JSON.stringify(Array.from(v1State.itinerary))
  );
}

function v1LoadItinerary() {
  try {
    const raw = localStorage.getItem(V1_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    parsed
      .map(Number)
      .filter((id) => Number.isFinite(id))
      .forEach((id) => v1State.itinerary.add(id));
  } catch (_) {
    // Ignore malformed storage; keep empty state.
  }
}

// -------------------------------
// Modal handling
// -------------------------------
function v1OpenModal(b) {
  $("#v1-modal-name").text(b.name);
  $("#v1-modal-category").text(b.category);
  $("#v1-modal-rating").text(`★ ${b.rating} — ${b.price}`);
  $("#v1-modal-price").text(`Price range: ${b.price}`);
  $("#v1-modal-description").text(b.description);

  // store id on the modal element for "Show on map"
  $("#v1-modal").data("id", b.id);

  $("#v1-modal").removeClass("hidden");
}

function v1CloseModal() {
  $("#v1-modal").addClass("hidden");
}

// -------------------------------
// Init
// -------------------------------
$(function () {
  v1LoadItinerary();
  v1InitMap();
  v1FilterBusinesses(); // initial render
  v1RenderItinerary();

  // Filters + search
  $("#v1-filter-category, #v1-filter-rating, #v1-filter-price").on(
    "change",
    v1FilterBusinesses
  );
  $("#v1-search-btn").on("click", v1FilterBusinesses);
  $("#v1-reset-btn").on("click", function () {
    $("#v1-filter-category").val("All");
    $("#v1-filter-rating").val("0");
    $("#v1-filter-price").val("Any");
    $("#v1-search-input").val("");
    v1FilterBusinesses();
  });
  $("#v1-search-input").on("keyup", function (e) {
    if (e.key === "Enter") v1FilterBusinesses();
  });

  // Entire card clickable (except buttons)
  $("#v1-results-list").on("click", ".v1-card", function (e) {
    if ($(e.target).closest("button").length > 0) return;

    const id = Number($(this).data("id"));
    const b = v1Businesses.find((x) => x.id === id);
    if (!b) return;
    v1State.selectedId = id;
    v1HighlightSelectedCard();
    v1FocusOnBusiness(b);
  });

  // Add to itinerary
  $("#v1-results-list").on("click", ".v1-add-btn", function (e) {
    e.stopPropagation();
    const id = Number($(this).closest(".v1-card").data("id"));
    if (v1State.itinerary.has(id)) {
      v1State.itinerary.delete(id);
    } else {
      v1State.itinerary.add(id);
    }
    v1PersistItinerary();
    v1RenderItinerary();
    v1FilterBusinesses();
  });

  // Details modal
  $("#v1-results-list").on("click", ".v1-details-btn", function (e) {
    e.stopPropagation();
    const id = Number($(this).closest(".v1-card").data("id"));
    const b = v1Businesses.find((x) => x.id === id);
    if (!b) return;
    v1OpenModal(b);
  });

  // Modal close
  $(".v1-modal-close").on("click", v1CloseModal);
  $("#v1-modal").on("click", function (e) {
    if (e.target.id === "v1-modal") v1CloseModal();
  });

  // Show on map from modal
  $("#v1-modal-show-map").on("click", function () {
    const id = $("#v1-modal").data("id");
    const b = v1Businesses.find((x) => x.id === id);
    if (!b) return;
    v1State.selectedId = id;
    v1HighlightSelectedCard();
    v1FocusOnBusiness(b);
    v1CloseModal();
  });

  // Ensure map resizes nicely on window resize
  $(window).on("resize", () => {
    if (v1Map) v1Map.invalidateSize();
  });
});
