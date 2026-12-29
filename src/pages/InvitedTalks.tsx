import React, { useEffect, useState } from 'react';
import './InvitedTalks.css';
import {
  FaMicrophone,
  FaExternalLinkAlt,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTimes,
  FaImages,
  FaCertificate,
  FaFilePowerpoint,
} from 'react-icons/fa';
import { InvitedTalk } from '../types';
import { getInvitedTalks } from '../queries/getInvitedTalks';

const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function getTalkDateScore(dateStr?: string): number {
  if (!dateStr) return 0;
  const lower = dateStr.toLowerCase();
  const yearMatch = lower.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? parseInt(yearMatch[0], 10) : 0;

  let month = 1;
  for (const [mName, mNum] of Object.entries(MONTHS)) {
    if (lower.includes(mName)) {
      month = mNum;
      break;
    }
  }
  const dayMatch = lower.match(/\b([12]?\d|3[01])\b/);
  const day = dayMatch ? parseInt(dayMatch[0], 10) : 1;
  return year * 10000 + month * 100 + day;
}

function getImageUrl(img: { url: string } | string): string {
  return typeof img === 'string' ? img : img.url;
}

const InvitedTalks: React.FC = () => {
  const [talks, setTalks] = useState<InvitedTalk[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTalk, setSelectedTalk] = useState<InvitedTalk | null>(null);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getInvitedTalks();
        const sorted = [...(data || [])].sort(
          (a, b) => getTalkDateScore(b.date) - getTalkDateScore(a.date)
        );
        setTalks(sorted);
      } catch (err) {
        console.error('Error fetching invited talks:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePhoto) setActivePhoto(null);
        else setSelectedTalk(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto]);

  if (loading) {
    return (
      <div className="talks-container">
        <div className="talks-header">
          <h2 className="talks-title">🎤 Invited Talks</h2>
          <p className="talks-subtitle">Loading presentations and guest lectures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="talks-container">
      <div className="talks-header">
        <h2 className="talks-title">🎤 Invited Talks &amp; Guest Lectures</h2>
        <p className="talks-subtitle">
          Keynotes, technical sessions, and academic seminars delivered on Machine Learning, Deep Learning, and AI in Healthcare. Click any event to view proof, links &amp; certificates.
        </p>
      </div>

      {talks.length === 0 ? (
        <div className="empty-state">
          <FaMicrophone size={42} color="#e50914" style={{ marginBottom: 16 }} />
          <h3>Presentations &amp; Workshops</h3>
          <p>
            With 6+ years of academic teaching and technical mentoring experience, I regularly deliver talks and workshops on deep learning pipelines, healthcare AI, and hands-on ML implementation. Recorded sessions and slides are updated periodically.
          </p>
        </div>
      ) : (
        <div className="talks-list">
          {talks.map((talk, idx) => (
            <div
              key={idx}
              className="talk-card clickable"
              onClick={() => setSelectedTalk(talk)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedTalk(talk);
              }}
            >
              <div className="talk-card-top">
                <h3 className="talk-title">{talk.title}</h3>
                <span className="talk-proof-pill">View Details &amp; Gallery →</span>
              </div>
              <div className="talk-meta">
                {talk.organization ? `${talk.organization} • ${talk.event}` : talk.event}
              </div>
              <div className="talk-location-date">
                {talk.date && (
                  <span style={{ marginRight: 16 }}>
                    <FaCalendarAlt style={{ marginRight: 6 }} />
                    {talk.date}
                  </span>
                )}
                {talk.location && (
                  <span>
                    <FaMapMarkerAlt style={{ marginRight: 6 }} />
                    {talk.location}
                  </span>
                )}
              </div>
              {talk.description && <p className="talk-description">{talk.description}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Proof & Event Details Modal */}
      {selectedTalk && (
        <div className="talk-modal-backdrop" onClick={() => setSelectedTalk(null)}>
          <div className="talk-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="talk-modal-close"
              onClick={() => setSelectedTalk(null)}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>

            <div className="talk-modal-header">
              <span className="talk-modal-badge">Event Highlights</span>
              <h3 className="talk-modal-title">{selectedTalk.title}</h3>
              <div className="talk-meta" style={{ marginTop: 6 }}>
                {selectedTalk.organization
                  ? `${selectedTalk.organization} • ${selectedTalk.event}`
                  : selectedTalk.event}
              </div>
              <div className="talk-location-date" style={{ marginTop: 8, marginBottom: 0 }}>
                {selectedTalk.date && (
                  <span style={{ marginRight: 16 }}>
                    <FaCalendarAlt style={{ marginRight: 6 }} />
                    {selectedTalk.date}
                  </span>
                )}
                {selectedTalk.location && (
                  <span>
                    <FaMapMarkerAlt style={{ marginRight: 6 }} />
                    {selectedTalk.location}
                  </span>
                )}
              </div>
            </div>

            <div className="talk-modal-body">
              {selectedTalk.description && (
                <p className="talk-modal-desc">{selectedTalk.description}</p>
              )}

              {/* Action links (Certificate, Slides, Official Link) */}
              <div className="talk-proof-links">
                {selectedTalk.certificateLink && (
                  <a
                    href={selectedTalk.certificateLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="talk-proof-btn"
                  >
                    <FaCertificate /> View Certificate <FaExternalLinkAlt size={11} />
                  </a>
                )}
                {selectedTalk.slidesLink && (
                  <a
                    href={selectedTalk.slidesLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="talk-proof-btn secondary"
                  >
                    <FaFilePowerpoint /> Presentation Slides <FaExternalLinkAlt size={11} />
                  </a>
                )}
                {selectedTalk.link && (
                  <a
                    href={selectedTalk.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="talk-proof-btn secondary"
                  >
                    <FaExternalLinkAlt size={11} /> Event / Post Link
                  </a>
                )}
              </div>

              {/* Event Gallery & Certificates */}
              <div className="talk-proof-gallery-section">
                <div className="talk-proof-heading">
                  <FaImages color="#DB202C" /> Photos &amp; Certificates
                </div>
                {selectedTalk.proofImages && selectedTalk.proofImages.length > 0 ? (
                  <div className="talk-proof-grid">
                    {selectedTalk.proofImages.map((img, i) => {
                      const url = getImageUrl(img);
                      return (
                        <div
                          key={i}
                          className="talk-proof-thumb-wrap"
                          onClick={() => setActivePhoto(url)}
                        >
                          <img
                            src={url}
                            alt={`${selectedTalk.title} highlight ${i + 1}`}
                            className="talk-proof-thumb"
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="talk-proof-empty">
                    No photos or certificate links attached yet — share your pictures and links to display them here.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Photo Lightbox */}
      {activePhoto && (
        <div className="talk-lightbox" onClick={() => setActivePhoto(null)}>
          <button
            className="talk-modal-close"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photo"
          >
            <FaTimes />
          </button>
          <img
            src={activePhoto}
            alt="Event highlight"
            className="talk-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default InvitedTalks;
