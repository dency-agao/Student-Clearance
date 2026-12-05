const SIZES = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" };

const Spinner = ({ size = "md" }) => (
  <div
    className={`${SIZES[size]} rounded-full border-2 border-t-transparent animate-spin`}
    style={{ borderColor: "#A67C52", borderTopColor: "transparent" }}
  />
);

const LoadingSpinner = ({ fullPage = false, size = "md", text = "Loading…" }) => {
  if (fullPage) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3"
        style={{ backgroundColor: "#F7F3ED" }}
      >
        <Spinner size={size} />
        {text && <p className="text-sm" style={{ color: "#887B6D" }}>{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <Spinner size={size} />
      {text && <p className="text-sm" style={{ color: "#887B6D" }}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
