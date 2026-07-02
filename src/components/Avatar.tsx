export default function Avatar({
  photoFile,
  name,
  size = 40,
}: {
  photoFile: string | null;
  name: string;
  size?: number;
}) {
  const style = { width: size, height: size };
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
        className="flex shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-medium text-neutral-500"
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
      className="shrink-0 rounded-full object-cover"
    />
  );
}
