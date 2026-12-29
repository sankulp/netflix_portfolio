import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import './ProfilePage.css';

import ProfileBanner from './ProfileBanner';
import TopPicksRow from './TopPicksRow';
import ContinueWatching from './ContinueWatching';
import WhatsNew from './WhatsNew';
type ProfileType = 'Recruiter' | 'Academician' | 'Collaborator' | 'Visitor';

const ProfilePage: React.FC = () => {
  const location = useLocation();
  const backgroundGif = location.state?.backgroundGif || "https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif"; // Default GIF
  const { profileName } = useParams<{ profileName: string }>();

  const profile = ['Recruiter', 'Academician', 'Collaborator', 'Visitor'].includes(profileName!)
    ? (profileName as ProfileType)
    : 'Visitor';
  return (
    <>
      <div
        className="profile-page"
        style={{ backgroundImage: `url(${backgroundGif})` }}
      >
        <ProfileBanner
        />
      </div>
      <TopPicksRow profile={profile} />
      <ContinueWatching profile={profile} />
      <WhatsNew />
    </>
  );
};

export default ProfilePage;
