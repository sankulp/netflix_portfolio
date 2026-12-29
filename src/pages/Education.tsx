import React, { useEffect, useState } from 'react';
import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { IoSchool as SchoolIcon } from 'react-icons/io5';
import { FaStar as StarIcon } from 'react-icons/fa';
import './Education.css';
import { TimelineItem } from '../types';
import { getTimeline } from '../queries/getTimeline';
import { sortTimelineDescending, formatSummaryLines } from '../utils/timelineSort';

const Education: React.FC = () => {
  const [timeLineData, setTimeLineData] = useState<TimelineItem[] | null>(null);

  useEffect(() => {
    async function fetchTimelineItem() {
      const data = await getTimeline();
      const eduOnly = data.filter((item) => item.timelineType === 'education');
      setTimeLineData(sortTimelineDescending(eduOnly));
    }
    fetchTimelineItem();
  }, []);

  if (!timeLineData) return <div className="timeline-loading">Loading...</div>;

  return (
    <>
      <div className="timeline-container">
        <h2 className="timeline-title">🎓 Education</h2>
        <p className="timeline-subtitle">Academic qualifications (most recent first)</p>
      </div>
      <VerticalTimeline>
        {timeLineData.map((item, index) => {
          const lines = formatSummaryLines(item.summaryPoints);

          return (
            <VerticalTimelineElement
              key={index}
              className="vertical-timeline-element--education"
              contentStyle={{
                background: '#24181a',
                color: '#fff',
                borderTop: '3px solid #DB202C',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.4)',
              }}
              contentArrowStyle={{ borderRight: '7px solid #24181a' }}
              date={item.dateRange}
              iconStyle={{ background: 'rgb(219, 32, 44)', color: '#fff' }}
              icon={<SchoolIcon />}
            >
              <div style={{ color: '#fff', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: '#9ca3af' }}>
                    Degree:
                  </span>
                  <h3 className="vertical-timeline-element-title" style={{ margin: 0 }}>
                    {item.title}
                  </h3>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: '#9ca3af' }}>
                    Institute:
                  </span>
                  <h4
                    className="vertical-timeline-element-subtitle"
                    style={{ margin: 0, color: 'rgba(255,255,255,0.88)' }}
                  >
                    {item.name}
                  </h4>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: '#9ca3af' }}>
                    Duration:
                  </span>
                  <span style={{ fontSize: '0.9rem', color: '#d1d5db' }}>{item.dateRange}</span>
                </div>

                {item.techStack && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'baseline' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: '#9ca3af' }}>
                      Specialization:
                    </span>
                    <span style={{ fontSize: '0.9rem', color: '#fca5a5', fontWeight: 600 }}>
                      {item.techStack}
                    </span>
                  </div>
                )}

                {lines.length > 0 && (
                  <ul
                    style={{
                      margin: '8px 0 0',
                      paddingLeft: '18px',
                      fontSize: '0.88rem',
                      color: 'rgba(255,255,255,0.9)',
                      lineHeight: 1.45,
                    }}
                  >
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

export default Education;
