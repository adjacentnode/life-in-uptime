/** The painted sky that opens every page. */
export default function PageTop({ title, children, wide = false }: { title: React.ReactNode; children?: React.ReactNode; wide?: boolean }) {
  return (
    <header className="sky">
      <div className={`mx-auto px-5 pb-14 pt-32 sm:px-8 sm:pb-16 sm:pt-36 ${wide ? "max-w-[1240px]" : "max-w-[860px]"}`}>
        <h1 className="title-xl max-w-[18ch]">{title}</h1>
        {children}
      </div>
    </header>
  );
}
