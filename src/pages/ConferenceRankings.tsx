import React, { useEffect, useMemo, useState } from 'react';
import './ConferenceRankings.css';
import {
  FaExternalLinkAlt,
  FaTrophy,
  FaSearch,
  FaSyncAlt,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClock,
  FaChevronDown,
  FaChevronUp,
  FaBook,
} from 'react-icons/fa';

interface TimelineRound {
  comment?: string;
  abstract_deadline?: string;
  deadline?: string;
  rebuttal_deadline?: string;
  decision_deadline?: string;
  camera_ready_deadline?: string;
}

interface ConfEdition {
  year: number;
  id: string;
  link?: string;
  timeline?: TimelineRound[];
  timezone?: string;
  date?: string;
  place?: string;
  opening?: string;
}

interface RawConference {
  title: string;
  description: string;
  sub: string;
  rank?: {
    ccf?: string;
    core?: string;
    thcpl?: string;
  };
  confs?: ConfEdition[];
}

interface ProcessedConference {
  id: string;
  acronym: string;
  name: string;
  sub: string;
  coreRank: string;
  ccfRank: string;
  year: number;
  place: string;
  confDate: string;
  timezone: string;
  link: string;
  publisher: string;
  rounds: TimelineRound[];
  nextMilestone: { label: string; dateStr: string; daysLeft: number } | null;
}

const CCFDDL_URL = 'https://ccfddl.com/conference/allconf.json';

const SUB_LABELS: Record<string, string> = {
  AI: 'AI / ML / NLP',
  CG: 'Computer Vision & Graphics',
  DM: 'Data Mining',
  DB: 'Databases',
  SE: 'Software Engineering',
  SC: 'Security',
  NW: 'Networks',
  DS: 'Distributed Systems',
  CT: 'Theory',
  HI: 'HCI',
  MX: 'Interdisciplinary',
};

// Fallback curated list if the live feed is unreachable
const FALLBACK_CONFERENCES: RawConference[] = [
  {
    title: 'NeurIPS',
    description: 'Annual Conference on Neural Information Processing Systems',
    sub: 'AI',
    rank: { ccf: 'A', core: 'A*' },
    confs: [
      {
        year: 2026,
        id: 'neurips26',
        link: 'https://neurips.cc/',
        place: 'Sydney / Atlanta / Paris',
        date: 'December 8–11, 2026',
        timezone: 'AoE',
        timeline: [
          {
            comment: 'Main Track',
            abstract_deadline: '2026-05-05 11:59:59',
            deadline: '2026-05-07 11:59:59',
            rebuttal_deadline: '2026-08-04 11:59:59',
            decision_deadline: '2026-09-25 11:59:59',
          },
        ],
      },
    ],
  },
  {
    title: 'ICML',
    description: 'International Conference on Machine Learning',
    sub: 'AI',
    rank: { ccf: 'A', core: 'A*' },
    confs: [
      {
        year: 2027,
        id: 'icml27',
        link: 'https://icml.cc/',
        place: 'Rio de Janeiro, Brazil',
        date: 'August 2–4, 2027',
        timezone: 'AoE',
        timeline: [
          {
            comment: 'Main Track',
            abstract_deadline: '2027-01-14 23:59:59',
            deadline: '2027-01-22 23:59:59',
            decision_deadline: '2027-05-03 23:59:59',
          },
        ],
      },
    ],
  },
  {
    title: 'ICLR',
    description: 'International Conference on Learning Representations',
    sub: 'AI',
    rank: { ccf: 'A', core: 'A*' },
    confs: [
      {
        year: 2027,
        id: 'iclr27',
        link: 'https://iclr.cc/',
        place: 'San Francisco, CA, USA',
        date: 'April 26–28, 2027',
        timezone: 'AoE',
        timeline: [
          {
            comment: 'Main Track',
            abstract_deadline: '2026-09-18 23:59:59',
            deadline: '2026-09-25 23:59:59',
            rebuttal_deadline: '2026-11-18 23:59:59',
            decision_deadline: '2026-12-16 23:59:59',
          },
        ],
      },
    ],
  },
  {
    title: 'CVPR',
    description: 'IEEE/CVF Conference on Computer Vision and Pattern Recognition',
    sub: 'AI',
    rank: { ccf: 'A', core: 'A*' },
    confs: [
      {
        year: 2027,
        id: 'cvpr27',
        link: 'https://cvpr.thecvf.com/',
        place: 'Seattle, WA, USA',
        date: 'June 22–24, 2027',
        timezone: 'AoE',
        timeline: [
          {
            comment: 'Main Track',
            abstract_deadline: '2026-11-10 23:59:59',
            deadline: '2026-11-16 23:59:59',
            rebuttal_deadline: '2027-02-01 23:59:59',
            decision_deadline: '2027-02-25 23:59:59',
          },
        ],
      },
    ],
  },
  {
    title: 'ACL',
    description: 'Annual Meeting of the Association for Computational Linguistics',
    sub: 'AI',
    rank: { ccf: 'A', core: 'A*' },
    confs: [
      {
        year: 2027,
        id: 'acl27',
        link: 'https://www.aclweb.org/',
        place: 'Kyoto, Japan',
        date: 'August 20–22, 2027',
        timezone: 'AoE',
        timeline: [
          {
            comment: 'ARR Submission',
            deadline: '2027-01-04 23:59:59',
            decision_deadline: '2027-05-07 23:59:59',
          },
        ],
      },
    ],
  },
  {
    title: 'MICCAI',
    description: 'Medical Image Computing and Computer Assisted Intervention',
    sub: 'AI',
    rank: { ccf: 'B', core: 'A' },
    confs: [
      {
        year: 2027,
        id: 'miccai27',
        link: 'https://www.miccai.org/',
        place: 'TBD',
        date: 'TBD',
        timezone: 'AoE',
        timeline: [{ comment: 'Main Track', deadline: 'TBD' }],
      },
    ],
  },
];

function parseDateSafe(dateStr?: string): Date | null {
  if (!dateStr || dateStr.toUpperCase() === 'TBD') return null;
  const iso = dateStr.trim().replace(' ', 'T');
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

function formatDateDisplay(dateStr?: string): string {
  if (!dateStr || dateStr.toUpperCase() === 'TBD') return 'TBD';
  const d = parseDateSafe(dateStr);
  if (!d) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const PROCEEDINGS_MAP: Record<string, string> = {
  NEURIPS: 'NeurIPS Proceedings / OpenReview (Scopus, DBLP)',
  ICML: 'PMLR — Proceedings of Machine Learning Research (Scopus, DBLP)',
  COLT: 'PMLR — Proceedings of Machine Learning Research (Scopus, DBLP)',
  AISTATS: 'PMLR — Proceedings of Machine Learning Research (Scopus, DBLP)',
  UAI: 'PMLR — Proceedings of Machine Learning Research (Scopus, DBLP)',
  ICLR: 'OpenReview / ICLR Proceedings (DBLP, Google Scholar)',
  CVPR: 'IEEE Xplore & CVF Open Access (Scopus, DBLP, EI)',
  ICCV: 'IEEE Xplore & CVF Open Access (Scopus, DBLP, EI)',
  WACV: 'IEEE Xplore & CVF Open Access (Scopus, DBLP, EI)',
  ECCV: 'Springer LNCS (Scopus, DBLP, EI)',
  MICCAI: 'Springer LNCS (Scopus, DBLP, PubMed/MEDLINE)',
  ACL: 'ACL Anthology (Scopus, DBLP)',
  EMNLP: 'ACL Anthology (Scopus, DBLP)',
  NAACL: 'ACL Anthology (Scopus, DBLP)',
  EACL: 'ACL Anthology (Scopus, DBLP)',
  COLING: 'ACL Anthology (Scopus, DBLP)',
  AAAI: 'AAAI Press / Digital Library (Scopus, DBLP)',
  IJCAI: 'IJCAI Proceedings (Scopus, DBLP)',
  KDD: 'ACM Digital Library (Scopus, DBLP, EI)',
  MM: 'ACM Digital Library (Scopus, DBLP, EI)',
  SIGIR: 'ACM Digital Library (Scopus, DBLP, EI)',
  WWW: 'ACM Digital Library (Scopus, DBLP, EI)',
  CHI: 'ACM Digital Library (Scopus, DBLP, EI)',
  CIKM: 'ACM Digital Library (Scopus, DBLP, EI)',
  WSDM: 'ACM Digital Library (Scopus, DBLP, EI)',
  ISBI: 'IEEE Xplore (Scopus, DBLP, EI)',
  ICDM: 'IEEE Xplore (Scopus, DBLP, EI)',
  ICIP: 'IEEE Xplore (Scopus, DBLP, EI)',
  ICASSP: 'IEEE Xplore (Scopus, DBLP, EI)',
  BIBM: 'IEEE Xplore (Scopus, DBLP, EI)',
};

function getPublisher(acronym: string, name: string): string {
  const key = acronym.trim().toUpperCase();
  if (PROCEEDINGS_MAP[key]) return PROCEEDINGS_MAP[key];
  const lower = name.toLowerCase();
  if (lower.includes('ieee')) return 'IEEE Xplore (Scopus, DBLP, EI)';
  if (lower.includes('acm')) return 'ACM Digital Library (Scopus, DBLP, EI)';
  if (lower.includes('springer')) return 'Springer LNCS / Proceedings (Scopus, DBLP)';
  return 'Official Proceedings (DBLP / Scopus-indexed)';
}

function getNextSubmissionMilestone(rounds: TimelineRound[]): { label: string; dateStr: string; daysLeft: number } | null {
  const now = new Date().getTime();
  const candidates: { label: string; dateStr: string; time: number }[] = [];

  rounds.forEach((r, idx) => {
    const prefix = rounds.length > 1 ? `R${idx + 1} ` : '';
    const checks: [string, string | undefined][] = [
      [`${prefix}Abstract`, r.abstract_deadline],
      [`${prefix}Submission`, r.deadline],
    ];
    checks.forEach(([label, val]) => {
      const parsed = parseDateSafe(val);
      if (parsed && parsed.getTime() > now) {
        candidates.push({ label, dateStr: val!, time: parsed.getTime() });
      }
    });
  });

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.time - b.time);
  const nearest = candidates[0];
  const daysLeft = Math.ceil((nearest.time - now) / (1000 * 60 * 60 * 24));
  return { label: nearest.label, dateStr: nearest.dateStr, daysLeft };
}

function getNextMilestone(rounds: TimelineRound[]): { label: string; dateStr: string; daysLeft: number } | null {
  // Prioritize upcoming abstract / paper submission first
  const sub = getNextSubmissionMilestone(rounds);
  if (sub) return sub;

  const now = new Date().getTime();
  const candidates: { label: string; dateStr: string; time: number }[] = [];

  rounds.forEach((r, idx) => {
    const prefix = rounds.length > 1 ? `R${idx + 1} ` : '';
    const checks: [string, string | undefined][] = [
      [`${prefix}Rebuttal`, r.rebuttal_deadline],
      [`${prefix}Notification`, r.decision_deadline],
      [`${prefix}Camera-Ready`, r.camera_ready_deadline],
    ];
    checks.forEach(([label, val]) => {
      const parsed = parseDateSafe(val);
      if (parsed && parsed.getTime() > now) {
        candidates.push({ label, dateStr: val!, time: parsed.getTime() });
      }
    });
  });

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.time - b.time);
  const nearest = candidates[0];
  const daysLeft = Math.ceil((nearest.time - now) / (1000 * 60 * 60 * 24));
  return { label: nearest.label, dateStr: nearest.dateStr, daysLeft };
}

function processConferences(raw: RawConference[]): ProcessedConference[] {
  const results: (ProcessedConference & { _subDays: number | null })[] = [];

  raw.forEach((conf) => {
    const core = conf.rank?.core?.trim() || '';
    const ccf = conf.rank?.ccf?.trim() || '';
    if (core !== 'A*' && core !== 'A') return;
    if (!conf.confs || conf.confs.length === 0) return;

    // Pick the most recent / upcoming edition
    const sorted = [...conf.confs].sort((a, b) => b.year - a.year);
    const currentYear = new Date().getFullYear();
    const upcoming = sorted.find((c) => c.year >= currentYear) || sorted[0];
    const rounds = upcoming.timeline || [];
    const nextSub = getNextSubmissionMilestone(rounds);

    results.push({
      id: upcoming.id || `${conf.title}-${upcoming.year}`,
      acronym: conf.title,
      name: conf.description,
      sub: conf.sub || 'CS',
      coreRank: core,
      ccfRank: ccf,
      year: upcoming.year,
      place: upcoming.place || 'TBD',
      confDate: upcoming.date || 'TBD',
      timezone: upcoming.timezone || 'AoE',
      link: upcoming.link || '',
      publisher: getPublisher(conf.title, conf.description),
      rounds,
      nextMilestone: getNextMilestone(rounds),
      _subDays: nextSub ? nextSub.daysLeft : null,
    });
  });

  // Sort: open abstract/submission deadlines first (soonest first), then other upcoming milestones, then A* before A
  return results.sort((a, b) => {
    if (a._subDays !== null && b._subDays === null) return -1;
    if (a._subDays === null && b._subDays !== null) return 1;
    if (a._subDays !== null && b._subDays !== null && a._subDays !== b._subDays) {
      return a._subDays - b._subDays;
    }
    if (a.nextMilestone && !b.nextMilestone) return -1;
    if (!a.nextMilestone && b.nextMilestone) return 1;
    if (a.nextMilestone && b.nextMilestone && a.nextMilestone.daysLeft !== b.nextMilestone.daysLeft) {
      return a.nextMilestone.daysLeft - b.nextMilestone.daysLeft;
    }
    if (a.coreRank !== b.coreRank) return a.coreRank === 'A*' ? -1 : 1;
    return a.acronym.localeCompare(b.acronym);
  });
}

const ConferenceRankings: React.FC = () => {
  const [conferences, setConferences] = useState<ProcessedConference[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<'All' | 'A*' | 'A'>('All');
  const [fieldFilter, setFieldFilter] = useState<'AI_ONLY' | 'ALL_CS'>('AI_ONLY');
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const fetchLiveConferences = async () => {
    setLoading(true);
    try {
      const res = await fetch(CCFDDL_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: RawConference[] = await res.json();
      setConferences(processConferences(json));
      setIsLive(true);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('Failed to fetch live conferences, using fallback:', err);
      setConferences(processConferences(FALLBACK_CONFERENCES));
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveConferences();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conferences.filter((c) => {
      if (gradeFilter !== 'All' && c.coreRank !== gradeFilter) return false;
      if (fieldFilter === 'AI_ONLY' && !['AI', 'CG', 'DM', 'HI'].includes(c.sub)) return false;
      if (upcomingOnly && !c.nextMilestone) return false;
      if (q) {
        const hay = `${c.acronym} ${c.name} ${c.place} ${c.sub}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [conferences, gradeFilter, fieldFilter, upcomingOnly, search]);

  const counts = useMemo(() => {
    const base = conferences.filter((c) =>
      fieldFilter === 'AI_ONLY' ? ['AI', 'CG', 'DM', 'HI'].includes(c.sub) : true
    );
    return {
      all: base.length,
      aStar: base.filter((c) => c.coreRank === 'A*').length,
      a: base.filter((c) => c.coreRank === 'A').length,
    };
  }, [conferences, fieldFilter]);

  return (
    <div className="conf-container">
      <div className="conf-header">
        <h2 className="conf-title">
          <FaTrophy style={{ marginRight: 12, color: '#DB202C' }} />
          Conference Tracker — CORE A* &amp; A
        </h2>
        <p className="conf-subtitle">
          Real-time deadlines, submission rounds, notifications, locations &amp; official links for CORE{' '}
          <strong>A*</strong> &amp; <strong>A</strong> ranked conferences.
        </p>

        <div className="conf-live-bar">
          <span className={`conf-live-pill ${isLive ? 'live' : 'offline'}`}>
            <span className="live-dot" />
            {isLive ? `Live Feed Connected${lastUpdated ? ` • Updated ${lastUpdated}` : ''}` : 'Cached Snapshot'}
          </span>
          <button className="conf-refresh-btn" onClick={fetchLiveConferences} disabled={loading}>
            <FaSyncAlt className={loading ? 'spin' : ''} /> Refresh
          </button>
        </div>

        {/* Search + Filter Controls */}
        <div className="conf-controls">
          <div className="conf-search-wrap">
            <FaSearch className="conf-search-icon" />
            <input
              type="text"
              className="conf-search-input"
              placeholder="Search NeurIPS, ICML, ICLR, EMNLP, CVPR, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="conf-filter-bar">
            {(['All', 'A*', 'A'] as const).map((r) => (
              <button
                key={r}
                className={`conf-filter-btn${gradeFilter === r ? ' active' : ''}`}
                onClick={() => setGradeFilter(r)}
              >
                {r === 'All'
                  ? `All (${counts.all})`
                  : r === 'A*'
                  ? `Rank A* (${counts.aStar})`
                  : `Rank A (${counts.a})`}
              </button>
            ))}

            <button
              className={`conf-filter-btn${fieldFilter === 'AI_ONLY' ? ' active' : ''}`}
              onClick={() => setFieldFilter(fieldFilter === 'AI_ONLY' ? 'ALL_CS' : 'AI_ONLY')}
              title="Toggle between AI/ML/CV/NLP and all CS domains"
            >
              {fieldFilter === 'AI_ONLY' ? 'AI / ML / CV / NLP' : 'All CS Domains'}
            </button>

            <button
              className={`conf-filter-btn${upcomingOnly ? ' active' : ''}`}
              onClick={() => setUpcomingOnly(!upcomingOnly)}
            >
              {upcomingOnly ? '⏳ Upcoming Only' : 'Show Upcoming + Past'}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="conf-loading">Fetching real-time conference schedules...</div>
      ) : filtered.length === 0 ? (
        <div className="conf-empty">No conferences match your current filters.</div>
      ) : (
        <div className="conf-grid">
          {filtered.map((conf) => {
            const isExpanded = !!expandedCards[conf.id];
            const visibleRounds = isExpanded ? conf.rounds : conf.rounds.slice(0, 1);

            return (
              <div
                key={conf.id}
                className={`conf-card rank-${conf.coreRank.replace('*', 'star')}`}
              >
                {/* Top badges */}
                <div className="conf-card-top">
                  <div className="conf-badges-left">
                    <span className={`conf-rank-badge rank-${conf.coreRank.replace('*', 'star')}`}>
                      CORE {conf.coreRank}
                    </span>
                    {conf.ccfRank && (
                      <span className="conf-ccf-badge">CCF {conf.ccfRank}</span>
                    )}
                    <span className="conf-acronym">
                      {conf.acronym} {conf.year}
                    </span>
                  </div>

                  {conf.nextMilestone && (
                    <span
                      className={`conf-countdown ${
                        conf.nextMilestone.daysLeft <= 14 ? 'urgent' : ''
                      }`}
                    >
                      <FaClock size={11} /> {conf.nextMilestone.daysLeft}d •{' '}
                      {conf.nextMilestone.label}
                    </span>
                  )}
                </div>

                <h3 className="conf-name">{conf.name}</h3>

                <div className="conf-meta-row">
                  <span className="conf-meta-item">
                    <FaMapMarkerAlt color="#DB202C" /> {conf.place}
                  </span>
                  <span className="conf-meta-item">
                    <FaCalendarAlt color="#DB202C" /> {conf.confDate}
                  </span>
                  <span className="conf-meta-item">
                    <FaBook color="#DB202C" /> Published in: <strong>{conf.publisher}</strong>
                  </span>
                </div>

                <div className="conf-sub-tag">
                  {SUB_LABELS[conf.sub] || conf.sub} • Timezone: {conf.timezone}
                </div>

                {/* Important Dates by Round */}
                <div className="conf-rounds-box">
                  <div className="conf-rounds-header">Important Dates</div>
                  {visibleRounds.length === 0 ? (
                    <div className="conf-round-empty">Schedule TBD</div>
                  ) : (
                    visibleRounds.map((round, rIdx) => (
                      <div key={rIdx} className="conf-round-block">
                        {(round.comment || conf.rounds.length > 1) && (
                          <div className="conf-round-title">
                            {round.comment || `Round ${rIdx + 1}`}
                          </div>
                        )}
                        <div className="conf-dates-grid">
                          {round.abstract_deadline && (
                            <div className="conf-date-row">
                              <span className="date-label">Abstract / Reg.</span>
                              <span className="date-val">
                                {formatDateDisplay(round.abstract_deadline)}
                              </span>
                            </div>
                          )}
                          <div className="conf-date-row">
                            <span className="date-label">Paper Submission</span>
                            <span className="date-val highlight">
                              {formatDateDisplay(round.deadline)}
                            </span>
                          </div>
                          {round.rebuttal_deadline && (
                            <div className="conf-date-row">
                              <span className="date-label">Rebuttal</span>
                              <span className="date-val">
                                {formatDateDisplay(round.rebuttal_deadline)}
                              </span>
                            </div>
                          )}
                          {round.decision_deadline && (
                            <div className="conf-date-row">
                              <span className="date-label">Notification</span>
                              <span className="date-val">
                                {formatDateDisplay(round.decision_deadline)}
                              </span>
                            </div>
                          )}
                          {round.camera_ready_deadline && (
                            <div className="conf-date-row">
                              <span className="date-label">Camera-Ready</span>
                              <span className="date-val">
                                {formatDateDisplay(round.camera_ready_deadline)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {conf.rounds.length > 1 && (
                    <button
                      className="conf-expand-btn"
                      onClick={() => toggleExpand(conf.id)}
                    >
                      {isExpanded ? (
                        <>
                          Show Fewer Rounds <FaChevronUp size={10} />
                        </>
                      ) : (
                        <>
                          Show All {conf.rounds.length} Rounds <FaChevronDown size={10} />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {conf.link && (
                  <a
                    href={conf.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="conf-link"
                  >
                    Official Conference Page <FaExternalLinkAlt size={11} />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="conf-footer-note">
        Real-time schedule &amp; CORE/CCF rankings powered by{' '}
        <a
          href="https://github.com/ccfddl/ccf-deadlines"
          target="_blank"
          rel="noopener noreferrer"
        >
          ccfddl/ccf-deadlines
        </a>
        . Always verify exact camera-ready &amp; CFP announcement dates on the official conference website.
      </p>
    </div>
  );
};

export default ConferenceRankings;
