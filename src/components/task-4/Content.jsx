const Content = ({ theme }) => {
  return (
    <div>
      <p>Current theme: {theme}</p>
      <p>
        This is some content. The background and text color will sync across
        tabs when you change the theme.
      </p>
    </div>
  );
};

export default Content;
