import { useEffect, useState } from 'react';
import Dashboard from './Dashboard';
import LoginPage from './LoginPage';
import { authChannel } from './broadcast';

const TaskThree = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('login') === 'true'
  );

  useEffect(() => {
    const handleMessage = event => {
      if (event.data === 'login') {
        setIsLoggedIn(true);
        localStorage.setItem('login', 'true');
      } else if (event.data === 'logout') {
        setIsLoggedIn(false);
        localStorage.setItem('login', 'false');
      }
    };

    authChannel.addEventListener('message', handleMessage);

    return () => {
      authChannel.removeEventListener('message', handleMessage);
    };
  }, []);

  const onLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem('login', 'true');
    authChannel.postMessage('login');
  };

  const onLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('login', 'false');
    authChannel.postMessage('logout');
  };

  return (
    <div>
      {isLoggedIn ? (
        <Dashboard onLogout={onLogout} />
      ) : (
        <LoginPage onLogin={onLogin} />
      )}
    </div>
  );
};

export default TaskThree;
