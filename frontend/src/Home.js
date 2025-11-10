import React from "react";
import "./Home.css";
import { Link } from "react-router-dom";

const Home = () => {
  const recommendedMovies = [
    {
      id: 1,
      title: "Inception",
      description:
        "A skilled thief enters the dreams of others to steal secrets.",
      image:
        "https://m.media-amazon.com/images/I/81p+xe8cbnL._AC_UF894,1000_QL80_.jpg",
    },
    {
      id: 2,
      title: "Interstellar",
      description:
        "A team of explorers travel through a wormhole in space to ensure humanity's survival.",
      image:
        "https://i.pinimg.com/originals/11/1c/5c/111c5c9ad99661af2d80e38948cf29d8.jpg",
    },
    {
      id: 3,
      title: "The Dark Knight",
      description:
        "Batman faces the Joker in a battle for Gotham’s soul.",
      image:
        "https://c8.alamy.com/comp/2K4TK2N/movie-poster-the-dark-knight-2008-2K4TK2N.jpg",
    },
    {
      id: 4,
      title: "Avatar: The Way of Water",
      description:
        "Jake Sully and Neytiri fight to protect their family and their planet.",
      image:
        "https://tse1.mm.bing.net/th/id/OIP.nsvkt_RX8zt-pmN8bTMnLgHaKu?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3",
    },
    {
      id: 5,
      title: "Oppenheimer",
      description:
        "The story of J. Robert Oppenheimer and the creation of the atomic bomb.",
      image:
        "https://assets-prd.ignimgs.com/2022/07/21/oppenheimer-poster-1658411601593.jpeg",
    },
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            Welcome to <span className="highlight">MovieBox</span>
          </h1>
          <p>
            Discover the latest and most popular movies around the world.  
            Get personalized recommendations and start exploring today!
          </p>
          <Link to="/movies" className="hero-btn">
            Explore Movies
          </Link>
        </div>
      </section>

      {/* Recommended Movies */}
      <section className="recommendations">
        <h2>🔥 Recommended Movies</h2>
        <div className="movie-grid">
          {recommendedMovies.map((movie) => (
            <div key={movie.id} className="movie-card">
              <img src={movie.image} alt={movie.title} />
              <div className="movie-info">
                <h3>{movie.title}</h3>
                <p>{movie.description}</p>
                <Link to="/movies" className="watch-btn">
                  Watch Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2>🎥 Why MovieBox?</h2>
        <div className="features-grid">
          <div className="feature">
            <h3>Personalized Suggestions</h3>
            <p>
              Our system recommends movies based on your interests and viewing
              history.
            </p>
          </div>
          <div className="feature">
            <h3>Watch Anytime</h3>
            <p>
              Access your favorite movies anytime, anywhere, on any device.
            </p>
          </div>
          <div className="feature">
            <h3>Community Reviews</h3>
            <p>
              See what other users are watching and join the conversation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
