import { useCallback, useRef, useState } from 'react';
import css from './TaskFive.module.css';
import { debounce } from '../../articles-api';

const apiKey = import.meta.env.VITE_API_KEY;
const apiHost = import.meta.env.VITE_API_HOST;

const TaskFive = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const searchVideos = useCallback(async query => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    console.log('Searching for: ', query);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://yt-api.p.rapidapi.com/search?query=${encodeURIComponent(
          query
        )}`,
        {
          method: 'GET',
          headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': apiHost },
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (data?.data) {
        setResults(data.data);
      } else {
        setResults([]);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('❌ Request denied');
        setError('Request failed');
      } else {
        console.error('❗ Request error', error);
        setError('Uploading error');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const debounceSearch = useRef(debounce(searchVideos, 500)).current;

  const handleInputChange = event => {
    setSearchQuery(event.target.value);
    debounceSearch(event.target.value);
  };

  return (
    <div className={css.container}>
      <input
        className={css.input}
        type="text"
        placeholder="Search YouTube videos..."
        value={searchQuery}
        onChange={handleInputChange}
      />

      {loading && <p className={css.loading}>Uploading...</p>}

      {error && <p className={css.error}>{error}</p>}

      <ul className={css.results}>
        {results
          .filter(item => item.type === 'video')
          .map(video => (
            <li key={video.videoId} className={css.item}>
              <img src={video.thumbnail?.[0]?.url} alt={video.title} />
              <div>{video.title}</div>
            </li>
          ))}
      </ul>
    </div>
  );
};

export default TaskFive;
