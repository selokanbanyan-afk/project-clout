import './Placeholder.css';

type PlaceholderProps = {
  label: string;
  /** Height in pixels. Ignored if `aspectRatio` is set. */
  height?: number;
  /** e.g. "1 / 2" for a 64×128 character */
  aspectRatio?: string;
};

/** A dashed grey box marking where real art or a feature will go later. */
export function Placeholder({ label, height = 120, aspectRatio }: PlaceholderProps) {
  const style = aspectRatio
    ? { aspectRatio, width: '100%', maxWidth: 220, margin: '0 auto' }
    : { height };
  return (
    <div className="placeholder" style={style}>
      <span>{label}</span>
    </div>
  );
}
