import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Movies.css";

const Movies = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let user = null;
    try {
      const userData = localStorage.getItem("auth_user");
      user = userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error parsing user data:", error);
      localStorage.removeItem("auth_user");
    }

    const token = localStorage.getItem("auth_token");

    if (!user || !token) {
      navigate("/login");
    }
  }, [navigate]);

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [recommendedUsers, setRecommendedUsers] = useState([]);
  const [userAge, setUserAge] = useState(null);
  const [userGenres, setUserGenres] = useState([]);

  const API_KEY = "288b36477ab501561183e4d23e242a4d";
  const BASE_URL = "https://api.themoviedb.org/3";
  const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const userData = localStorage.getItem("auth_user");

      if (!token || !userData) return;

      const response = await fetch("http://localhost:5001/api/user-info", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserAge(data.user.age);
        setUserGenres(data.user.genres || []);
      } else {
        const user = JSON.parse(userData);
        setUserAge(user.age);
        setUserGenres(user.genres || []);
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
    }
  };

  // ✅ Age appropriateness check based on ML prediction labels
  const isAgeAppropriate = (movieAgeGroup, userAge) => {
    if (!userAge || !movieAgeGroup) return true;

    const normalized = movieAgeGroup.toLowerCase().trim();

    if (normalized.includes("all ages") || normalized.includes("5+")) {
      return userAge >= 5;
    } else if (normalized.includes("teens") || normalized.includes("13+")) {
      return userAge >= 13;
    } else if (normalized.includes("16+")) {
      return userAge >= 16;
    } else if (normalized.includes("18+") || normalized.includes("adult")) {
      return userAge >= 18;
    }

    // Default case if prediction label is unknown
    return true;
  };

  const hasGenreMatch = (movieGenres) => {
    if (!userGenres || userGenres.length === 0) return true;
    const movieGenreLower = movieGenres.map((g) => g.toLowerCase());
    const userGenreLower = userGenres.map((g) => g.toLowerCase());
    return movieGenreLower.some((m) =>
      userGenreLower.some((u) => m.includes(u) || u.includes(m))
    );
  };

  const fetchGenres = async () => {
    const genreResponse = await fetch(
      `${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=en-US`
    );
    const genreData = await genreResponse.json();
    const genreMap = {};
    genreData.genres.forEach((g) => (genreMap[g.id] = g.name));
    return genreMap;
  };

  // 🎬 Fetch movies with ML prediction
  const fetchMovies = async () => {
    try {
      setLoading(true);
      const genreMap = await fetchGenres();

      const movieResponse = await fetch(
        `${BASE_URL}/movie/upcoming?api_key=${API_KEY}&language=te-IN&page=1`
      );
      const movieData = await movieResponse.json();

      const moviesWithDetails = await Promise.all(
        movieData.results.map(async (movie) => {
          const certResponse = await fetch(
            `${BASE_URL}/movie/${movie.id}/release_dates?api_key=${API_KEY}`
          );
          const certData = await certResponse.json();
          const certInfo =
            certData.results.find((r) => r.iso_3166_1 === "IN") ||
            certData.results.find((r) => r.iso_3166_1 === "US");

          const certification =
            certInfo && certInfo.release_dates.length > 0
              ? certInfo.release_dates[0].certification
              : "N/A";

          const genreNames = movie.genre_ids
            .map((id) => genreMap[id])
            .filter(Boolean);

          const detailsRes = await fetch(
            `${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}&language=en-US`
          );
          const detailsData = await detailsRes.json();

          // 🎯 Direct Flask API call
          const predictRes = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              genre: genreNames.join(", "),
              description: detailsData.overview || "",
              releaseYear: movie.release_date
                ? parseInt(movie.release_date.split("-")[0])
                : 2025,
              avgRating:
                typeof movie.vote_average === "number"
                  ? movie.vote_average
                  : 7.0,
              minAgeRequired:
                certification === "A"
                  ? 18
                  : certification === "UA" || certification === "PG-13"
                  ? 13
                  : 7,
            }),
          });

          const predictData = await predictRes.json();
          const ageGroup = predictData.prediction || "All Ages (5+)";

          return {
            ...movie,
            overview: detailsData.overview || "No description available.",
            certification,
            genres: genreNames,
            ageGroup,
          };
        })
      );

      setMovies(moviesWithDetails);
    } catch (error) {
      console.error("Error fetching movie data:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔍 Search movies with ML prediction
  const searchMovies = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      setSearching(true);
      const genreMap = await fetchGenres();

      const response = await fetch(
        `${BASE_URL}/search/movie?api_key=${API_KEY}&language=te-IN&query=${encodeURIComponent(
          query
        )}&page=1&include_adult=false`
      );
      const data = await response.json();

      const searchResults = await Promise.all(
        data.results.map(async (movie) => {
          const certResponse = await fetch(
            `${BASE_URL}/movie/${movie.id}/release_dates?api_key=${API_KEY}`
          );
          const certData = await certResponse.json();
          const certInfo =
            certData.results.find((r) => r.iso_3166_1 === "IN") ||
            certData.results.find((r) => r.iso_3166_1 === "US");

          const certification =
            certInfo && certInfo.release_dates.length > 0
              ? certInfo.release_dates[0].certification
              : "N/A";

          const genreNames = movie.genre_ids
            .map((id) => genreMap[id])
            .filter(Boolean);

          const detailsRes = await fetch(
            `${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}&language=en-US`
          );
          const detailsData = await detailsRes.json();

          const predictRes = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              genre: genreNames.join(", "),
              description: detailsData.overview || "",
              releaseYear: movie.release_date
                ? parseInt(movie.release_date.split("-")[0])
                : 2025,
              avgRating:
                typeof movie.vote_average === "number"
                  ? movie.vote_average
                  : 7.0,
              minAgeRequired:
                certification === "A"
                  ? 18
                  : certification === "UA" || certification === "PG-13"
                  ? 13
                  : 7,
            }),
          });

          const predictData = await predictRes.json();
          const ageGroup = predictData.prediction || "All Ages (5+)";

          return {
            ...movie,
            overview: detailsData.overview || "No description available.",
            certification,
            genres: genreNames,
            ageGroup,
          };
        })
      );

      setMovies(searchResults);
      if (searchResults.length > 0) {
        fetchRecommendedUsers(searchResults[0].ageGroup);
      } else {
        setRecommendedUsers([]);
      }
    } catch (error) {
      console.error("Error searching movies:", error);
    } finally {
      setSearching(false);
    }
  };

  const fetchRecommendedUsers = async (ageGroup) => {
    try {
      const res = await fetch(
        `http://localhost:5001/api/recommend-users?ageGroup=${encodeURIComponent(
          ageGroup
        )}`
      );
      const data = await res.json();
      setRecommendedUsers(data.users);
    } catch (error) {
      console.error("Error fetching recommended users:", error);
    }
  };

  useEffect(() => {
    fetchUserInfo();
    fetchMovies();
  }, []);

  return (
    <div className="movies-container">
      <h1 className="title">🎬 Upcoming Telugu Movies</h1>

      <form onSubmit={searchMovies} className="search-bar">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies..."
        />
        <button type="submit">Search</button>
      </form>

      {searching && <p className="loading-text">Searching movies...</p>}

      {loading ? (
        <p className="loading-text">Loading upcoming Telugu movies...</p>
      ) : movies.length === 0 ? (
        <p className="no-results">No movies found.</p>
      ) : (
        <div className="movie-grid">
          {movies.map((movie) => {
            const ageAppropriate = isAgeAppropriate(movie.ageGroup, userAge);
            const genreMatch = hasGenreMatch(movie.genres);
            const showWarning = !ageAppropriate || !genreMatch;

            return (
              <div
                key={movie.id}
                className={`movie-card ${showWarning ? "warning-card" : ""}`}
              >
                <img
                  src={
                    movie.poster_path
                      ? `${IMAGE_BASE_URL}${movie.poster_path}`
                      : "https://via.placeholder.com/500x750?text=No+Image"
                  }
                  alt={movie.title}
                />
                <div className="movie-details">
                  <h2>{movie.title}</h2>
                  <p>📅 Release: {movie.release_date}</p>
                  <p>🎭 Genres: {movie.genres.join(", ") || "N/A"}</p>
                  <p>👨‍👩‍👧 Recommended Age: {movie.ageGroup}</p>
                  <p>
                    ⭐ Rating:{" "}
                    {typeof movie.vote_average === "number"
                      ? movie.vote_average.toFixed(1)
                      : "N/A"}
                    /10
                  </p>

                  {showWarning && (
                    <div className="warning-message">
                      <p>
                        ⚠️ Not suitable for your age or preferences — please
                        choose a different movie.
                      </p>
                    </div>
                  )}

                  <p className="overview">
                    <strong>📝 Overview:</strong>{" "}
                    {movie.overview || "No description available."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Movies;
