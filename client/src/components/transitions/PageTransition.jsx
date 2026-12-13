const PageTransition = ({ children, className }) => (
  <div className={`animate-[page-enter_0.3s_ease-out] ${className || ""}`}>
    {children}
  </div>
);

export default PageTransition;