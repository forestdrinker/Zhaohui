import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI } from "@google/genai";

// --- Data Constants ---
const BASIC_INFO = {
  groupName: "计算机科学与技术学院朝晖青年志愿者服务团",
  shortName: "朝晖",
  leader: "王思娇",
  advisor: "依里夏提·库热西",
  organization: "计算机学院团委",
};

const STATS = {
  registeredVolunteers: 1203,
  longTermProjects: 3,
  totalParticipants: 2448,
  totalHours: 14288.5,
  avgHours: 5.83,
  year2025: {
    count: 35,
    participants: 663,
    hours: 4267,
  },
};

const PROJECT_TYPES = [
  { name: "社区服务", active: true },
  { name: "助老服务", active: true },
  { name: "助残服务", active: false },
  { name: "关爱服务", active: true },
  { name: "生态环保", active: false },
  { name: "赛会服务", active: true },
  { name: "交通文明", active: false },
  { name: "乡村振兴", active: false },
  { name: "卫生健康", active: false },
];

const NEWS_LIST = [
  "计算机学院“朝晖”青年志愿者团赴西城区图书馆开展电脑培训活动",
  "中国科学报专题报道我校计算机学院朝晖青年志愿者服务团",
  "【媒体联播】为了孩子 为了梦想——访计算机学院朝晖青年志愿者团",
  "计算机学院朝晖青年志愿者团全团大会暨明圆学校赠送锦旗仪式成功举行",
  "计算机学院朝晖青年志愿者服务团开展募捐活动",
  "北京交通大学计算机学院“朝晖”青年志愿者服务团明圆学校运动会活动",
  "北交大“朝晖”志愿者服务团爱心活动纪实",
  "计算机学院朝晖志愿者团为聋哑学生举办科技讲座",
  "计算机学院朝晖志愿者服务团成功举办创意纸绳大赛",
  "晖手，缘援e站——计算机学院“朝晖”志愿者团外来务工人员计算机培训拉开帷幕",
  "我校朝晖青年志愿者服务团联合五校开展“关爱残疾人，关注残奥会”系列活动",
];

const SERVICE_OBJECTS = [
  { name: "中老年人", value: 40, color: "#ffab00" },
  { name: "青少年", value: 35, color: "#ff6d00" },
  { name: "儿童", value: 25, color: "#ff3d00" },
];

// --- Components ---

const Card = ({ title, children, className = "" }: { title: string; children?: React.ReactNode; className?: string }) => (
  <div className={`dashboard-card ${className}`}>
    <div className="card-header">
      <span className="card-title-icon">★</span>
      <span className="card-title">{title}</span>
    </div>
    <div className="card-body">{children}</div>
    <div className="card-corner corner-tl"></div>
    <div className="card-corner corner-tr"></div>
    <div className="card-corner corner-bl"></div>
    <div className="card-corner corner-br"></div>
  </div>
);

const NumberDisplay = ({ label, value, unit, size = "normal" }: { label: string; value: number | string; unit?: string; size?: string }) => (
  <div className={`number-display size-${size}`}>
    <div className="nd-label">{label}</div>
    <div className="nd-value-container">
      <span className="nd-value">{value}</span>
      {unit && <span className="nd-unit">{unit}</span>}
    </div>
  </div>
);

// --- Main Application ---

const App = () => {
  const [time, setTime] = useState(new Date());
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [volunteerImages, setVolunteerImages] = useState<string[]>([]);
  const generatedRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (generatedRef.current) return;
    generatedRef.current = true;

    const generateAssets = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = "gemini-2.5-flash-image";

        // 1. Generate Logo
        const logoPrompt = "A golden, minimalist circular logo design on a dark red background. The design features a stylized rising sun (Zhaohui) and abstract figures of volunteers. Vector art style, clean lines, high contrast.";
        ai.models.generateContent({
            model,
            contents: { parts: [{ text: logoPrompt }] }
        }).then(res => {
             const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
             if (part?.inlineData) {
                 setLogoUrl(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
             }
        }).catch(err => console.error("Logo generation failed", err));

        // 2. Generate Volunteer Photos
        const photoPrompts = [
            "A photorealistic wide shot of young Chinese college volunteers in red vests helping happy elderly people use smartphones in a community center. Warm lighting, genuine smiles, high quality, 4k.",
            "A photorealistic wide shot of young Chinese college volunteers in red vests teaching children in a bright classroom. Educational atmosphere, blackboard in background, high quality, 4k."
        ];

        // Generate images sequentially or in parallel
        Promise.all(photoPrompts.map(prompt => 
            ai.models.generateContent({
                model,
                contents: { parts: [{ text: prompt }] }
            }).then(res => {
                const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
                if (part?.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
                return null;
            })
        )).then(results => {
            const validImages = results.filter((img): img is string => img !== null);
            setVolunteerImages(validImages);
        }).catch(err => console.error("Photo generation failed", err));

      } catch (e) {
        console.error("AI Generation Error", e);
      }
    };

    if (process.env.API_KEY) {
        generateAssets();
    }
  }, []);

  // Filter active project types
  const activeProjectTypes = PROJECT_TYPES.filter(type => type.active);

  return (
    <div className="dashboard-container">
      {/* Styles */}
      <style>{`
        :root {
          --bg-dark: #1a0505;
          --bg-card: rgba(40, 10, 10, 0.65);
          --border-color: rgba(255, 215, 0, 0.3);
          --text-primary: #ffffff;
          --text-secondary: #cccccc;
          --accent-gold: #fbbf24;
          --accent-red: #ef4444;
          --accent-glow: rgba(251, 191, 36, 0.5);
        }

        body, html {
          height: 100%;
          background: radial-gradient(circle at center, #4a0000 0%, #1a0000 100%);
          color: var(--text-primary);
        }

        .dashboard-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          padding: 10px 15px 15px 15px;
          box-sizing: border-box;
          background-image: 
            linear-gradient(rgba(0,0,0,0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.2) 1px, transparent 1px);
          background-size: 20px 20px;
        }

        /* Header */
        .header {
          position: relative;
          height: 70px;
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 10px;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='transparent'/%3E%3Cstop offset='0.2' stop-color='%23660000'/%3E%3Cstop offset='0.5' stop-color='%23aa0000'/%3E%3Cstop offset='0.8' stop-color='%23660000'/%3E%3Cstop offset='1' stop-color='transparent'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M0,0 L100%25,0 L90%25,80 L10%25,80 Z' fill='url(%23g)' opacity='0.5'/%3E%3C/svg%3E") no-repeat center top;
          background-size: 100% 100%;
        }

        .header-title {
          font-size: 28px;
          font-weight: bold;
          letter-spacing: 4px;
          text-shadow: 0 0 10px rgba(255, 215, 0, 0.7);
          background: linear-gradient(to bottom, #fff, #ffd700);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          z-index: 2;
          text-align: center;
        }

        .header-time {
          position: absolute;
          right: 20px;
          top: 25px;
          font-size: 16px;
          color: var(--accent-gold);
          font-family: monospace;
        }

        /* Layout Grid */
        .main-content {
          display: grid;
          grid-template-columns: 28% 44% 28%;
          gap: 12px;
          flex: 1;
          min-height: 0; /* Prevent overflow */
        }

        .column {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 0;
        }

        /* Card Styles */
        .dashboard-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          position: relative;
          padding: 12px;
          flex: 1;
          display: flex;
          flex-direction: column;
          box-shadow: 0 0 15px rgba(0,0,0,0.5) inset;
        }
        .dashboard-card.flex-none {
          flex: none;
        }
        .dashboard-card.h-compact {
           flex: none;
        }

        .card-header {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 6px;
        }

        .card-title-icon {
          color: var(--accent-gold);
          margin-right: 8px;
          font-size: 16px;
        }

        .card-title {
          font-size: 16px;
          color: var(--text-primary);
          font-weight: 600;
        }

        .card-body {
          flex: 1;
          overflow: hidden; /* Changed from auto to hidden for cleaner custom layouts */
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .scrollable-body {
          overflow-y: auto;
          flex: 1;
        }

        /* Decorative Corners */
        .card-corner {
          position: absolute;
          width: 10px;
          height: 10px;
          border: 2px solid var(--accent-gold);
          transition: all 0.3s ease;
        }
        .corner-tl { top: -1px; left: -1px; border-right: none; border-bottom: none; }
        .corner-tr { top: -1px; right: -1px; border-left: none; border-bottom: none; }
        .corner-bl { bottom: -1px; left: -1px; border-right: none; border-top: none; }
        .corner-br { bottom: -1px; right: -1px; border-left: none; border-top: none; }

        /* Specific Components */
        
        /* Logo Section */
        .logo-section {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 10px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          position: relative;
          min-height: 140px;
          box-shadow: 0 0 15px rgba(0,0,0,0.5) inset;
        }
        .logo-section-inner {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            border: 2px solid var(--accent-gold);
            box-shadow: 0 0 20px var(--accent-glow);
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #000;
        }
        .logo-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .logo-text {
            color: var(--accent-gold);
            font-weight: bold;
        }

        /* Info Rows */
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 13px;
        }
        .info-label { color: var(--text-secondary); }
        .info-value { color: var(--accent-gold); font-weight: bold; text-align: right;}

        /* Project Types Grid */
        .project-types {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          align-content: start;
        }
        .type-item {
          display: flex;
          align-items: center;
          padding: 6px;
          background: rgba(0,0,0,0.3);
          border-radius: 4px;
          font-size: 13px;
        }
        .checkbox {
          width: 14px;
          height: 14px;
          border: 1px solid var(--accent-gold);
          margin-right: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .checkbox.checked::after {
          content: '✓';
          color: var(--accent-gold);
          font-size: 12px;
        }
        .type-name {
          color: #fff;
          text-shadow: 0 0 5px var(--accent-gold);
        }

        /* Volunteer Spirit */
        .spirit-container {
            margin-top: 15px;
            background: linear-gradient(to bottom, rgba(255,215,0,0.05), rgba(255,0,0,0.1));
            border: 1px solid rgba(255,215,0,0.2);
            padding: 10px;
            border-radius: 4px;
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .spirit-title {
            text-align: center;
            color: var(--accent-gold);
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 12px;
            letter-spacing: 2px;
            text-shadow: 0 0 5px rgba(251, 191, 36, 0.5);
        }
        .spirit-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            flex: 1;
        }
        .spirit-item {
            background: rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 16px;
            font-weight: bold;
            border-radius: 4px;
            border: 1px solid rgba(255,255,255,0.05);
            box-shadow: inset 0 0 5px rgba(0,0,0,0.5);
            transition: all 0.3s;
        }
        .spirit-item:hover {
            border-color: var(--accent-gold);
            color: var(--accent-gold);
            box-shadow: inset 0 0 10px rgba(251, 191, 36, 0.2);
        }


        /* Big Numbers */
        .number-display {
          text-align: center;
          padding: 8px;
          background: rgba(255, 69, 0, 0.1);
          border: 1px solid rgba(255, 69, 0, 0.3);
          margin-bottom: 0;
        }
        .size-large .nd-value { font-size: 36px; color: #ffd700; text-shadow: 0 0 20px rgba(255, 215, 0, 0.5); }
        .size-normal .nd-value { font-size: 24px; color: #ffab40; }
        
        .nd-label { font-size: 13px; color: var(--text-secondary); margin-bottom: 4px; }
        .nd-value { font-weight: bold; font-family: "Impact", sans-serif; letter-spacing: 2px; }
        .nd-unit { font-size: 12px; color: var(--text-secondary); margin-left: 5px; }

        /* News List */
        .news-list {
          height: 100%;
          overflow: hidden;
        }
        .news-item {
          padding: 8px 0;
          border-bottom: 1px dashed rgba(255,255,255,0.1);
          font-size: 13px;
          line-height: 1.4;
          display: flex;
          align-items: flex-start;
        }
        .news-dot {
          min-width: 6px;
          height: 6px;
          background: var(--accent-gold);
          border-radius: 50%;
          margin-top: 6px;
          margin-right: 10px;
        }
        .news-text { color: #eee; }

        /* Service Objects Chart (Donut Simulation) */
        .donut-chart-container {
          display: flex;
          justify-content: space-around;
          align-items: center;
          height: 100%;
        }
        .donut-legend {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .legend-item { display: flex; align-items: center; font-size: 13px; }
        .legend-color { width: 12px; height: 12px; margin-right: 8px; }
        
        .css-pie {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: conic-gradient(
            #ffab00 0% 40%, 
            #ff6d00 40% 75%, 
            #ff3d00 75% 100%
          );
          position: relative;
          box-shadow: 0 0 20px rgba(255, 69, 0, 0.4);
        }
        .css-pie::after {
          content: "服务对象";
          position: absolute;
          width: 60px;
          height: 60px;
          background: var(--bg-card);
          border-radius: 50%;
          top: 20px;
          left: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: #fff;
        }

        /* 2025 Grid */
        .stats-2025 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          text-align: center;
          margin-top: 5px;
        }
        .stat-box {
          background: rgba(255,255,255,0.05);
          padding: 10px 5px;
          border-radius: 4px;
        }
        .stat-box-label { font-size: 12px; color: #aaa; margin-bottom: 5px; }
        .stat-box-val { font-size: 18px; color: var(--accent-gold); font-weight: bold; }

        /* Photo Wall */
        .photo-wall {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          padding: 8px;
          background: linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,215,0,0.05) 100%);
          border-radius: 4px;
          border: 1px solid rgba(255,215,0,0.1);
        }
        .photo-placeholder {
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 4px;
          position: relative;
          overflow: hidden;
          transition: transform 0.3s;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .photo-placeholder img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            animation: fadeIn 1s;
        }
        .photo-placeholder:hover {
          transform: scale(1.02);
          border-color: var(--accent-gold);
        }
        .loading-spinner {
            width: 30px;
            height: 30px;
            border: 3px solid rgba(255,215,0,0.3);
            border-top-color: var(--accent-gold);
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        /* Scrolling News Animation */
        @keyframes scrollUp {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .scrolling-content {
          animation: scrollUp 20s linear infinite;
        }
        .scrolling-wrapper {
          height: 100%;
          overflow: hidden;
          position: relative;
        }
        
      `}</style>

      {/* Header */}
      <header className="header">
        <div className="header-title">朝晖青年志愿者服务团智慧数据看板</div>
        <div className="header-time">{time.toLocaleTimeString()}</div>
      </header>

      <div className="main-content">
        {/* Left Column */}
        <div className="column">
          {/* Logo Section */}
          <div className="logo-section">
              <div className="logo-section-inner">
                 {logoUrl ? <img src={logoUrl} className="logo-img" alt="Logo" /> : <span className="logo-text">LOGO</span>}
              </div>
              <div className="card-corner corner-tl"></div>
              <div className="card-corner corner-tr"></div>
              <div className="card-corner corner-bl"></div>
              <div className="card-corner corner-br"></div>
          </div>

          <Card title="组织基本信息" className="flex-none">
            <div className="scrollable-body">
              <div className="info-row">
                <span className="info-label">团体名称</span>
                <span className="info-value text-right" style={{ maxWidth: "60%" }}>
                  {BASIC_INFO.groupName}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">负责人</span>
                <span className="info-value">{BASIC_INFO.leader}</span>
              </div>
              <div className="info-row">
                <span className="info-label">指导教师</span>
                <span className="info-value">{BASIC_INFO.advisor}</span>
              </div>
              <div className="info-row">
                <span className="info-label">所在组织</span>
                <span className="info-value">{BASIC_INFO.organization}</span>
              </div>
              <div className="info-row" style={{ marginTop: '10px', alignItems: 'center' }}>
                <span className="info-label">注册志愿者</span>
                <span className="info-value" style={{ fontSize: '20px', color: '#fbbf24' }}>
                  {STATS.registeredVolunteers} 人
                </span>
              </div>
            </div>
          </Card>

          <Card title="志愿项目类型" className="flex-1">
            <div className="project-types scrollable-body" style={{ flex: 'none' }}>
              {activeProjectTypes.map((type, idx) => (
                <div
                  key={idx}
                  className="type-item active"
                >
                  <div className="checkbox checked"></div>
                  <span className="type-name">{type.name}</span>
                </div>
              ))}
            </div>

            {/* Volunteer Spirit Section */}
            <div className="spirit-container">
                <div className="spirit-title">★ 志愿精神 ★</div>
                <div className="spirit-grid">
                    <div className="spirit-item">奉献</div>
                    <div className="spirit-item">友爱</div>
                    <div className="spirit-item">互助</div>
                    <div className="spirit-item">进步</div>
                </div>
            </div>
          </Card>
        </div>

        {/* Center Column */}
        <div className="column">
          <Card title="核心数据概览" className="flex-none">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <NumberDisplay
                label="累计服务时长"
                value={STATS.totalHours}
                unit="小时"
                size="large"
              />
              <NumberDisplay
                label="累计参与人次"
                value={STATS.totalParticipants}
                unit="人次"
                size="large"
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
               <NumberDisplay
                label="人均服务时长"
                value={STATS.avgHours}
                unit="小时/人"
              />
               <NumberDisplay
                label="长期开展项目数"
                value={STATS.longTermProjects}
                unit="个"
              />
            </div>
          </Card>

          <Card title="2025年度数据分析" className="flex-none">
            <div className="stats-2025">
              <div className="stat-box">
                <div className="stat-box-label">年度项目开展</div>
                <div className="stat-box-val">{STATS.year2025.count} <span style={{fontSize: '12px'}}>次</span></div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">年度参与人次</div>
                <div className="stat-box-val">{STATS.year2025.participants} <span style={{fontSize: '12px'}}>人</span></div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">年度服务时长</div>
                <div className="stat-box-val">{STATS.year2025.hours} <span style={{fontSize: '12px'}}>小时</span></div>
              </div>
            </div>
          </Card>

          <Card title="志愿风采" className="flex-1">
            <div className="photo-wall">
               {volunteerImages.length > 0 ? (
                   volunteerImages.map((imgSrc, idx) => (
                       <div key={idx} className="photo-placeholder">
                           <img src={imgSrc} alt={`Volunteer ${idx}`} />
                       </div>
                   ))
               ) : (
                   <>
                       <div className="photo-placeholder">
                           <div className="loading-spinner"></div>
                       </div>
                       <div className="photo-placeholder">
                           <div className="loading-spinner"></div>
                       </div>
                   </>
               )}
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="column">
          <Card title="新闻动态" className="h-1/2">
            <div className="scrolling-wrapper">
              <div className="scrolling-content">
                {/* Duplicate the list to create seamless loop effect */}
                {NEWS_LIST.concat(NEWS_LIST).map((news, idx) => (
                  <div key={idx} className="news-item">
                    <div className="news-dot"></div>
                    <div className="news-text">{news}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card title="主要服务对象分布" className="h-1/2">
            <div className="donut-chart-container">
              <div className="css-pie"></div>
              <div className="donut-legend">
                {SERVICE_OBJECTS.map((obj, idx) => (
                  <div key={idx} className="legend-item">
                    <div
                      className="legend-color"
                      style={{ backgroundColor: obj.color }}
                    ></div>
                    <span>
                      {obj.name} {obj.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{marginTop: '15px', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px'}}>
               <div style={{color: '#aaa', fontSize: '12px', marginBottom: '5px'}}>重点服务</div>
               <div style={{color: '#fff', fontSize: '13px'}}>
                 计算机技能培训 (助老/助残)
               </div>
               <div style={{color: '#fff', fontSize: '13px', marginTop: '5px'}}>
                 支教与科普 (青少年/儿童)
               </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root"));
root.render(<App />);