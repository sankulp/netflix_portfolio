import React from 'react';
import { Link } from 'react-router-dom';
import './ContinueWatching.css';
import { getCardArt } from '../utils/cardArt';

type ProfileType = 'Recruiter' | 'Academician' | 'Collaborator' | 'Visitor';

interface ContinueWatchingProps {
  profile: ProfileType;
}

const continueWatchingConfig = {
  Recruiter: [
    { title: "At a Glance", imgSrc: getCardArt('glance'), link: "/at-a-glance" },
    { title: "Invited Talks", imgSrc: getCardArt('talks'), link: "/invited-talks" },
    { title: "Contact Me", imgSrc: getCardArt('contact'), link: "/contact-me" }
  ],
  Academician: [
    { title: "At a Glance", imgSrc: getCardArt('glance'), link: "/at-a-glance" },
    { title: "Invited Talks", imgSrc: getCardArt('talks'), link: "/invited-talks" },
    { title: "Contact Me", imgSrc: getCardArt('contact'), link: "/contact-me" }
  ],
  Collaborator: [
    { title: "Current Research Problem", imgSrc: getCardArt('problems'), link: "/research-problems" },
    { title: "Open to Collaboration", imgSrc: getCardArt('collaborate'), link: "/open-to-collaborate" },
    { title: "Contact Me", imgSrc: getCardArt('contact'), link: "/contact-me" }
  ],
  Visitor: [
    { title: "Currently", imgSrc: getCardArt('currently'), link: "/currently" },
    { title: "Fun Facts", imgSrc: getCardArt('funfacts'), link: "/fun-facts" },
    { title: "Contact Me", imgSrc: getCardArt('contact'), link: "/contact-me" }
  ]
};

const ContinueWatching: React.FC<ContinueWatchingProps> = ({ profile }) => {
  const continueWatching = continueWatchingConfig[profile];

  return (
    <div className="continue-watching-row">
      <h2 className="row-title">Continue Watching</h2>
      <div className="card-row">
        {continueWatching.map((pick, index) => (
          <Link to={pick.link} key={index} className="pick-card">
            <img src={pick.imgSrc} alt={pick.title} className="pick-image" />
            <div className="overlay">
              <div className="pick-label">{pick.title}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ContinueWatching;
