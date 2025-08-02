const ThemeToggle = ({ current, onToggle }) => {
  return (
    <div>
      <button onClick={onToggle}>
        Switch to {current === 'light' ? 'dark' : 'light'}
      </button>
    </div>
  );
};

export default ThemeToggle;
