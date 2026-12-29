import React from 'react';
import './Research.css';
import { Link } from 'react-router-dom';
import { FaMicroscope, FaBrain, FaLightbulb, FaArrowRight, FaBookOpen } from 'react-icons/fa';

const Research: React.FC = () => {
  return (
    <div className="research-container">
      <div className="research-header">
        <h2 className="research-title">🔬 Doctoral Research Overview</h2>
        <p className="research-subtitle">
          Department of Computer Science &amp; Engineering, Delhi Technological University (DTU)
        </p>
      </div>

      <div className="research-main-card">
        <h3>Trustworthy AI Systems for Healthcare</h3>
        <p className="research-lead-text">
          My research focuses on building trustworthy AI systems for healthcare — designing models that are not only accurate, but also explainable, calibrated, robust, and clinically reliable. I am actively exploring how transparent deep learning and multimodal clinical architectures can support real-world medical diagnostics and decision-making.
        </p>

        <div className="research-pillars">
          <div className="pillar-card">
            <h4><FaBrain color="#e50914" style={{ marginRight: 8 }} /> Area of Expertise</h4>
            <p>
              Deep learning architectures, convolutional neural networks, vision transformers, medical image analysis, computer vision pipelines, and end-to-end model training &amp; evaluation.
            </p>
          </div>

          <div className="pillar-card">
            <h4><FaLightbulb color="#e50914" style={{ marginRight: 8 }} /> Area of Interest</h4>
            <p>
              Trustworthy &amp; Explainable AI (XAI), uncertainty estimation, robustness under distribution shift, multimodal foundation models, and edge-deployable healthcare systems.
            </p>
          </div>

          <div className="pillar-card">
            <h4><FaMicroscope color="#e50914" style={{ marginRight: 8 }} /> Area of Research</h4>
            <p>
              Trustworthy AI systems for healthcare — building interpretable, reliable, and clinically grounded AI workflows across medical imaging, oncology screening, and clinical decision support.
            </p>
          </div>
        </div>

        <div className="research-actions">
          <Link to="/research-problems" className="research-cta-btn">
            Explore Research Problems <FaArrowRight />
          </Link>
          <Link to="/publications" className="research-secondary-btn">
            View Publications <FaBookOpen />
          </Link>
          <Link to="/research-interests" className="research-secondary-btn">
            Research Interests
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Research;
