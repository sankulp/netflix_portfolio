import React, { useEffect, useState } from 'react';
import './CV.css';
import {
  FaDownload,
  FaEdit,
  FaCheck,
  FaSyncAlt,
  FaPlus,
  FaTrash,
  FaEnvelope,
  FaLinkedin,
  FaUniversity,
} from 'react-icons/fa';
import { SiOrcid } from 'react-icons/si';
import { getContactMe } from '../queries/getContactMe';
import { getTimeline } from '../queries/getTimeline';
import { getPublications } from '../queries/getPublications';
import { getSkills } from '../queries/getSkills';
import { getCertifications } from '../queries/getCertifications';
import { getConferenceReviews } from '../queries/getConferenceReviews';
import { sortTimelineDescending, formatSummaryLines } from '../utils/timelineSort';
import { TimelineItem } from '../types';

interface CVEntry {
  heading: string;
  subheading: string;
  duration: string;
  details: string;
}

interface CVData {
  name: string;
  headline: string;
  affiliation: string;
  email: string;
  linkedin: string;
  orcid: string;
  summary: string;
  education: CVEntry[];
  experience: CVEntry[];
  publications: CVEntry[];
  skills: string;
  certifications: CVEntry[];
  service: CVEntry[];
}

const STORAGE_KEY = 'sankulp_cv_draft_v1';

const EXTRA_WORK_ENTRIES: TimelineItem[] = [
  {
    timelineType: 'work',
    title: 'AI & Generative AI Trainer (3-Day Training Session)',
    name: 'GL Bajaj Institute of Technology & Management',
    dateRange: 'Oct 2026',
    techStack: 'AI Foundations, Prompt Engineering, RAG, AI Agents, Responsible AI',
    summaryPoints: [
      'AI Foundations, Prompt Engineering, Retrieval-Augmented Generation (RAG), AI Agents, and Responsible AI.',
    ],
  },
  {
    timelineType: 'work',
    title: 'Guest Faculty',
    name: 'Apeejay Institute of Mass Communication',
    dateRange: 'Feb 2026 - May 2026',
    techStack: 'Data Management',
    summaryPoints: ['Served as Guest Faculty teaching Data Management.'],
  },
];

async function buildLiveCVData(): Promise<CVData> {
  const [contactRes, timelineRes, pubRes, skillRes, certRes, reviewRes] =
    await Promise.allSettled([
      getContactMe(),
      getTimeline(),
      getPublications(),
      getSkills(),
      getCertifications(),
      getConferenceReviews(),
    ]);

  const contact = contactRes.status === 'fulfilled' ? contactRes.value : null;
  const timeline = timelineRes.status === 'fulfilled' ? timelineRes.value || [] : [];
  const pubs = pubRes.status === 'fulfilled' ? pubRes.value || [] : [];
  const skills = skillRes.status === 'fulfilled' ? skillRes.value || [] : [];
  const certs = certRes.status === 'fulfilled' ? certRes.value || [] : [];
  const reviews = reviewRes.status === 'fulfilled' ? reviewRes.value || [] : [];

  const eduSorted = sortTimelineDescending(
    timeline.filter((t) => t.timelineType === 'education')
  );

  const cmsWork = timeline.filter((t) => t.timelineType === 'work');
  const mergedWork = [...cmsWork];
  EXTRA_WORK_ENTRIES.forEach((extra) => {
    const exists = mergedWork.some(
      (m) =>
        m.name?.toLowerCase().includes(extra.name.toLowerCase().split(' ')[0]) &&
        m.dateRange?.toLowerCase() === extra.dateRange.toLowerCase()
    );
    if (!exists) mergedWork.push(extra);
  });
  const workSorted = sortTimelineDescending(mergedWork);

  const publications: CVEntry[] =
    pubs.length > 0
      ? pubs.map((p) => ({
          heading: p.title,
          subheading: `${p.coAuthors || p.authors || 'Sankulp Khera'} • ${p.venue || p.journalConference || ''}`,
          duration: `${p.year || ''} ${p.publicationStatus || p.publication_status ? `(${p.publicationStatus || p.publication_status})` : ''}`.trim(),
          details: p.description || p.abstract || '',
        }))
      : [
          {
            heading: 'The Impact of Deep Learning Architectures in Oral Cancer Detection Techniques',
            subheading:
              'Sankulp Khera, Rahul Katarya • 2nd International Conference on Next-Generation Networks and Deployable Artificial Intelligence (NGNDAI-2026)',
            duration: '2026 (Accepted & Presented — In Publishing Process)',
            details: '',
          },
        ];

  const skillList = skills
    .filter((s) => !(s.category || '').toLowerCase().includes('programming'))
    .map((s) => s.name)
    .filter(Boolean)
    .join(' • ');

  return {
    name: contact?.name || 'Sankulp Khera',
    headline: contact?.title || 'Doctoral Researcher • Trustworthy AI Systems for Healthcare',
    affiliation:
      contact?.companyUniversity ||
      'Department of Computer Science & Engineering, Delhi Technological University (DTU)',
    email: 'sankulpkhera29@gmail.com',
    linkedin:
      contact?.linkedinProfile ||
      contact?.linkedin_profile ||
      contact?.linkedinLink ||
      'https://linkedin.com/in/sankulp-khera',
    orcid: contact?.orcidLink || contact?.orcid_link || 'https://orcid.org',
    summary:
      'Doctoral researcher at Delhi Technological University (DTU) building trustworthy AI systems for healthcare — focusing on explainable, reliable, and clinically grounded machine learning across medical imaging and decision-support systems.',
    education: eduSorted.map((e) => ({
      heading: e.title,
      subheading: e.name,
      duration: e.dateRange,
      details: [e.techStack, ...formatSummaryLines(e.summaryPoints)].filter(Boolean).join(' — '),
    })),
    experience: workSorted.map((w) => ({
      heading: w.title,
      subheading: w.name,
      duration: w.dateRange,
      details: [w.techStack ? `Subjects / Stack: ${w.techStack}` : '', ...formatSummaryLines(w.summaryPoints)]
        .filter(Boolean)
        .join(' • '),
    })),
    publications,
    skills:
      skillList ||
      'Computer Vision • PyTorch • TensorFlow & Keras • Generative AI & RAG • Medical Imaging • Embedded Systems & Edge AI • SQL & Power BI',
    certifications: certs.map((c) => ({
      heading: c.title,
      subheading: c.issuer,
      duration: c.issuedDate || '',
      details: '',
    })),
    service: reviews.map((r) => ({
      heading: r.conferenceName,
      subheading: r.role,
      duration: r.year || '',
      details: r.description || '',
    })),
  };
}

const CV: React.FC = () => {
  const [cv, setCv] = useState<CVData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savedNotice, setSavedNotice] = useState('');

  const loadFromLiveCMS = async (clearStorage = false) => {
    setLoading(true);
    if (clearStorage) {
      localStorage.removeItem(STORAGE_KEY);
    }
    try {
      const cached = !clearStorage ? localStorage.getItem(STORAGE_KEY) : null;
      if (cached) {
        setCv(JSON.parse(cached));
      } else {
        const live = await buildLiveCVData();
        setCv(live);
      }
    } catch (err) {
      console.error('Error loading CV:', err);
      const live = await buildLiveCVData();
      setCv(live);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFromLiveCMS(false);
  }, []);

  const updateCV = (next: CVData) => {
    setCv(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSavedNotice('Saved in browser');
    setTimeout(() => setSavedNotice(''), 1800);
  };

  const updateListEntry = (
    section: 'education' | 'experience' | 'publications' | 'certifications' | 'service',
    idx: number,
    field: keyof CVEntry,
    value: string
  ) => {
    if (!cv) return;
    const copy = [...cv[section]];
    copy[idx] = { ...copy[idx], [field]: value };
    updateCV({ ...cv, [section]: copy });
  };

  const addListEntry = (
    section: 'education' | 'experience' | 'publications' | 'certifications' | 'service'
  ) => {
    if (!cv) return;
    const newEntry: CVEntry = {
      heading: 'New Title / Role',
      subheading: 'Organization / Venue',
      duration: '2026',
      details: '',
    };
    updateCV({ ...cv, [section]: [newEntry, ...cv[section]] });
  };

  const removeListEntry = (
    section: 'education' | 'experience' | 'publications' | 'certifications' | 'service',
    idx: number
  ) => {
    if (!cv) return;
    const copy = cv[section].filter((_, i) => i !== idx);
    updateCV({ ...cv, [section]: copy });
  };

  const handleDownloadPDF = () => {
    if (isEditing) setIsEditing(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  if (loading || !cv) {
    return <div className="cv-loading">Building your live CV...</div>;
  }

  const renderSection = (
    title: string,
    sectionKey: 'education' | 'experience' | 'publications' | 'certifications' | 'service'
  ) => {
    const items = cv[sectionKey];
    if (!isEditing && items.length === 0) return null;

    return (
      <section className="cv-section">
        <div className="cv-section-header">
          <h3>{title}</h3>
          {isEditing && (
            <button
              className="cv-add-btn no-print"
              onClick={() => addListEntry(sectionKey)}
              type="button"
            >
              <FaPlus size={11} /> Add Entry
            </button>
          )}
        </div>

        <div className="cv-entries">
          {items.map((item, idx) => (
            <div key={idx} className="cv-entry">
              {isEditing ? (
                <div className="cv-edit-card no-print">
                  <div className="cv-edit-row">
                    <input
                      className="cv-input bold"
                      value={item.heading}
                      placeholder="Title / Degree / Role"
                      onChange={(e) =>
                        updateListEntry(sectionKey, idx, 'heading', e.target.value)
                      }
                    />
                    <input
                      className="cv-input small"
                      value={item.duration}
                      placeholder="Duration / Year"
                      onChange={(e) =>
                        updateListEntry(sectionKey, idx, 'duration', e.target.value)
                      }
                    />
                    <button
                      className="cv-del-btn"
                      onClick={() => removeListEntry(sectionKey, idx)}
                      title="Remove entry"
                      type="button"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                  <input
                    className="cv-input"
                    value={item.subheading}
                    placeholder="Institute / Venue / Issuer"
                    onChange={(e) =>
                      updateListEntry(sectionKey, idx, 'subheading', e.target.value)
                    }
                  />
                  <textarea
                    className="cv-textarea"
                    rows={2}
                    value={item.details}
                    placeholder="Details / Subjects / Highlights"
                    onChange={(e) =>
                      updateListEntry(sectionKey, idx, 'details', e.target.value)
                    }
                  />
                </div>
              ) : (
                <>
                  <div className="cv-entry-top">
                    <strong className="cv-entry-heading">{item.heading}</strong>
                    {item.duration && <span className="cv-entry-date">{item.duration}</span>}
                  </div>
                  {item.subheading && <div className="cv-entry-sub">{item.subheading}</div>}
                  {item.details && <p className="cv-entry-details">{item.details}</p>}
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="cv-page-wrapper">
      {/* Action Toolbar (hidden when printing/downloading PDF) */}
      <div className="cv-toolbar no-print">
        <div className="cv-toolbar-left">
          <span className="cv-live-tag">Dynamic Curriculum Vitae</span>
          {savedNotice && <span className="cv-saved-pill">{savedNotice}</span>}
        </div>
        <div className="cv-toolbar-actions">
          <button
            className="cv-btn secondary"
            onClick={() => setIsEditing(!isEditing)}
            type="button"
          >
            {isEditing ? (
              <>
                <FaCheck /> Done Editing
              </>
            ) : (
              <>
                <FaEdit /> Edit CV
              </>
            )}
          </button>
          <button
            className="cv-btn secondary"
            onClick={() => loadFromLiveCMS(true)}
            title="Reset local edits and reload live DatoCMS data"
            type="button"
          >
            <FaSyncAlt /> Sync Live CMS
          </button>
          <button className="cv-btn primary" onClick={handleDownloadPDF} type="button">
            <FaDownload /> Download PDF
          </button>
        </div>
      </div>

      {/* Printable CV Sheet */}
      <article className="cv-sheet">
        <header className="cv-header">
          {isEditing ? (
            <div className="cv-edit-header no-print">
              <input
                className="cv-input title"
                value={cv.name}
                onChange={(e) => updateCV({ ...cv, name: e.target.value })}
              />
              <input
                className="cv-input"
                value={cv.headline}
                onChange={(e) => updateCV({ ...cv, headline: e.target.value })}
              />
              <input
                className="cv-input"
                value={cv.affiliation}
                onChange={(e) => updateCV({ ...cv, affiliation: e.target.value })}
              />
              <div className="cv-edit-row">
                <input
                  className="cv-input"
                  value={cv.email}
                  placeholder="Email"
                  onChange={(e) => updateCV({ ...cv, email: e.target.value })}
                />
                <input
                  className="cv-input"
                  value={cv.linkedin}
                  placeholder="LinkedIn URL"
                  onChange={(e) => updateCV({ ...cv, linkedin: e.target.value })}
                />
                <input
                  className="cv-input"
                  value={cv.orcid}
                  placeholder="ORCID URL"
                  onChange={(e) => updateCV({ ...cv, orcid: e.target.value })}
                />
              </div>
            </div>
          ) : (
            <>
              <h1 className="cv-name">{cv.name}</h1>
              <p className="cv-headline">{cv.headline}</p>
              <p className="cv-affiliation">
                <FaUniversity size={13} /> {cv.affiliation}
              </p>
              <div className="cv-contact-bar">
                <span>
                  <FaEnvelope size={12} /> {cv.email}
                </span>
                {cv.linkedin && (
                  <a href={cv.linkedin} target="_blank" rel="noopener noreferrer">
                    <FaLinkedin size={12} /> LinkedIn
                  </a>
                )}
                {cv.orcid && (
                  <a href={cv.orcid} target="_blank" rel="noopener noreferrer">
                    <SiOrcid size={12} /> ORCID
                  </a>
                )}
              </div>
            </>
          )}
        </header>

        <section className="cv-section">
          <div className="cv-section-header">
            <h3>Research Profile</h3>
          </div>
          {isEditing ? (
            <textarea
              className="cv-textarea no-print"
              rows={3}
              value={cv.summary}
              onChange={(e) => updateCV({ ...cv, summary: e.target.value })}
            />
          ) : (
            <p className="cv-summary-text">{cv.summary}</p>
          )}
        </section>

        {renderSection('Education', 'education')}
        {renderSection('Work Experience & Teaching', 'experience')}
        {renderSection('Publications', 'publications')}

        <section className="cv-section">
          <div className="cv-section-header">
            <h3>Technical Skills &amp; Domains</h3>
          </div>
          {isEditing ? (
            <textarea
              className="cv-textarea no-print"
              rows={2}
              value={cv.skills}
              onChange={(e) => updateCV({ ...cv, skills: e.target.value })}
            />
          ) : (
            <p className="cv-skills-text">{cv.skills}</p>
          )}
        </section>

        {renderSection('Certifications', 'certifications')}
        {renderSection('Peer Review & Academic Service', 'service')}
      </article>
    </div>
  );
};

export default CV;
