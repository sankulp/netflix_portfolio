import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TopPicksRow.css';
import { FaCode, FaBriefcase, FaCertificate, FaHandsHelping, FaProjectDiagram, FaBook, FaGraduationCap, FaUser } from 'react-icons/fa';
import { getCardArt } from '../utils/cardArt';

type ProfileType = 'Recruiter' | 'Academician' | 'Collaborator' | 'Visitor';

interface TopPicksRowProps {
  profile: ProfileType;
}

const topPicksConfig = {
  Recruiter: [
    { title: "Work Experience", imgSrc: getCardArt('experience'), icon: <FaBriefcase />, route: "/work-experience" },
    { title: "Education", imgSrc: getCardArt('education'), icon: <FaGraduationCap />, route: "/education" },
    { title: "Skills", imgSrc: getCardArt('skills'), icon: <FaCode />, route: "/skills" },
    { title: "Certifications", imgSrc: getCardArt('certifications'), icon: <FaCertificate />, route: "/certifications" },
    { title: "Peer Reviewed Conferences", imgSrc: getCardArt('conferences'), icon: <FaHandsHelping />, route: "/peer-reviewed-conferences" },
  ],
  Academician: [
    { title: "Research", imgSrc: getCardArt('research'), route: "/research", icon: <FaBook /> },
    { title: "Publications", imgSrc: getCardArt('publications'), route: "/publications", icon: <FaProjectDiagram /> },
    { title: "Peer Reviewed Conferences", imgSrc: getCardArt('conferences'), route: "/peer-reviewed-conferences", icon: <FaHandsHelping /> },
    { title: "Research Interests", imgSrc: getCardArt('interests'), route: "/research-interests", icon: <FaBriefcase /> },
  ],
  Collaborator: [
    { title: "Research Interests", imgSrc: getCardArt('interests'), route: "/research-interests", icon: <FaHandsHelping /> },
    { title: "Skills", imgSrc: getCardArt('skills'), route: "/skills", icon: <FaCode /> },
    { title: "Work Experience", imgSrc: getCardArt('experience'), route: "/work-experience", icon: <FaBriefcase /> },
    { title: "Publications", imgSrc: getCardArt('publications'), route: "/publications", icon: <FaProjectDiagram /> },
  ],
  Visitor: [
    { title: "About", imgSrc: getCardArt('about'), route: "/about", icon: <FaUser /> },
    { title: "Work Experience", imgSrc: getCardArt('experience'), route: "/work-experience", icon: <FaBriefcase /> },
    { title: "Education", imgSrc: getCardArt('education'), route: "/education", icon: <FaGraduationCap /> },
    { title: "Research", imgSrc: getCardArt('research'), route: "/research", icon: <FaBook /> },
    { title: "Skills", imgSrc: getCardArt('skills'), route: "/skills", icon: <FaCode /> },
  ]
};

const profileLabels: Record<ProfileType, string> = {
  Recruiter: 'Recruiter / HR',
  Academician: 'Academician',
  Collaborator: 'Collaborator',
  Visitor: 'Visitor',
};

const TopPicksRow: React.FC<TopPicksRowProps> = ({ profile }) => {
  const navigate = useNavigate();
  const topPicks = topPicksConfig[profile];

  return (
    <div className="top-picks-row">
      <h2 className="row-title">Today's Top Picks for {profileLabels[profile]}</h2>
      <div className="card-row">
      {topPicks.map((pick, index) => (
          <div 
            key={index} 
            className="pick-card" 
            onClick={() => navigate(pick.route)}
            style={{ animationDelay: `${index * 0.2}s` }} // Adding delay based on index
          >
            <img src={pick.imgSrc} alt={pick.title} className="pick-image" />
            <div className="overlay">
              <div className="pick-label">{pick.title}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopPicksRow;
