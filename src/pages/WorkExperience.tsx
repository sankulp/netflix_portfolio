import React, { useEffect, useState } from 'react';
import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { MdOutlineWork as WorkIcon } from 'react-icons/md';
import { FaChalkboardTeacher, FaStar as StarIcon } from 'react-icons/fa';
import './WorkExperience.css';
import { TimelineItem } from '../types';
import { getTimeline } from '../queries/getTimeline';
import { sortTimelineDescending, formatSummaryLines } from '../utils/timelineSort';

const EXTRA_WORK_ENTRIES: TimelineItem[] = [
  {
    timelineType: 'work',
    title: 'AI & Generative AI Trainer (3-Day Training Session)',
    name: 'GL Bajaj Institute of Technology & Management',
    dateRange: 'Oct 2026',
    techStack: 'AI Foundations, Prompt Engineering, RAG, AI Agents, Responsible AI',
    summaryPoints: [
      'AI Foundations: ML, DL, GenAI & agentic systems; Transformers, attention, tokens & context windows',
      'Prompt Engineering: Zero/few-shot & CoT prompting, constraints, structured schemas & temperature',
      'RAG: Chunking, embeddings, hybrid retrieval with reranking, metadata filtering & RAG vs fine-tuning',
      'AI Agents: Tool calling, ReAct loop, multi-agent pipelines & human oversight for irreversible actions',
      'Responsible AI: Hallucination mitigation, prompt injection, grounding, explainability, EU AI Act & GDPR',
    ],
  },
  {
    timelineType: 'work',
    title: 'Guest Faculty',
    name: 'Apeejay Institute of Mass Communication',
    dateRange: 'Feb 2026 - May 2026',
    techStack: 'Data Management',
    summaryPoints: ['Served as Guest Faculty teaching Data Management'],
  },
];

function isGuestOrVisiting(item: TimelineItem): boolean {
  const hay = `${item.title || ''} ${item.name || ''}`.toLowerCase();
  return (
    hay.includes('guest') ||
    hay.includes('visiting') ||
    hay.includes('lecture') ||
    hay.includes('talk') ||
    hay.includes('session') ||
    hay.includes('trainer') ||
    hay.includes('adjunct')
  );
}

const WorkExperience: React.FC = () => {
  const [timeLineData, setTimeLineData] = useState<TimelineItem[] | null>(null);

  useEffect(() => {
    async function fetchTimelineItem() {
      const data = await getTimeline();
      const cmsWork = data.filter((item) => item.timelineType === 'work');

      // Merge extra curated entries without duplicating if already added in DatoCMS
      const merged = [...cmsWork];
      EXTRA_WORK_ENTRIES.forEach((extra) => {
        const exists = merged.some(
          (m) =>
            m.name?.toLowerCase().includes(extra.name.toLowerCase().split(' ')[0]) &&
            m.dateRange?.toLowerCase() === extra.dateRange.toLowerCase()
        );
        if (!exists) merged.push(extra);
      });

      setTimeLineData(sortTimelineDescending(merged));
    }
    fetchTimelineItem();
  }, []);

  if (!timeLineData) return <div className="timeline-loading">Loading...</div>;

  return (
    <>
      <div className="timeline-container">
        <h2 className="timeline-title">💼 Work Experience &amp; Guest Sessions</h2>
      </div>
      <VerticalTimeline>
        {timeLineData.map((item, index) => {
          const isGuest = isGuestOrVisiting(item);
          const lines = formatSummaryLines(item.summaryPoints);

          return (
            <VerticalTimelineElement
              key={index}
              position={isGuest ? 'right' : 'left'}
              className="vertical-timeline-element--work"
              contentStyle={{
                background: isGuest ? '#1b222c' : '#24191b',
                color: '#fff',
                borderTop: isGuest ? '3px solid #2196f3' : '3px solid #DB202C',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.4)',
              }}
              contentArrowStyle={{
                borderRight: isGuest ? '7px solid #1b222c' : '7px solid #24191b',
              }}
              date={item.dateRange}
              iconStyle={{
                background: isGuest ? 'rgb(33, 150, 243)' : '#DB202C',
                color: '#fff',
              }}
              icon={isGuest ? <FaChalkboardTeacher /> : <WorkIcon />}
            >
              <div className="tl-card-body">
                <span className={`tl-type-badge ${isGuest ? 'guest' : 'work'}`}>
                  {isGuest ? 'Guest Session' : 'Experience'}
                </span>

                <div className="tl-field-row">
                  <span className="tl-field-label">Role:</span>
                  <h3 className="vertical-timeline-element-title tl-role">{item.title}</h3>
                </div>

                <div className="tl-field-row">
                  <span className="tl-field-label">Institute / Org:</span>
                  <h4 className="vertical-timeline-element-subtitle tl-institute">{item.name}</h4>
                </div>

                <div className="tl-field-row">
                  <span className="tl-field-label">Duration:</span>
                  <span className="tl-field-value">{item.dateRange}</span>
                </div>

                {item.techStack && (
                  <div className="tl-field-row">
                    <span className="tl-field-label">
                      {isGuest ? 'Subjects / Courses:' : 'Subjects / Stack:'}
                    </span>
                    <span className="tl-field-value tl-tech">{item.techStack}</span>
                  </div>
                )}

                {lines.length > 0 && (
                  <ul className="tl-summary-list">
                    {lines.map((line, lIdx) => (
                      <li key={lIdx}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            </VerticalTimelineElement>
          );
        })}
        <VerticalTimelineElement
          iconStyle={{ background: 'rgb(16, 204, 82)', color: '#fff' }}
          icon={<StarIcon />}
        />
      </VerticalTimeline>
    </>
  );
};

export default WorkExperience;
