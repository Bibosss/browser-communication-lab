import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import Content from './Content';

const TaskFour = () => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    const handleStorage = event => {
      if (event.key === 'theme') {
        setTheme(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleToggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <div className={theme === 'dark' ? 'dark-mode' : 'light-mode'}>
      <h1>Theme Sync Example</h1>
      <ThemeToggle current={theme} onToggle={handleToggleTheme} />
      <Content theme={theme} />
    </div>
  );
};

export default TaskFour;
