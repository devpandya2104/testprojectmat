export default function Avatar({
  photoFile,
  name,
  size = 40,
  shape = "circle",
}: {
  photoFile: string | null;
  name: string;
  size?: number;
  shape?: "circle" | "square";
}) {
  const style = { width: size, height: size, fontSize: Math.max(12, size * 0.34) };
  const roundedClass = shape === "circle" ? "rounded-full" : "rounded-2xl";

  if (!photoFile) {
    const initials = name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    return (
      <div
        style={style}
        className={`flex shrink-0 items-center justify-center ${roundedClass} bg-gradient-to-br from-rose-100 to-rose-200 font-semibold text-rose-500`}
      >
        {initials}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/photo/${photoFile}`}
      alt={name}
      loading="lazy"
      style={style}
      className={`shrink-0 ${roundedClass} border-2 border-white object-cover shadow-sm`}
    />
  );
}
