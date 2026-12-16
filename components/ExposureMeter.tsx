export default function ExposureMeter({ score, shielded }: { score: number; shielded: boolean }) {
  return (
    <div className="meter" role="img" aria-label={`Key exposure ${score} out of 10`}>
      {Array.from({ length: 10 }, (_, i) => {
        const cls = shielded ? "dot ring" : i < score ? "dot on" : "dot";
        return <i key={i} className={cls} style={{ ["--i" as string]: i }} />;
      })}
    </div>
  );
}
