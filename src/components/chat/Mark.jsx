/** The assistant's sign: three layers, like the drawings of the products. They move while it thinks. */
export default function Mark({ thinking = false, className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`chat-mark shrink-0 ${thinking ? "is-thinking" : ""} ${className}`}>
      {[21.5, 16, 10.5].map((y, index) => (
        <path key={y} d={`M16 ${y - 7}L28.4 ${y}L16 ${y + 7}L3.6 ${y}Z`} style={{ "--step": index }} />
      ))}
    </svg>
  );
}
