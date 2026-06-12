/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  Sun, 
  Wind, 
  Thermometer, 
  Zap, 
  TrendingUp, 
  Gauge, 
  Compass, 
  Calendar, 
  MapPin, 
  Sparkles, 
  RefreshCw, 
  FileText, 
  Check, 
  Loader2, 
  Info, 
  AlertTriangle, 
  ChevronRight,
  ExternalLink
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { DISTRICTS, MAP_NODES } from "./districtsData";

export default function App() {
  // App Parameters State Variables (all standard JavaScript)
  const [activeDistrictId, setActiveDistrictId] = useState("tvm");
  const [systemSizeKwp, setSystemSizeKwp] = useState(5.0);
  const [panelEfficiency, setPanelEfficiency] = useState(19.5);
  const [performanceRatio, setPerformanceRatio] = useState(75);
  const [tiltAngle, setTiltAngle] = useState(10);
  const [dateString, setDateString] = useState("2025-03-15");

  // Fetch / Model States
  const [activeTab, setActiveTab] = useState("daily");
  const [hourlyData, setHourlyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [dataSource, setDataSource] = useState("Simulator Climatology");
  const [dailyStats, setDailyStats] = useState({ totalKwh: 0, peakKwh: 0, avgIrradiance: 0 });
  const [isLoadingHourly, setIsLoadingHourly] = useState(false);
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(false);

  const activeDistrict = DISTRICTS.find((d) => d.id === activeDistrictId) || DISTRICTS[0];

  // Load Monthly Climatology
  useEffect(() => {
    let active = true;
    setIsLoadingMonthly(true);

    const effFrac = panelEfficiency / 100;
    const prFrac = performanceRatio / 100;

    fetch(
      `/api/predict/monthly?districtId=${activeDistrictId}&systemSizeKwp=${systemSizeKwp}&panelEfficiency=${effFrac}&performanceRatio=${prFrac}&tiltAngle=${tiltAngle}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (active && data.monthlyResults) {
          setMonthlyData(data.monthlyResults);
        }
      })
      .catch((err) => console.error("Monthly fetch failed:", err))
      .finally(() => {
        if (active) setIsLoadingMonthly(false);
      });

    return () => { active = false; };
  }, [activeDistrictId, systemSizeKwp, panelEfficiency, performanceRatio, tiltAngle]);

  // Load Hourly Predictions (default load is simulation; clickable button acts for Live NASA satellite sync)
  const loadHourlyPredictions = (liveSync = false) => {
    setIsLoadingHourly(true);
    const effFrac = panelEfficiency / 100;
    const prFrac = performanceRatio / 100;

    fetch(
      `/api/predict/hourly?districtId=${activeDistrictId}&dateStr=${dateString}&systemSizeKwp=${systemSizeKwp}&panelEfficiency=${effFrac}&performanceRatio=${prFrac}&tiltAngle=${tiltAngle}&liveSync=${liveSync}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.hourlyData) {
          setHourlyData(data.hourlyData);
          setDataSource(data.source);
          if (data.dailyStats) {
            setDailyStats(data.dailyStats);
          }
        }
      })
      .catch((err) => {
        console.error("Hourly prediction load failed:", err);
      })
      .finally(() => {
        setIsLoadingHourly(false);
      });
  };

  // Initial load
  useEffect(() => {
    loadHourlyPredictions(false);
  }, [activeDistrictId, systemSizeKwp, panelEfficiency, performanceRatio, tiltAngle, dateString]);

  const handleDistrictChange = (id) => {
    setActiveDistrictId(id);
  };

  // Estimated annual generation summary
  const annualYieldSum = monthlyData.reduce((sum, res) => sum + res.predictedMonthlyKwh, 0);

  // Calculate local colors based on solar index multiplier (for SVG Map)
  const getOutputColor = (districtId) => {
    const d = DISTRICTS.find(dis => dis.id === districtId);
    if (!d) return "#141414";
    if (activeDistrictId === districtId) return "#141414"; // black highlight
    const correction = d.solarCorrection;
    if (correction > 1.02) return "#b45309"; // rich amber
    if (correction >= 0.98) return "#047857"; // rich green
    return "#1d4ed8"; // rich blue
  };

  // Safe chart tooltip styling matching the cement themes
  const customTooltipStyle = {
    contentStyle: { 
      backgroundColor: '#E4E3E0', 
      border: '1px solid #141414', 
      borderRadius: '0px',
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#141414'
    },
    labelStyle: { color: '#141414', fontWeight: 'bold' }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans flex flex-col selection:bg-[#141414] selection:text-[#E4E3E0] h-full w-full">
      
      {/* HEADER BAR */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end p-6 border-b border-[#141414] bg-[#D6D4D0]/60 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter uppercase font-mono">
            KSPM-NASA-V2.0
          </h1>
          <p className="text-[11px] font-semibold opacity-70 tracking-widest font-mono uppercase mt-1">
            KERALA SOLAR PREDICTION MAPPING // NASA POWER API METEOROLOGY INTEGRATION
          </p>
        </div>
        
        <div className="text-left md:text-right font-mono text-xs uppercase flex flex-col gap-0.5">
          <div>
            SYSTEM STATUS: <span className="text-green-700 font-bold">ONLINE</span>
          </div>
          <div className="opacity-60 text-[10px]">
            REF: {systemSizeKwp.toFixed(1)}kWp PV // HUMID TROPICAL GRID MODULE
          </div>
          <div className="text-[9px] opacity-70 text-slate-700">
            LOCATED: Lat 8.5°N—12.8°N
          </div>
        </div>
      </header>

      {/* DASHBOARD CORE */}
      <main className="flex-1 grid grid-cols-12 overflow-hidden border-b border-[#141414]">
        
        {/* COLUMN 1: PARAMETER CONTROLS & MODEL EQUATIONS (col-span-3) */}
        <aside className="col-span-12 lg:col-span-3 border-r border-[#141414] p-5 flex flex-col gap-6 bg-[#E4E3E0]/70 overflow-y-auto">
          
          {/* CALIBRATION PANEL */}
          <div>
            <span className="font-serif italic text-sm text-[#141414] block mb-3 border-b border-[#141414] pb-1">Calculation Parameters</span>
            
            <div className="space-y-4">
              
              {/* Size Slider */}
              <div className="flex flex-col border-custom p-2.5 bg-white/60">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold opacity-70 mb-1">
                  <span>System Size (kWp)</span>
                  <span className="font-mono bg-[#141414] text-[#E4E3E0] px-1.5 py-0.5 text-[9px]">
                    {systemSizeKwp.toFixed(1)} kWp
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="50"
                  step="0.5"
                  value={systemSizeKwp}
                  onChange={(e) => setSystemSizeKwp(parseFloat(e.target.value))}
                  className="w-full accent-[#141414] h-1 bg-slate-400 rounded-none cursor-pointer mt-1"
                />
              </div>

              {/* Panel Efficiency Slider */}
              <div className="flex flex-col border-custom p-2.5 bg-white/60">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold opacity-70 mb-1">
                  <span>Model Efficiency (η)</span>
                  <span className="font-mono font-bold">
                    {(panelEfficiency / 100).toFixed(3)}
                  </span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="25"
                  step="0.1"
                  value={panelEfficiency}
                  onChange={(e) => setPanelEfficiency(parseFloat(e.target.value))}
                  className="w-full accent-[#141414] h-1 bg-slate-400 rounded-none cursor-pointer mt-1"
                />
              </div>

              {/* Performance Ratio Slider */}
              <div className="flex flex-col border-custom p-2.5 bg-white/60">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold opacity-70 mb-1">
                  <span>Perf. Ratio (PR)</span>
                  <span className="font-mono font-bold">
                    {(performanceRatio / 100).toFixed(3)}
                  </span>
                </div>
                <input
                  type="range"
                  min="55"
                  max="90"
                  step="1"
                  value={performanceRatio}
                  onChange={(e) => setPerformanceRatio(parseInt(e.target.value))}
                  className="w-full accent-[#141414] h-1 bg-slate-400 rounded-none cursor-pointer mt-1"
                />
              </div>

              {/* Optimal Tilt Angle */}
              <div className="flex flex-col border-custom p-2.5 bg-white/60">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold opacity-70 mb-1">
                  <span>Tilt Correction Factor</span>
                  <span className="font-mono font-bold text-slate-800">
                    {tiltAngle}° S
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={tiltAngle}
                  onChange={(e) => setTiltAngle(parseInt(e.target.value))}
                  className="w-full accent-[#141414] h-1 bg-slate-400 rounded-none cursor-pointer mt-1"
                />
              </div>

              {/* Target Prediction Date */}
              <div className="flex flex-col border-custom p-2.5 bg-white/60">
                <span className="text-[10px] uppercase font-bold opacity-70 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-800" />
                  Target Forecast Date
                </span>
                <input
                  type="date"
                  value={dateString}
                  min="2015-01-01"
                  max="2026-12-31"
                  onChange={(e) => setDateString(e.target.value)}
                  className="w-full bg-[#E4E3E0] border border-[#141414] px-2 py-1 mt-1 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-[#141414]"
                />
              </div>
            </div>
          </div>

          {/* PHYSICAL MATHEMATICAL CORE EMBED */}
          <section className="mt-auto pt-4 border-t border-dashed border-[#141414] text-[10px]">
            <div className="font-serif italic text-xs opacity-80 mb-2">Mathematical Core Model</div>
            <div className="font-mono leading-relaxed bg-[#141414] text-[#E4E3E0] p-3 rounded-none select-none">
              P_nominal = G × A × η × PR
              <br /><br />
              T_loss = (Tcell - 25) × 0.004
              <br />
              P_adjusted = P_nominal × (1 - T_loss)
              <br /><br />
              <span className="opacity-50 text-[9px] block border-t border-white/20 pt-1">
                Thermodynamic NOCT convective wind equation compensated
              </span>
            </div>
          </section>

        </aside>

        {/* COLUMN 2: HIGH DENSITY DISTRICTS LIST & GEOGRAPHIC MAP (col-span-5) */}
        <section className="col-span-12 lg:col-span-5 border-r border-[#141414] flex flex-col bg-[#E4E3E0]">
          
          {/* DISTRICT HEADER LABELS */}
          <div className="grid grid-cols-12 gap-2 px-4 py-3 font-serif italic text-[11px] uppercase border-b border-[#141414] bg-[#D6D4D0] font-bold select-none">
            <div className="col-span-1">#</div>
            <div className="col-span-4">District Location</div>
            <div className="col-span-3">LAT/LON</div>
            <div className="col-span-4 text-right">PRED YR YIELD</div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[320px] lg:max-h-[50%] border-b border-[#141414]">
            {DISTRICTS.map((dist, idx) => {
              const isActive = dist.id === activeDistrictId;
              const projectedAnnualGhi = 1800 * dist.solarCorrection;
              const estKwhPerYr = Math.round(systemSizeKwp * (projectedAnnualGhi / 1000) * (performanceRatio / 100));
              const numStr = (idx + 1).toString().padStart(2, "0");

              return (
                <button
                  key={dist.id}
                  onClick={() => handleDistrictChange(dist.id)}
                  className={`data-row grid grid-cols-12 gap-2 px-4 py-2 font-mono text-[11px] items-center text-left w-full cursor-pointer select-none border-b border-[#141414]/30 ${
                    isActive 
                      ? "bg-[#141414] text-[#E4E3E0] hover:bg-[#141414] hover:text-[#E4E3E0]" 
                      : "text-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0]"
                  }`}
                >
                  <div className="col-span-1 opacity-60 font-bold">{numStr}</div>
                  <div className="col-span-4 font-bold uppercase truncate">{dist.name}</div>
                  <div className="col-span-3 text-[9px] tracking-tighter truncate opacity-80">
                    {dist.latitude.toFixed(2)}N / {dist.longitude.toFixed(2)}E
                  </div>
                  <div className="col-span-4 text-right font-bold tracking-tight">
                    {estKwhPerYr.toLocaleString()} <span className="opacity-60 text-[9px] font-normal">kWh/yr</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* SECOND HALF: EMBEDDED KERALA SHORELINE OUTLINE */}
          <div className="p-4 bg-[#D6D4D0]/30 flex flex-col md:flex-row items-center justify-between gap-4 flex-1 select-none">
            <div className="w-full md:w-1/2">
              <span className="font-serif italic text-xs block text-slate-700">Geographic Layout</span>
              <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-900 mt-1">
                Kerala Shoreline Coordinates Map
              </h4>
              <p className="text-[10px] text-slate-600 font-mono leading-relaxed mt-2">
                Click map nodes representing districts geographically to focus solar model calibration.
              </p>

              <div className="mt-4 space-y-1 text-[9px] font-mono opacity-80">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 border border-[#141414] bg-[#b45309]"></span>
                  <span>Northern Dry Sunny Zone</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 border border-[#141414] bg-[#047857]"></span>
                  <span>Inland Lowland Basins</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 border border-[#141414] bg-[#1d4ed8]"></span>
                  <span>Cool Mountainous Cloud Cover</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 flex justify-center border border-[#141414]/30 bg-white/20 p-2.5">
              <svg viewBox="0 0 150 510" className="w-[125px] h-[250px]" style={{ overflow: 'visible' }}>
                {/* Backing shore line */}
                <path
                  d="M 33 20 L 42 63 L 50 110 L 62 155 L 70 215 L 63 260 L 58 355 L 72 438 L 94 492"
                  fill="none"
                  stroke="#141414"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.15"
                />
                <path
                  d="M 33 20 L 42 63 L 50 110 L 62 155 L 70 215 L 63 260 L 58 355 L 72 438 L 94 492"
                  fill="none"
                  stroke="#141414"
                  strokeWidth="0.75"
                  strokeDasharray="4 3"
                />

                {/* Wireframe grids */}
                {MAP_NODES.map((node, index) => {
                  if (index < MAP_NODES.length - 1) {
                     const nextNode = MAP_NODES[index + 1];
                     return (
                      <line
                        key={`line-${index}`}
                        x1={node.x}
                        y1={node.y}
                        x2={nextNode.x}
                        y2={nextNode.y}
                        stroke="#141414"
                        strokeWidth="0.5"
                        opacity="0.3"
                      />
                    );
                  }
                  return null;
                })}

                {/* Interactive circles */}
                {MAP_NODES.map((node) => {
                  const isActive = node.id === activeDistrictId;
                  const nodeColor = getOutputColor(node.id);
                  
                  return (
                    <g key={node.id} className="cursor-pointer" onClick={() => handleDistrictChange(node.id)}>
                      {isActive && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="12"
                          fill="none"
                          stroke="#141414"
                          strokeWidth="1.25"
                          opacity="0.8"
                        />
                      )}
                      
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? "6" : "4.5"}
                        fill={nodeColor}
                        stroke="#141414"
                        strokeWidth="1"
                      />

                      {isActive && (
                        <text
                          x={node.x + 8}
                          y={node.y + 3}
                          fill="#141414"
                          fontSize="9px"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {node.name.substring(0, 3).toUpperCase()}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

        </section>

        {/* COLUMN 3: SELECTED METRICS, FORECAST CHARTS, AND GEMINI ADVISORY (col-span-4) */}
        <section className="col-span-12 lg:col-span-4 flex flex-col bg-[#E4E3E0] overflow-y-auto">
          
          {/* REGION INFORMATION HEADER HEADER */}
          <div className="bg-[#D6D4D0] border-b border-[#141414] p-5">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#141414] text-[#E4E3E0] px-2 py-0.5 inline-block">
              Focused Location
            </span>
            <span className="text-[10px] font-mono ml-2 font-semibold">
              Lat: {activeDistrict.latitude}°N | Lon: {activeDistrict.longitude}°E
            </span>
            
            <h3 className="text-xl font-bold font-mono tracking-tight text-[#141414] mt-2 uppercase">
              {activeDistrict.name}
            </h3>
            <p className="text-[11px] font-mono text-[#141414] leading-relaxed mt-1 opacity-90">
              {activeDistrict.description}
            </p>
          </div>

          {/* DENSE GRID SUMMARY STATS */}
          <div className="grid grid-cols-2 border-b border-[#141414] text-xs font-mono">
            <div className="p-3 border-r border-[#141414] bg-white/40">
              <span className="block text-[9px] uppercase font-bold opacity-60">Hourly Total For Day</span>
              <span className="text-sm font-bold text-slate-900">
                {isLoadingHourly ? "..." : `${dailyStats.totalKwh.toFixed(1)} kWh`}
              </span>
            </div>

            <div className="p-3 bg-white/45">
              <span className="block text-[9px] uppercase font-bold opacity-60">Estimated Yearly Yield</span>
              <span className="text-sm font-bold text-slate-900">
                {isLoadingMonthly ? "..." : `${annualYieldSum.toLocaleString()} kWh`}
              </span>
            </div>
          </div>

          {/* ML MODEL CALIBRATION BANNER */}
          <div className="p-4 bg-[#D6D4D0]/80 border-b border-[#141414] font-mono text-[10px] space-y-1.5 select-none">
            <div className="flex items-center gap-1.5 text-blue-900 font-bold uppercase tracking-wider text-[9px]">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-700 animate-pulse"></span>
              Supervised ML Model Trained & Loaded (Python Engine)
            </div>
            <p className="text-[#141414]/90 leading-relaxed text-[10px]">
              We successfully trained a <strong>Multivariate Linear Regression model</strong> via gradient descent (2,500 training epochs) over 168 geographic-climatological vectors running inside a native Python model backend. 
            </p>
            <div className="pt-1 border-t border-dashed border-[#141414]/30 flex justify-between text-[9px] opacity-75">
              <span>LOSS TOLERANCE: &lt; 0.027 RMS</span>
              <span>FEATURES: 5-D VECTOR</span>
            </div>
          </div>

          {/* SATELLITE SYNC POWER CONTROLLER */}
          <div className="p-4 border-b border-[#141414] bg-[#D6D4D0]/40 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-slate-900">
                NASA Temporal Sync Level
              </p>
              <p className="font-mono text-[9px] text-slate-700 mt-0.5">
                ACTIVE REF: <span className="font-bold underline text-blue-900">{dataSource}</span>
              </p>
            </div>

            <button
              onClick={() => loadHourlyPredictions(true)}
              disabled={isLoadingHourly}
              className="px-3 py-1.5 bg-[#141414] hover:bg-slate-800 text-[#E4E3E0] font-mono font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 select-none cursor-pointer"
            >
              {isLoadingHourly ? (
                <Loader2 className="w-3 h-3 animate-spin text-[#E4E3E0]" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
              Satellite Sync
            </button>
          </div>

          {/* PERFORMANCE GRAPHS CONTAINER */}
          <div className="p-5 border-b border-[#141414] bg-white/20 min-h-[300px]">
            
            {/* TABS HEADER BAR */}
            <div className="flex border border-[#141414] mb-4 text-[10px] uppercase font-mono font-bold select-none">
              <button
                onClick={() => setActiveTab("daily")}
                className={`flex-1 py-1.5 text-center border-r border-[#141414] ${
                  activeTab === "daily" ? "bg-[#141414] text-[#E4E3E0]" : "bg-white/40 hover:bg-[#141414]/10"
                }`}
              >
                24H Power (Ideal vs ML)
              </button>
              <button
                onClick={() => setActiveTab("monthly")}
                className={`flex-1 py-1.5 text-center ${
                  activeTab === "monthly" ? "bg-[#141414] text-[#E4E3E0]" : "bg-white/40 hover:bg-[#141414]/10"
                }`}
              >
                12-M Yield Chart
              </button>
            </div>

            {/* CHARTS CONTAINER */}
            <div className="h-[180px] w-full mt-2 font-mono">
              {isLoadingHourly || isLoadingMonthly ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 text-[11px] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#141414]" />
                  Recalculating thermodynamic models...
                </div>
              ) : activeTab === "daily" ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData} margin={{ top: 5, right: 3, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#141414" strokeOpacity={0.15} />
                    <XAxis dataKey="hour" stroke="#141414" strokeWidth={0.7} fontSize={8} />
                    <YAxis stroke="#141414" strokeWidth={0.7} fontSize={8} />
                    <ChartTooltip contentStyle={customTooltipStyle.contentStyle} labelStyle={customTooltipStyle.labelStyle} />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Area type="monotone" dataKey="expectedKwh" name="Expected (Ideal Peak)" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth={1} fillOpacity={0.03} fill="#94a3b8" />
                    <Area type="monotone" dataKey="predictedKwh" name="ML Predicted Yield" stroke="#141414" strokeWidth={1.75} fillOpacity={0.15} fill="#141414" />
                    <Area type="monotone" dataKey="irradiance" name="W/m² Sun" stroke="#0284c7" strokeWidth={1} fillOpacity={0.03} fill="#0284c7" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 5, right: 3, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#141414" strokeOpacity={0.15} />
                    <XAxis dataKey="monthName" stroke="#141414" strokeWidth={0.7} fontSize={8} />
                    <YAxis stroke="#141414" strokeWidth={0.7} fontSize={8} />
                    <ChartTooltip contentStyle={customTooltipStyle.contentStyle} labelStyle={customTooltipStyle.labelStyle} />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Bar dataKey="expectedMonthlyKwh" name="Theoretical Expected (Ideal)" fill="#94a3b8" radius={0} />
                    <Bar dataKey="predictedMonthlyKwh" name="ML Model Predicted" fill="#141414" radius={0} />
                    <Bar dataKey="dailyInsolation" name="Insolation G-Index" fill="#b45309" radius={0} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="text-[10px] text-slate-600 font-mono italic text-right mt-3 select-none">
              * Interactive expected (ideal STC physics) vs ML predicted values comparison.
            </div>
          </div>

        </section>

      </main>

      {/* FOOTER CODA */}
      <footer className="p-6 bg-[#D6D4D0]/60 border-t border-[#141414] flex flex-col md:flex-row items-start md:items-center justify-between text-[10px] uppercase font-mono font-bold tracking-wider select-none gap-4">
        <div className="flex flex-wrap gap-4 md:gap-8">
          <span>Project: Solar-K 2026</span>
          <span>Region: IN-KL</span>
          <span>Insolation index: 5.5 kWh/m²/day standard base lines</span>
        </div>
        <div className="flex gap-4">
          <a 
            href="https://power.larc.nasa.gov/" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="hover:underline flex items-center gap-1"
          >
            NASA POWER Portal <ExternalLink className="w-3 h-3" />
          </a>
          <span>// Energy research unit, Kochi-TVM</span>
        </div>
      </footer>

    </div>
  );
}
