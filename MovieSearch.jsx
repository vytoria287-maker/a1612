import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

export default function MovieSearch() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("spider man");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Sem chave, não fazemos chamadas à API.
    if (!API_KEY || API_KEY === "sua_chave_aqui") {
      setError("Configure sua chave da OMDb no arquivo .env para pesquisar.");
      setMovies([]);
      return;
    }

    // Evita consultar a API enquanto o campo ainda está sendo digitado.
    const delayDebounce = setTimeout(async () => {
      const searchTerm = query.trim();

      if (!searchTerm) {
        setMovies([]);
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}&type=movie`
        );

        if (!response.ok) {
          throw new Error("Não foi possível acessar o serviço OMDb.");
        }

        const data = await response.json();

        if (data.Response === "True") {
          setMovies(data.Search || []);
        } else {
          setMovies([]);
          setError(data.Error || "Nenhum filme encontrado.");
        }
      } catch (err) {
        setMovies([]);
        setError(err.message || "Ocorreu um erro ao buscar filmes.");
      } finally {
        setLoading(false);
      }
    }, 800);

    // Se o usuário digitar novamente antes de 800 ms, cancela a busca anterior.
    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <main className="page">
      <section className="card">
        <header className="header">
          <span className="eyebrow">CATÁLOGO DE CINEMA</span>
          <h1>Busca de filmes</h1>
          <p>Digite o nome de um filme para pesquisar no catálogo OMDb.</p>
        </header>

        <label className="search-label" htmlFor="movie-search">
          Nome do filme
        </label>
        <input
          id="movie-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ex.: Spider-Man"
          autoComplete="off"
        />

        {loading && <p className="status">Carregando filmes...</p>}
        {!loading && error && <p className="status error">{error}</p>}

        {!loading && !error && movies.length > 0 && (
          <>
            <p className="result-count">
              {movies.length} resultado(s) encontrado(s)
            </p>
            <ul className="movie-list">
              {movies.map((movie) => (
                <li className="movie-item" key={movie.imdbID}>
                  <img
                    src={
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://placehold.co/90x130?text=Sem+poster"
                    }
                    alt={`Pôster de ${movie.Title}`}
                  />
                  <div>
                    <strong>{movie.Title}</strong>
                    <span>{movie.Year}</span>
                    <small>Tipo: {movie.Type}</small>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {!loading && !error && query.trim() === "" && (
          <p className="status">Digite um título para começar a busca.</p>
        )}

        <footer>Dados fornecidos pela API OMDb.</footer>
      </section>
    </main>
  );
}