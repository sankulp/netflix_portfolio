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
        <h3>AI-Driven Healthcare &amp; Medical Imaging Research</h3>
        <p className="research-lead-text">
          My research focuses on designing reliable, interpretable machine learning and deep learning systems for healthcare diagnostics and clinical decision support. By uniting computer vision, modern neural architectures, and multimodal clinical data, I aim to translate academic AI research into practical, trustworthy medical tools.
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
              Explainable AI in clinical settings, multimodal foundation models, self-supervised learning on limited medical datasets, generative AI, and edge-deployable healthcare systems.
            </p>
          </div>

          <div className="pillar-card">
            <h4><FaMicroscope color="#e50914" style={{ marginRight: 8 }} /> Area of Research</h4>
            <p>
              AI-assisted oral cancer and oncology detection, early lesion classification, histopathological &amp; photographic tissue analysis, and clinically grounded risk stratification.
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
