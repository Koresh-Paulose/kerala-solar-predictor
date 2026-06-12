export const DISTRICTS = [
  { id: "tvm", name: "Thiruvananthapuram", latitude: 8.5241, longitude: 76.9366, type: "coastal", windProfile: 1.2, solarCorrection: 1.02, description: "Capital city on the southern shore of Kerala. Highly suitable for coastal/rooftop solar." },
  { id: "klm", name: "Kollam", latitude: 8.8932, longitude: 76.6141, type: "coastal", windProfile: 1.1, solarCorrection: 1.0, description: "Famous coastal backwater hub. Highly potential for floating solar installations." },
  { id: "pta", name: "Pathanamthitta", latitude: 9.2648, longitude: 76.7870, type: "inland", windProfile: 0.8, solarCorrection: 0.98, description: "Hilly inland region with forest cover. Excellent solar potential in open valley clearances." },
  { id: "alp", name: "Alappuzha", latitude: 9.4981, longitude: 76.3388, type: "coastal", windProfile: 1.3, solarCorrection: 1.01, description: "Low-lying backwater district. Ideal cooling effects from surrounding water basins boost floating solar efficiency." },
  { id: "ktm", name: "Kottayam", latitude: 9.5916, longitude: 76.5222, type: "inland", windProfile: 0.9, solarCorrection: 0.99, description: "Inland agricultural belt. Consistent solar profiles with manageable cloud interference." },
  { id: "idk", name: "Idukki", latitude: 9.9189, longitude: 77.1025, type: "mountainous", windProfile: 1.4, solarCorrection: 0.92, description: "High-altitude mountain terrain. Lower temperature boosts panel efficiency, despite seasonal cloud cover." },
  { id: "ekm", name: "Ernakulam", latitude: 9.9816, longitude: 76.2999, type: "coastal", windProfile: 1.1, solarCorrection: 1.01, description: "Commercial and urban heart of Kerala. High potential for commercial industrial rooftop PV." },
  { id: "tsr", name: "Thrissur", latitude: 10.5276, longitude: 76.2144, type: "inland", windProfile: 1.0, solarCorrection: 1.0, description: "Cultural heart of Kerala. Balanced topography with solid annual solar insolation profiles." },
  { id: "pkd", name: "Palakkad", latitude: 10.7867, longitude: 76.6547, type: "inland", windProfile: 2.1, solarCorrection: 1.05, description: "Palakkad Gap causes powerful wind currents. Highest wind speed cooling multiplier and sunny flat areas." },
  { id: "mpm", name: "Malappuram", latitude: 11.0735, longitude: 76.0740, type: "inland", windProfile: 0.9, solarCorrection: 1.0, description: "Vast inland-to-mountain terrain. High average sunny hours during peak dry months." },
  { id: "kkd", name: "Kozhikode", latitude: 11.2588, longitude: 75.7804, type: "coastal", windProfile: 1.1, solarCorrection: 1.01, description: "Northern coastal district. Solid year-round horizontal irradiance with coastal wind breezes." },
  { id: "wyd", name: "Wayanad", latitude: 11.6854, longitude: 76.1320, type: "mountainous", windProfile: 1.2, solarCorrection: 0.94, description: "Highland mist-covered plateaus. Floating solar setups on reservoirs like Banasura offer unique yields." },
  { id: "knr", name: "Kannur", latitude: 11.8745, longitude: 75.3704, type: "coastal", windProfile: 1.2, solarCorrection: 1.02, description: "Rapidly expanding smart coastal city. Strong annual GHI values make small rooftops highly viable." },
  { id: "ksd", name: "Kasaragod", latitude: 12.5101, longitude: 75.0049, type: "coastal", windProfile: 1.3, solarCorrection: 1.04, description: "Northernmost district, dry and hot. Highest direct solar irradiation indices during peak seasons." }
];

// District mapping from North to South geographically
export const MAP_NODES = [
  { id: "ksd", name: "Kasaragod", x: 45, y: 35, type: "coastal" },
  { id: "knr", name: "Kannur", x: 50, y: 70, type: "coastal" },
  { id: "wyd", name: "Wayanad", x: 80, y: 92, type: "mountainous" },
  { id: "kkd", name: "Kozhikode", x: 55, y: 115, type: "coastal" },
  { id: "mpm", name: "Malappuram", x: 67, y: 148, type: "inland" },
  { id: "pkd", name: "Palakkad", x: 100, y: 178, type: "inland" },
  { id: "tsr", name: "Thrissur", x: 74, y: 215, type: "inland" },
  { id: "ekm", name: "Ernakulam", x: 67, y: 255, type: "coastal" },
  { id: "idk", name: "Idukki", x: 112, y: 280, type: "mountainous" },
  { id: "ktm", name: "Kottayam", x: 78, y: 320, type: "inland" },
  { id: "alp", name: "Alappuzha", x: 60, y: 360, type: "coastal" },
  { id: "pta", name: "Pathanamthitta", x: 92, y: 395, type: "inland" },
  { id: "klm", name: "Kollam", x: 76, y: 440, type: "coastal" },
  { id: "tvm", name: "Thiruvananthapuram", x: 95, y: 490, type: "coastal" }
];
