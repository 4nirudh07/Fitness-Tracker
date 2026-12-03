/**
 * Cinematic obsidian studio hero banner shared across authenticated module pages.
 */
function ModuleHero({
  image,
  imagePosition = 'center 30%',
  imageFit = 'cover',
  kicker,
  title,
  subtitle,
  actions,
  children,
}) {
  return (
    <section className="studio-hero">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          style={{ objectPosition: imagePosition, objectFit: imageFit }}
          className={`studio-hero-img ${
            imageFit === 'contain' ? 'is-contain' : ''
          }`}
        />
      )}
      <div className="studio-hero-scrim" />
      <div className="studio-hero-grid" />

      <div className="studio-hero-content">
        <div className="studio-hero-top">
          <div>
            {kicker && <p className="studio-kicker">{kicker}</p>}
            <h1 className="studio-title">{title}</h1>
            {subtitle && <p className="studio-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="module-actions">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

export default ModuleHero;
