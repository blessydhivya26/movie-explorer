const apiKey = "YOUR_API_KEY"; // 🔑 Replace with your OMDb API key
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const movieList = document.getElementById("movieList");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const movieDetails = document.getElementById("movieDetails");

let currentPage = 1;
let currentSearch = "";

// ✅ Fetch movie details (returns a Promise)
function fetchMovieDetails(id) {
  return new Promise((resolve, reject) => {
    movieDetails.innerHTML = "<p>Loading...</p>";
    fetch(`https://www.omdbapi.com/?i=${id}&apikey=${apiKey}`)
      .then(res => {
        if (!res.ok) reject("Failed to fetch movie details");
        return res.json();
      })
      .then(data => (data.Response === "True" ? resolve(data) : reject(data.Error)))
      .catch(() => reject("Network error"));
  });
}

// ✅ Search movies by keyword (using async/await)
async function searchMovies(keyword, page = 1) {
  try {
    movieList.innerHTML = page === 1 ? "<p>Loading...</p>" : movieList.innerHTML;
    const response = await fetch(`https://www.omdbapi.com/?s=${keyword}&page=${page}&apikey=${apiKey}`);
    const data = await response.json();

    if (data.Response === "False") {
      if (page === 1) movieList.innerHTML = `<p>${data.Error}</p>`;
      loadMoreBtn.classList.add("hidden");
      return;
    }

    displayMovies(data.Search);
    loadMoreBtn.classList.remove("hidden");
  } catch (error) {
    movieList.innerHTML = `<p>Error fetching movies.</p>`;
  }
}

// ✅ Display movie cards
function displayMovies(movies) {
  if (currentPage === 1) movieList.innerHTML = ""; // reset list
  movies.forEach(movie => {
    const div = document.createElement("div");
    div.className = "movie-card";
    div.innerHTML = `
      <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/150"}" alt="${movie.Title}">
      <h3>${movie.Title}</h3>
      <p>📅 ${movie.Year}</p>
      <button onclick="toggleFavorite('${movie.imdbID}')">⭐ Favorite</button>
    `;
    div.addEventListener("click", () => showMovieDetails(movie.imdbID));
    movieList.appendChild(div);
  });
}

// ✅ Show movie details modal
async function showMovieDetails(id) {
  modal.classList.remove("hidden");
  try {
    const data = await fetchMovieDetails(id);
    movieDetails.innerHTML = `
      <h2>${data.Title} (${data.Year})</h2>
      <p><b>Genre:</b> ${data.Genre}</p>
      <p><b>Plot:</b> ${data.Plot}</p>
      <p><b>IMDB Rating:</b> ⭐ ${data.imdbRating}</p>
      <img src="${data.Poster}" width="100%">
    `;
  } catch (error) {
    movieDetails.innerHTML = `<p>${error}</p>`;
  }
}

// ✅ Favorites feature (localStorage)
function toggleFavorite(id) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  if (favorites.includes(id)) {
    favorites = favorites.filter(fav => fav !== id);
    alert("Removed from favorites");
  } else {
    favorites.push(id);
    alert("Added to favorites");
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// ✅ Event listeners
searchBtn.addEventListener("click", () => {
  const keyword = searchInput.value.trim();
  if (!keyword) return;
  currentSearch = keyword;
  currentPage = 1;
  searchMovies(keyword);
});

loadMoreBtn.addEventListener("click", () => {
  currentPage++;
  searchMovies(currentSearch, currentPage);
});

closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

// ✅ Load favorites from localStorage on startup
window.addEventListener("load", () => {
  console.log("Favorites:", JSON.parse(localStorage.getItem("favorites")) || []);
});
