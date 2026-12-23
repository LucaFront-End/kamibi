import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useWixProduct } from '../hooks/useWixProducts';
import { useSEO } from '../hooks/useSEO';
import { ProductGallery } from '../components/product/ProductGallery';
import { UsageGuide } from '../components/product/UsageGuide';
import { BenefitsSection } from '../components/product/BenefitsSection';
import { WhyChooseUs } from '../components/product/WhyChooseUs';
import { ReviewsSection } from '../components/product/ReviewsSection';
import { ComplementsSection } from '../components/product/ComplementsSection';
import { SimilarProducts } from '../components/product/SimilarProducts';
import { ArborDayTribute, ArborTreeSeal } from '../components/product/ArborDayTribute';
import { PageTransition } from '../components/layout/PageTransition';
import { ScrollReveal } from '../components/ui/ScrollReveal';
import { MagneticButton } from '../components/ui/MagneticButton';
import './ProductPage.css';

export const ProductPage = () => {
  const { slug } = useParams();
  const location = useLocation();
  const { t, locale } = useTranslation();
  const { addToCart, isLoading: cartLoading } = useCart();
  const { product, loading, error } = useWixProduct(slug);

  // Dynamic SEO linked to Wix product data
  const cleanTitle = product?.name || '';
  const seoTitleEn = product?.seoTitle || (cleanTitle ? `${cleanTitle} | Kamibi Store Urn of Ashes` : 'Kamibi Store Urn of Ashes');
  const seoTitleEs = product?.seoTitle || (cleanTitle ? `${cleanTitle} | Kamibi Store Urn of Ashes` : 'Kamibi Store Urn of Ashes');

  const defaultDescEn = cleanTitle
    ? `Buy ${cleanTitle} at Kamibi Store. Premium eco-friendly biodegradable urn for water and earth burial. 100% natural, plastic-free. Free shipping across USA & Canada.`
    : 'Discover premium biodegradable urns for human ashes at Kamibi Store. Eco friendly urns with free shipping across USA and Canada.';
  const defaultDescEs = cleanTitle
    ? `Compra ${cleanTitle} en Kamibi Store. Urna biodegradable ecológica para entierro en agua y tierra. 100% natural, libre de plástico. Envío gratis en USA y Canadá.`
    : 'Descubre urnas biodegradables ecológicas para cenizas humanas en Kamibi Store. Envío gratis en USA y Canadá.';

  const seoDescEn = product?.seoDescription || product?.shortDescription || product?.tagline || defaultDescEn;
  const seoDescEs = product?.seoDescription || product?.shortDescription || product?.tagline || defaultDescEs;
  const seoImage = product?.images?.[0] || 'https://kamibistore.com/images/kamibi-logo-dark.png';

  const productSchema = product ? {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: product.images || [],
    description: product.description ? product.description.slice(0, 300) : product.name,
    sku: product.numericId || product.id,
    brand: {
      '@type': 'Brand',
      name: 'Kamibi',
    },
    offers: {
      '@type': 'Offer',
      url: `https://kamibistore.com/product/${product.slug || slug}`,
      priceCurrency: 'USD',
      price: product.price || 0,
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock?.inStock !== false
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Kamibi Store',
      },
    },
  } : null;

  useSEO({
    titleEn: seoTitleEn,
    titleEs: seoTitleEs,
    descEn: seoDescEn,
    descEs: seoDescEs,
    locale,
    image: seoImage,
    type: 'product',
    keywords: product?.seoKeywords || 'biodegradable urns, eco friendly urns, water burial urns, natural burial urns, kamibi',
    canonical: `https://kamibistore.com/product/${slug}`,
    schema: productSchema,
  });

  // Fetch the mini-urns product for the sharing set option
  const isMiniUrn = slug === 'mini-biodegradables-urn-set' || slug === 'mini-urn-set-ocean-biodegradables' || slug === 'mini-urns';
  const miniSlug = (slug?.includes('aqua') || slug?.includes('water') || slug?.includes('ocean'))
    ? 'mini-urn-set-ocean-biodegradables'
    : 'mini-biodegradables-urn-set';
  const { product: miniUrnsProduct } = useWixProduct(!isMiniUrn ? miniSlug : null);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('guide'); // 'guide' | 'benefits' | 'whyUs'
  const [isAdding, setIsAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [addSharingSet, setAddSharingSet] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  // Controls which image is shown in the gallery (syncs with variant selection)
  const [galleryActiveIdx, setGalleryActiveIdx] = useState(0);


  // Sync scroll detection for mobile sticky action bar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync body class so floating widgets lift above the sticky buy bar on mobile
  useEffect(() => {
    document.body.classList.toggle('has-sticky-buy-bar', showStickyBar);
    return () => document.body.classList.remove('has-sticky-buy-bar');
  }, [showStickyBar]);

  // Reset state when product loads or URL ?variant= query changes
  useEffect(() => {
    if (product) {
      const params = new URLSearchParams(location.search);
      const requestedVariant = params.get('variant');
      const variantList = product.variantObjects || [];

      let chosenVo = null;
      if (requestedVariant && variantList.length > 0) {
        const target = requestedVariant.trim().toLowerCase();
        chosenVo = variantList.find(
          (v) =>
            v.label?.trim().toLowerCase() === target ||
            v.value?.trim().toLowerCase() === target
        );
      }

      if (!chosenVo && product.defaultVariant && variantList.length > 0) {
        chosenVo = variantList.find((v) => v.label === product.defaultVariant);
      }

      if (!chosenVo) {
        chosenVo =
          variantList[0] ??
          (product.variants?.[0] ? { label: product.variants[0], image: null } : null);
      }

      setSelectedVariant(chosenVo ? chosenVo.label : null);

      // Jump gallery to the chosen variant's image if available
      if (chosenVo?.image) {
        const idx = product.images.indexOf(chosenVo.image);
        setGalleryActiveIdx(idx !== -1 ? idx : 0);
      } else {
        setGalleryActiveIdx(0);
      }
      setQuantity(1);
      setAddSharingSet(false);
      setIsDescExpanded(false);
    }
    window.scrollTo(0, 0);
  }, [product, location.search]);

  // Keep selectedVariant synced when user clicks a thumbnail in ProductGallery
  const handleGalleryIdxChange = (idx) => {
    setGalleryActiveIdx(idx);
    if (!product?.images?.[idx] || !Array.isArray(product?.variantObjects)) return;
    const imgUrl = product.images[idx];
    const matchedVo = product.variantObjects.find(
      (vo) => vo.image === imgUrl || (Array.isArray(vo.allImages) && vo.allImages.includes(imgUrl))
    );
    if (matchedVo?.label) {
      setSelectedVariant(matchedVo.label);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setIsAdding(true);
    
    try {
      await addToCart(product, quantity, selectedVariant);

      // Also add mini-urns sharing set if toggled
      if (addSharingSet && miniUrnsProduct) {
        // Use the first variant of the mini urns
        const miniVariant = miniUrnsProduct.variants?.[0] || null;
        await addToCart(miniUrnsProduct, 1, miniVariant);
      }

      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2000);
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setIsAdding(false);
    }
  };

  // Loading state — skeleton that mimics the product layout
  if (loading) {
    return (
      <div className="product-page" style={{ paddingTop: 'var(--nav-height, 80px)' }}>
        <section className="product-showcase-section container">
          <div className="product-showcase-grid">
            <div>
              <div className="skeleton-pulse" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius-lg, 12px)', width: '100%' }}></div>
            </div>
            <div className="product-purchase-details" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '2rem' }}>
              <div className="skeleton-pulse" style={{ height: '14px', width: '120px', borderRadius: '4px' }}></div>
              <div className="skeleton-pulse" style={{ height: '32px', width: '70%', borderRadius: '4px' }}></div>
              <div className="skeleton-pulse" style={{ height: '22px', width: '100px', borderRadius: '4px' }}></div>
              <div className="skeleton-pulse" style={{ height: '14px', width: '100%', borderRadius: '4px', marginTop: '0.5rem' }}></div>
              <div className="skeleton-pulse" style={{ height: '14px', width: '95%', borderRadius: '4px' }}></div>
              <div className="skeleton-pulse" style={{ height: '14px', width: '80%', borderRadius: '4px' }}></div>
              <div className="skeleton-pulse" style={{ height: '48px', width: '100%', borderRadius: '8px', marginTop: '1.5rem' }}></div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="product-not-found container section-padding text-center">
        <h2 className="heading-section">
          ⚠️ {locale === 'es' ? 'Error al cargar el producto' : 'Error loading product'}
        </h2>
        <p className="text-body">{error}</p>
        <Link to="/store" className="back-link">
          {locale === 'es' ? 'Volver a la Colección' : 'Return to Collection'}
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-not-found container section-padding text-center">
        <h2 className="heading-section">
          {locale === 'es' ? 'Producto no encontrado' : 'Product not found'}
        </h2>
        <Link to="/store" className="back-link">
          {locale === 'es' ? 'Volver a la Colección' : 'Return to Collection'}
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="product-page">
        {/* Core Product Presentation */}
        <section className="product-showcase-section container">
          <div className="product-showcase-grid">
            {/* Gallery Column — Sticky throughout the entire showcase section */}
            <div className="product-gallery-col">
              <div className="product-gallery-sticky">
                <ProductGallery
                  images={product.images}
                  name={product.name}
                  activeIdx={galleryActiveIdx}
                  onActiveIdxChange={handleGalleryIdxChange}
                />
              </div>
            </div>

            {/* Product Details & Selection Column */}
            <div className="product-purchase-details">
              <span className="text-label product-purchase-category">
                {t(`store.filters.${product.category}`)}
              </span>
              
              <h1 className="heading-display product-purchase-title">{product.name}</h1>
              
              <div className="product-purchase-price-wrapper">
                <span className="product-purchase-price">${product.price.toFixed(2)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="product-purchase-original-price">${product.originalPrice.toFixed(2)}</span>
                    <span className="product-purchase-discount-tag">
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% {locale === 'es' ? 'de ahorro' : 'OFF'}
                    </span>
                  </>
                )}
              </div>

              {/* 1. Elección de variable (Sleeves / Bands / Customizer) */}
              {product.variants && product.variants.length > 0 && (
                <div className="product-customizer-card">
                  <div className="customizer-header">
                    <span className="text-label customizer-badge">
                      {locale === 'en' ? 'Personalization' : 'Personalización'}
                    </span>
                    <p className="customizer-subtitle text-body">
                      {locale === 'en' 
                        ? 'Interchangeable sleeves & bands' 
                        : 'Cenefas y cintas intercambiables'}
                    </p>
                  </div>

                  {/* Sleeve / Band Swatches */}
                  <div className="product-purchase-options">
                    <span className="text-label option-label">
                      {locale === 'en' ? 'Select Sleeve / Band Design' : 'Seleccionar Diseño de Cenefa / Cinta'}
                      {selectedVariant && (
                        <span className="option-selected-label"> — {selectedVariant}</span>
                      )}
                    </span>
                    {(() => {
                      const variantItems =
                        product.variantObjects ||
                        product.variants.map((v) => ({ label: v, image: null }));
                      const fitSingleRow = variantItems.length > 0 && variantItems.length <= 5;
                      return (
                        <div
                          className={`variant-swatches ${fitSingleRow ? 'variant-swatches--fit' : ''}`}
                          style={fitSingleRow ? { '--swatch-cols': variantItems.length } : undefined}
                        >
                          {variantItems.map((v) => {
                            const hasImg = Boolean(v.image);
                            return (
                              <button
                                key={v.label}
                                onClick={() => {
                                  setSelectedVariant(v.label);
                                  if (v.image) {
                                    const idx = product.images.indexOf(v.image);
                                    setGalleryActiveIdx(idx !== -1 ? idx : 0);
                                  }
                                }}
                                className={`swatch-btn ${selectedVariant === v.label ? 'active' : ''} ${hasImg ? 'has-variant-img' : ''}`}
                                title={hasImg ? (locale === 'en' ? 'View image' : 'Ver imagen') : v.label}
                              >
                                {hasImg ? (
                                  <span className="swatch-img-preview">
                                    <img src={v.image} alt={v.label} className="swatch-thumb" />
                                    <span className="swatch-label">{v.label}</span>
                                  </span>
                                ) : (
                                  v.label
                                )}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* 2. Upgrade: Set para Compartir — 4 Mini Urnas */}
              {!isMiniUrn && miniUrnsProduct && (
                <div
                  className={`sharing-set-card ${addSharingSet ? 'active' : ''}`}
                  onClick={() => setAddSharingSet(!addSharingSet)}
                  role="button"
                  tabIndex={0}
                >
                  <div className={`sharing-set-checkbox ${addSharingSet ? 'checked' : ''}`}>
                    {addSharingSet && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  <div className="sharing-set-info">
                    <div className="sharing-set-top-row">
                      <span className="sharing-set-title">
                        {locale === 'en'
                          ? 'Add Sharing Set — 4 Mini Urns'
                          : 'Agregar Set para Compartir — 4 Mini Urnas'}
                      </span>
                      <span className="sharing-set-price">
                        +${miniUrnsProduct.price?.toFixed(2)}
                      </span>
                    </div>
                    <span className="sharing-set-desc text-body">
                      {locale === 'en'
                        ? 'Share portions with loved ones across the world'
                        : 'Comparte porciones con seres queridos en todo el mundo'}
                    </span>
                  </div>
                </div>
              )}

              {/* 3. Acciones de compra (Cantidad + Agregar al Carrito) */}
              <div className="product-purchase-actions">
                <div className="quantity-adjuster">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="qty-btn"
                  >
                    -
                  </button>
                  <span className="qty-val">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="qty-btn"
                  >
                    +
                  </button>
                </div>

                <MagneticButton
                  variant="primary"
                  onClick={handleAddToCart}
                  className={`purchase-add-btn ${addedSuccess ? 'success' : ''}`}
                  disabled={isAdding || cartLoading}
                >
                  {isAdding ? (
                    <span className="btn-spinner"></span>
                  ) : addedSuccess ? (
                    <span className="success-icon-wrap">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {t('product.added')}
                    </span>
                  ) : (
                    t('product.addToCart')
                  )}
                </MagneticButton>
              </div>

              {/* Arbor Day Foundation — 1 Tree Planted + Official Greeting Card Perk */}
              <div
                className="arbor-inline-perk"
                role="button"
                tabIndex={0}
                onClick={() => {
                  const el = document.getElementById('arbor-day-tribute');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const el = document.getElementById('arbor-day-tribute');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
              >
                <div className="arbor-inline-seal">
                  <ArborTreeSeal size={20} />
                </div>
                <div className="arbor-inline-text">
                  <strong className="arbor-inline-title">
                    {locale === 'es'
                      ? '1 Árbol Plantado · Arbor Day Foundation'
                      : '1 Tree Planted · Arbor Day Foundation'}
                  </strong>
                  <span className="arbor-inline-desc arbor-inline-desc--desktop">
                    {locale === 'es'
                      ? 'Con cada urna biodegradable recibes una Greeting Card oficial en honor a tu familiar.'
                      : 'With every biodegradable urn, you receive an official Give-A-Tree® Greeting Card in their honor.'}
                  </span>
                  <span className="arbor-inline-desc arbor-inline-desc--mobile">
                    {locale === 'es'
                      ? 'Incluye Greeting Card conmemorativa oficial.'
                      : 'Includes official Give-A-Tree® greeting card.'}
                  </span>
                </div>
                <span className="arbor-inline-btn">
                  {locale === 'es' ? 'Ver' : 'Card'} ↓
                </span>
              </div>

              {/* Bullet Features */}
              {product.features && product.features.length > 0 && (
                <ul className="product-quick-bullets">
                  {(locale === 'en' ? product.featuresEn : product.features).map((feat, idx) => (
                    <li key={idx}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="bullet-check">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* 4. Descripción detallada — compacta y desplegable */}
              <div className="product-desc-wrapper">
                <div
                  className={`product-purchase-desc text-body product-description-html ${
                    isDescExpanded ? 'is-expanded' : 'is-collapsed'
                  }`}
                  dangerouslySetInnerHTML={{
                    __html: locale === 'en'
                      ? product.descriptionHtmlEn || product.descriptionEn
                      : product.descriptionHtml || product.description,
                  }}
                />
                <button
                  type="button"
                  className="product-desc-toggle-btn"
                  onClick={() => setIsDescExpanded((prev) => !prev)}
                >
                  {isDescExpanded
                    ? locale === 'es'
                      ? 'Ver menos ↑'
                      : 'Show less ↑'
                    : locale === 'es'
                    ? 'Leer descripción completa ↓'
                    : 'Read full description ↓'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Arbor Day Foundation — 1 Urn = 1 Tree & Official Greeting Card */}
        <section className="product-arbor-section container" id="arbor-day-tribute">
          <ArborDayTribute variant="section" />
        </section>

        {/* Tabbed Info details block */}
        <section className="product-tabs-section">
          <div className="container">
            {/* Tabs Trigger Headers */}
            <div className="tabs-header">
              <button
                onClick={() => setActiveTab('guide')}
                className={`tab-trigger-btn text-label ${activeTab === 'guide' ? 'active' : ''}`}
              >
                {t('product.tabs.guide')}
              </button>
              <button
                onClick={() => setActiveTab('benefits')}
                className={`tab-trigger-btn text-label ${activeTab === 'benefits' ? 'active' : ''}`}
              >
                {t('product.tabs.benefits')}
              </button>
              <button
                onClick={() => setActiveTab('whyUs')}
                className={`tab-trigger-btn text-label ${activeTab === 'whyUs' ? 'active' : ''}`}
              >
                {t('product.tabs.whyUs')}
              </button>
            </div>

            {/* Tabs Viewports */}
            <div className="tab-viewport">
              {activeTab === 'guide' && <UsageGuide />}
              {activeTab === 'benefits' && <BenefitsSection />}
              {activeTab === 'whyUs' && <WhyChooseUs />}
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section className="product-reviews-container container">
          <ReviewsSection />
        </section>

        {/* Sharing Set Showcase */}
        {!isMiniUrn && (
          <section className="product-complements-container container">
            <ComplementsSection complementProduct={miniUrnsProduct} />
          </section>
        )}

        {/* Similar product models */}
        <section className="product-similar-container container">
          <SimilarProducts currentId={product.id} />
        </section>

        {/* Mobile Sticky Add to Cart bottom bar */}
        <div className={`sticky-action-bar ${showStickyBar ? 'visible' : ''}`}>
          <div className="sticky-bar-container">
            {product.images?.[0] && (
              <img
                src={product.images[galleryActiveIdx] || product.images[0]}
                alt={product.name}
                className="sticky-bar-thumb"
              />
            )}
            <div className="sticky-bar-info">
              <span className="sticky-product-name">{product.name}</span>
              <div className="sticky-price-wrapper">
                <span className="sticky-product-price">${product.price.toFixed(2)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="sticky-product-original-price">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
                {selectedVariant && (
                  <span className="sticky-product-variant">· {selectedVariant}</span>
                )}
              </div>
            </div>
            
            <button
              onClick={handleAddToCart}
              className={`sticky-purchase-btn ${addedSuccess ? 'success' : ''}`}
              disabled={isAdding || cartLoading}
            >
              {isAdding
                ? '...'
                : addedSuccess
                ? `✓ ${t('product.added')}`
                : t('product.addToCart')}
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
export default ProductPage;
