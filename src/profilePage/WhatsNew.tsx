import React, { useEffect, useState } from 'react';
import './WhatsNew.css';
import {
  FaTimes,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaExternalLinkAlt,
  FaImages,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';
import { WhatsNewItem } from '../types';
import { getWhatsNew, DEFAULT_WHATS_NEW } from '../queries/getWhatsNew';
import { getCardArt } from '../utils/cardArt';

function getImageUrl(img?: { url: string } | string): string {
  if (!img) return getCardArt('iitb');
  return typeof img === 'string' ? img : img.url;
}

const WhatsNew: React.FC = () => {
  const [items, setItems] = useState<WhatsNewItem[]>(DEFAULT_WHATS_NEW);
  const [selected, setSelected] = useState<WhatsNewItem | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getWhatsNew().then((data) => {
      if (mounted && data && data.length > 0) {
        setItems(data);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Build slides list for the currently open modal (gallery photos, or fallback to coverImage)
  const slides: string[] = selected
    ? selected.gallery && selected.gallery.length > 0
      ? selected.gallery.map((g) => getImageUrl(g))
      : selected.coverImage
      ? [getImageUrl(selected.coverImage)]
      : []
    : [];

  // Reset slide index when opening a new modal
  useEffect(() => {
    setSlideIdx(0);
    setIsPaused(false);
  }, [selected]);

  // Auto-advance slideshow every 2.8 seconds when multiple photos exist
  useEffect(() => {
    if (!selected || slides.length <= 1 || isPaused || activePhoto) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [selected, slides.length, isPaused, activePhoto]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePhoto) {
          setActivePhoto(null);
        } else {
          setSelected(null);
        }
      } else if (selected && !activePhoto && slides.length > 1) {
        if (e.key === 'ArrowRight') {
          setSlideIdx((prev) => (prev + 1) % slides.length);
        } else if (e.key === 'ArrowLeft') {
          setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto, selected, slides.length]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="whats-new-row">
      <h2 className="row-title">What's New</h2>
      <div className="card-row">
        {items.map((item, index) => {
          const isUpcoming = item.status?.toLowerCase() === 'upcoming';
          return (
            <div
              key={item.id || index}
              className="pick-card whats-new-card"
              onClick={() => setSelected(item)}
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <img
                src={getImageUrl(item.coverImage)}
                alt={item.title}
                className="pick-image"
              />
              <span className={`whats-new-badge ${isUpcoming ? 'upcoming' : 'recent'}`}>
                {item.status || 'Recent'}
              </span>
              {item.date && (
                <span className="whats-new-date-pill">
                  <FaCalendarAlt size={10} /> {item.date}
                </span>
              )}
              <div className="overlay whats-new-overlay">
                <div className="pick-label">{item.title}</div>
                <div className="whats-new-meta-mini">
                  <FaMapMarkerAlt size={10} /> {item.location}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Netflix-style Detail Modal */}
      {selected && (
        <div className="wn-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="wn-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="wn-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>

            <div className="wn-modal-header-block">
              <div className="wn-modal-badges">
                <span
                  className={`whats-new-badge inline ${
                    selected.status?.toLowerCase() === 'upcoming' ? 'upcoming' : 'recent'
                  }`}
                >
                  {selected.status || 'Recent'}
                </span>
                {selected.category && (
                  <span className="wn-category-pill">{selected.category}</span>
                )}
              </div>
              <h3 className="wn-modal-title">{selected.title}</h3>
            </div>

            <div className="wn-modal-body">
              {/* Dedicated Date & Location section */}
              <div className="wn-info-bar">
                <div className="wn-info-chip">
                  <FaCalendarAlt color="#DB202C" />
                  <div>
                    <span className="wn-info-label">Date</span>
                    <span className="wn-info-val">{selected.date || 'TBD'}</span>
                  </div>
                </div>
                <div className="wn-info-chip">
                  <FaMapMarkerAlt color="#DB202C" />
                  <div>
                    <span className="wn-info-label">Location</span>
                    <span className="wn-info-val">{selected.location}</span>
                  </div>
                </div>
              </div>

              <p className="wn-modal-summary">{selected.summary}</p>

              {/* Big Auto-Sliding Photo Proof Carousel */}
              {slides.length > 0 && (
                <div className="wn-gallery-section">
                  <div className="wn-gallery-heading">
                    <span>
                      <FaImages color="#DB202C" /> Photos &amp; Highlights
                    </span>
                    <span className="wn-slide-counter">
                      {slideIdx + 1} / {slides.length}
                    </span>
                  </div>

                  <div
                    className="wn-carousel"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onClick={() => setActivePhoto(slides[slideIdx])}
                    title="Click to view full size"
                  >
                    <div
                      className="wn-carousel-track"
                      style={{ transform: `translateX(-${slideIdx * 100}%)` }}
                    >
                      {slides.map((url, idx) => (
                        <div key={idx} className="wn-carousel-slide">
                          <img
                            src={url}
                            alt={`${selected.title} highlight ${idx + 1}`}
                            className="wn-carousel-img"
                          />
                        </div>
                      ))}
                    </div>

                    {slides.length > 1 && (
                      <>
                        <button
                          className="wn-carousel-arrow prev"
                          onClick={handlePrev}
                          aria-label="Previous photo"
                        >
                          <FaChevronLeft />
                        </button>
                        <button
                          className="wn-carousel-arrow next"
                          onClick={handleNext}
                          aria-label="Next photo"
                        >
                          <FaChevronRight />
                        </button>

                        <div className="wn-carousel-dots" onClick={(e) => e.stopPropagation()}>
                          {slides.map((_, idx) => (
                            <button
                              key={idx}
                              className={`wn-carousel-dot ${idx === slideIdx ? 'active' : ''}`}
                              onClick={() => setSlideIdx(idx)}
                              aria-label={`Go to photo ${idx + 1}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {selected.link && (
                <a
                  href={selected.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wn-modal-link"
                >
                  View Program / Event Details <FaExternalLinkAlt size={12} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for enlarged proof photo */}
      {activePhoto && (
        <div className="wn-lightbox" onClick={() => setActivePhoto(null)}>
          <button
            className="wn-modal-close"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photo"
          >
            <FaTimes />
          </button>
          <img
            src={activePhoto}
            alt="Enlarged highlight"
            className="wn-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default WhatsNew;
