import React, { useMemo, useState } from 'react';
import './Journals.css';
import { FaBookOpen, FaExternalLinkAlt, FaSearch, FaLayerGroup, FaFileUpload } from 'react-icons/fa';

type PublisherGroup = 'All' | 'IEEE' | 'Nature Portfolio' | 'Springer' | 'ACM' | 'Scopus / Elsevier';

interface JournalSpecialIssue {
  id: string;
  journalName: string;
  acronym: string;
  publisherGroup: Exclude<PublisherGroup, 'All'>;
  indexing: string;
  specialIssueTitle: string;
  themes: string;
  submissionDetails: string;
  status: string;
  link: string;
}

const JOURNAL_CALLS: JournalSpecialIssue[] = [
  {
    id: 'ieee-tmi-lmm',
    journalName: 'IEEE Transactions on Medical Imaging',
    acronym: 'IEEE TMI',
    publisherGroup: 'IEEE',
    indexing: 'SCI / Scopus Q1 • IEEE Transactions',
    specialIssueTitle: 'Large Multimodal and World Models for Medical Imaging',
    themes:
      'Radiology, pathology & oncology imaging, vision-language/multimodal foundation models, spatial-temporal reasoning, and clinical decision support.',
    submissionDetails:
      'Submit via IEEE Author Portal (ScholarOne). Initial manuscript typically capped at 10–12 pages in IEEE two-column format.',
    status: 'Special Issue CFP',
    link: 'https://ieeetmi.org/',
  },
  {
    id: 'ieee-jbhi-mllm',
    journalName: 'IEEE Journal of Biomedical and Health Informatics',
    acronym: 'IEEE JBHI',
    publisherGroup: 'IEEE',
    indexing: 'SCI / Scopus Q1 • IEEE EMBS',
    specialIssueTitle: 'Multimodal Large Language Models for Precision & Preventive Healthcare',
    themes:
      'Deep learning & MLLMs integrating medical imaging records and clinical arrays for diagnostic metrics, cancer tracking, and preventive care.',
    submissionDetails:
      'Submit via IEEE JBHI Manuscript Central / Author Portal; check portal for active 2026–2027 rolling deadlines.',
    status: 'Special Issue CFP',
    link: 'https://www.embs.org/jbhi/',
  },
  {
    id: 'ieee-jbhi-precision',
    journalName: 'IEEE Journal of Biomedical and Health Informatics',
    acronym: 'IEEE JBHI',
    publisherGroup: 'IEEE',
    indexing: 'SCI / Scopus Q1 • IEEE EMBS',
    specialIssueTitle: 'Advancing Precision Medicine: Multi-Disciplinary Research in Biomedical Informatics',
    themes:
      'Multi-source, multi-modal healthcare data curation and deep learning analysis for individualized disease diagnosis (including oncology).',
    submissionDetails:
      'Route through IEEE JBHI ScholarOne portal following standard IEEE Transactions formatting guidelines.',
    status: 'Special Issue CFP',
    link: 'https://www.embs.org/jbhi/',
  },
  {
    id: 'nature-npj-digital',
    journalName: 'npj Digital Medicine (Nature Portfolio)',
    acronym: 'npj Digital Med',
    publisherGroup: 'Nature Portfolio',
    indexing: 'Nature Portfolio • SCI / Scopus Q1',
    specialIssueTitle: 'Thematic Collections: Clinical AI Implementation & Digital Diagnostics',
    themes:
      'Translational clinical AI, digital oncology biomarkers, remote screening, and real-world healthcare validation.',
    submissionDetails:
      'Rolling thematic collection submissions via Nature Portfolio portal (Open Access; APC applies upon acceptance).',
    status: 'Active Collection (2026–2027)',
    link: 'https://www.nature.com/npjdigitalmed/',
  },
  {
    id: 'nature-srep',
    journalName: 'Scientific Reports (Nature Portfolio)',
    acronym: 'Sci. Reports',
    publisherGroup: 'Nature Portfolio',
    indexing: 'Nature Portfolio • SCI / Scopus Q1',
    specialIssueTitle: 'Artificial Intelligence in Healthcare & Targeted Diagnostics',
    themes:
      'AI-assisted medical diagnostics, deep learning imaging biomarkers, histopathology & oncology data science.',
    submissionDetails:
      'Rolling open-access submissions via Nature Research Communities / Scientific Reports portal.',
    status: 'Rolling Submissions',
    link: 'https://www.nature.com/srep/',
  },
  {
    id: 'springer-xai-health',
    journalName: 'Springer Topical Collections (Discover Computing / Informatics)',
    acronym: 'Springer',
    publisherGroup: 'Springer',
    indexing: 'Springer • Scopus / ESCI',
    specialIssueTitle: 'Intelligent Medicine: Machine Learning & Explainable AI for Next-Gen Healthcare',
    themes:
      'Explainable AI (XAI) in healthcare, multimodal fusion of clinical records with medical imaging, and oncology risk stratification.',
    submissionDetails:
      'Submit via SpringerLink Editorial Manager under the designated Topical Collection.',
    status: 'Extended 2026–2027',
    link: 'https://link.springer.com/',
  },
  {
    id: 'acm-health',
    journalName: 'ACM Transactions on Computing for Healthcare',
    acronym: 'ACM HEALTH',
    publisherGroup: 'ACM',
    indexing: 'ACM Transactions • Scopus Q1',
    specialIssueTitle: 'Special Sections on Medical AI, Clinical Deep Learning & Human-Centered Health',
    themes:
      'Human-centered clinical AI, deep learning for medical imaging & clinical data, predictive modeling, and trustworthy health systems.',
    submissionDetails:
      'Submit via ACM Manuscript Central (ScholarOne) using standard ACM small/journal template.',
    status: 'Special Section',
    link: 'https://dl.acm.org/journal/health',
  },
  {
    id: 'elsevier-cbm',
    journalName: 'Computers in Biology and Medicine',
    acronym: 'CBM (Elsevier)',
    publisherGroup: 'Scopus / Elsevier',
    indexing: 'Scopus Q1 • SCI (Elsevier)',
    specialIssueTitle: 'Deep Learning & Computer-Aided Diagnosis in Medical Imaging & Oncology',
    themes:
      'Oral cancer & lesion segmentation, vision transformers in pathology, and automated clinical screening.',
    submissionDetails:
      'Submit via Elsevier Editorial Manager; verify active Special Issues list on the ScienceDirect journal homepage.',
    status: 'Journal & Special Issues',
    link: 'https://www.sciencedirect.com/journal/computers-in-biology-and-medicine',
  },
  {
    id: 'elsevier-aiim',
    journalName: 'Artificial Intelligence in Medicine',
    acronym: 'AIIM (Elsevier)',
    publisherGroup: 'Scopus / Elsevier',
    indexing: 'Scopus Q1 • SCI (Elsevier)',
    specialIssueTitle: 'Trustworthy & Multimodal Clinical AI Systems',
    themes:
      'Interpretable medical AI, multimodal clinical workflows, low-resource medical imaging, and oncology decision support.',
    submissionDetails:
      'Submit via Elsevier Editorial Manager; select relevant Special Issue article type if applicable.',
    status: 'Journal & Special Issues',
    link: 'https://www.sciencedirect.com/journal/artificial-intelligence-in-medicine',
  },
];

const PUBLISHER_FILTERS: PublisherGroup[] = [
  'All',
  'IEEE',
  'Nature Portfolio',
  'Springer',
  'ACM',
  'Scopus / Elsevier',
];

const Journals: React.FC = () => {
  const [filter, setFilter] = useState<PublisherGroup>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return JOURNAL_CALLS.filter((j) => {
      if (filter !== 'All' && j.publisherGroup !== filter) return false;
      if (q) {
        const hay = `${j.journalName} ${j.acronym} ${j.specialIssueTitle} ${j.themes} ${j.indexing}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, search]);

  return (
    <div className="journals-container">
      <div className="journals-header">
        <h2 className="journals-title">
          <FaBookOpen style={{ marginRight: 12, color: '#DB202C' }} />
          Journal Tracker
        </h2>
        <p className="journals-subtitle">
          Curated <strong>IEEE Transactions</strong>, <strong>Nature Portfolio</strong>, <strong>Springer</strong>, <strong>ACM</strong>, and{' '}
          <strong>Scopus-indexed</strong> special issues relevant to Medical Imaging, Oral Oncology, and Healthcare AI.
        </p>

        <div className="journals-controls">
          <div className="journals-search-wrap">
            <FaSearch className="journals-search-icon" />
            <input
              type="text"
              className="journals-search-input"
              placeholder="Search IEEE TMI, JBHI, Nature, oncology, multimodal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="journals-filter-bar">
            {PUBLISHER_FILTERS.map((pub) => (
              <button
                key={pub}
                className={`journals-filter-btn${filter === pub ? ' active' : ''}`}
                onClick={() => setFilter(pub)}
              >
                {pub}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="journals-grid">
        {filtered.map((item) => (
          <div key={item.id} className="journal-card">
            <div className="journal-card-top">
              <span className="journal-pub-badge">{item.publisherGroup}</span>
              <span className="journal-status-pill">{item.status}</span>
            </div>

            <div className="journal-name-row">
              <span className="journal-acronym">{item.acronym}</span>
              <span className="journal-indexing">{item.indexing}</span>
            </div>

            <h3 className="journal-si-title">{item.specialIssueTitle}</h3>
            <p className="journal-full-name">{item.journalName}</p>

            <div className="journal-detail-box">
              <div className="journal-detail-item">
                <span className="journal-detail-label">
                  <FaLayerGroup color="#DB202C" /> Themes &amp; Scope
                </span>
                <p>{item.themes}</p>
              </div>
              <div className="journal-detail-item">
                <span className="journal-detail-label">
                  <FaFileUpload color="#DB202C" /> Submission Details
                </span>
                <p>{item.submissionDetails}</p>
              </div>
            </div>

            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="journal-link"
            >
              Official Journal / Submission Portal <FaExternalLinkAlt size={11} />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Journals;
