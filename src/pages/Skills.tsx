import React, { useEffect, useState } from 'react';
import './Skills.css';
import { getSkills } from '../queries/getSkills';


import {
  FaPython, FaBrain, FaDatabase, FaChartBar, FaMicrochip, FaProjectDiagram, FaRobot, FaEye
} from 'react-icons/fa';
import {
  SiTensorflow, SiPytorch, SiScikitlearn, SiKeras, SiOpencv, SiPandas, SiNumpy,
  SiJupyter, SiMicrosoftazure, SiGooglecloud, SiDocker, SiGit, SiMysql,
  SiMongodb, SiPowerbi, SiTableau, SiAnaconda, SiLinux,
  SiHuggingface, SiLangchain
} from 'react-icons/si';
import { Skill } from '../types';

// Icon map — keys must match what you enter in DatoCMS "icon" field
const iconMap: { [key: string]: JSX.Element } = {
  // Core ML / DL
  FaPython: <FaPython />,
  SiTensorflow: <SiTensorflow />,
  SiPytorch: <SiPytorch />,
  SiKeras: <SiKeras />,
  SiScikitlearn: <SiScikitlearn />,
  SiHuggingface: <SiHuggingface />,
  SiLangchain: <SiLangchain />,
  // Computer Vision
  SiOpencv: <SiOpencv />,
  FaEye: <FaEye />,
  // Data & Analytics
  SiPandas: <SiPandas />,
  SiNumpy: <SiNumpy />,
  SiPowerbi: <SiPowerbi />,
  SiTableau: <SiTableau />,
  SiMatlaboctave: <FaChartBar />,  // MATLAB fallback (SiMatlaboctave not in this react-icons version)
  FaChartBar: <FaChartBar />,
  // Databases
  SiMysql: <SiMysql />,
  SiMongodb: <SiMongodb />,
  FaDatabase: <FaDatabase />,
  // Cloud & Dev Tools
  SiMicrosoftazure: <SiMicrosoftazure />,
  SiGooglecloud: <SiGooglecloud />,
  SiDocker: <SiDocker />,
  SiGit: <SiGit />,
  SiJupyter: <SiJupyter />,
  SiAnaconda: <SiAnaconda />,
  SiLinux: <SiLinux />,
  // Concepts (generic icons)
  FaBrain: <FaBrain />,
  FaRobot: <FaRobot />,
  FaMicrochip: <FaMicrochip />,
  FaProjectDiagram: <FaProjectDiagram />,
};


function getSkillIcon(skill: Skill): JSX.Element {
  const nameLower = (skill.name || '').toLowerCase();
  if (nameLower.includes('pytorch')) return <SiPytorch />;
  if (nameLower.includes('tensorflow') || nameLower.includes('keras')) return <SiTensorflow />;
  if (nameLower.includes('computer vision') || nameLower.includes('opencv')) return <SiOpencv />;
  if (nameLower.includes('generative') || nameLower.includes('rag') || nameLower.includes('llm')) return <FaBrain />;
  if (nameLower.includes('power bi')) return <SiPowerbi />;
  if (nameLower.includes('sql') || nameLower.includes('analytics')) return <FaDatabase />;
  if (nameLower.includes('embedded') || nameLower.includes('edge')) return <FaMicrochip />;
  if (nameLower.includes('python')) return <FaPython />;
  return iconMap[skill.icon] || <FaBrain />;
}

const Skills: React.FC = () => {

  const [skillsData, setSkillsData] = useState<Skill[]>([]);

  useEffect(() => {
    async function fetchSkills() {
      const data = await getSkills();
      setSkillsData(data);
    }

    fetchSkills()
  }, []);

  if (skillsData.length === 0) return <div>Loading...</div>;

  const skillsByCategory = skillsData.reduce((acc: Record<string, Skill[]>, skill: Skill) => {
    const cat = (skill.category || '').trim();
    // Remove standalone "Programming" / "Programming & Core" category as requested
    if (!cat || cat.toLowerCase().includes('programming')) return acc;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  // Order: Medical Imaging -> Deep Learning -> Hardware & Edge -> Analytics -> others
  const getCategoryPriority = (cat: string): number => {
    const lower = cat.toLowerCase();
    if (lower.includes('medical') || lower.includes('imaging')) return 1;
    if (lower.includes('deep') || lower.includes('ai') || lower.includes('machine')) return 2;
    if (lower.includes('hardware') || lower.includes('edge')) return 3;
    if (lower.includes('analytics') || lower.includes('data')) return 4;
    return 5;
  };

  const orderedCategories = Object.keys(skillsByCategory).sort((a, b) => {
    const pA = getCategoryPriority(a);
    const pB = getCategoryPriority(b);
    if (pA !== pB) return pA - pB;
    return a.localeCompare(b);
  });

  return (
    <div className="skills-container">
      {orderedCategories.map((category, index) => (
        <div key={index} className="skill-category">
          <h3 className="category-title">{category}</h3>
          <div className="skills-grid">
            {skillsByCategory[category].map((skill: any, idx: number) => (
              <div key={idx} className="skill-card">
                <div className="icon">{getSkillIcon(skill)}</div>
                <h3 className="skill-name">
                  {skill.name.split('').map((letter: string, i: number) =>
                    letter === ' ' ? (
                      <span key={i} className="letter-space" aria-hidden="true" />
                    ) : (
                      <span key={i} className="letter" style={{ animationDelay: `${i * 0.05}s` }}>
                        {letter}
                      </span>
                    )
                  )}
                </h3>
                <p className="skill-description">{skill.description}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Skills;
