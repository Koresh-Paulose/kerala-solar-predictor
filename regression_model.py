import sys
import json
import random
import math

# DISTRICTS data identical to the TS structure
DISTRICTS = [
  { "id": "tvm", "name": "Thiruvananthapuram", "latitude": 8.5241, "longitude": 76.9366, "type": "coastal", "windProfile": 1.2, "solarCorrection": 1.02, "description": "Capital city on the southern shore of Kerala. Highly suitable for coastal/rooftop solar." },
  { "id": "klm", "name": "Kollam", "latitude": 8.8932, "longitude": 76.6141, "type": "coastal", "windProfile": 1.1, "solarCorrection": 1.0, "description": "Famous coastal backwater hub. Highly potential for floating solar installations." },
  { "id": "pta", "name": "Pathanamthitta", "latitude": 9.2648, "longitude": 76.7870, "type": "inland", "windProfile": 0.8, "solarCorrection": 0.98, "description": "Hilly inland region with forest cover. Excellent solar potential in open valley clearances." },
  { "id": "alp", "name": "Alappuzha", "latitude": 9.4981, "longitude": 76.3388, "type": "coastal", "windProfile": 1.3, "solarCorrection": 1.01, "description": "Low-lying backwater district. Ideal cooling effects from surrounding water basins boost floating solar efficiency." },
  { "id": "ktm", "name": "Kottayam", "latitude": 9.5916, "longitude": 76.5222, "type": "inland", "windProfile": 0.9, "solarCorrection": 0.99, "description": "Inland agricultural belt. Consistent solar profiles with manageable cloud interference." },
  { "id": "idk", "name": "Idukki", "latitude": 9.9189, "longitude": 77.1025, "type": "mountainous", "windProfile": 1.4, "solarCorrection": 0.92, "description": "High-altitude mountain terrain. Lower temperature boosts panel efficiency, despite seasonal cloud cover." },
  { "id": "ekm", "name": "Ernakulam", "latitude": 9.9816, "longitude": 76.2999, "type": "coastal", "windProfile": 1.1, "solarCorrection": 1.01, "description": "Commercial and urban heart of Kerala. High potential for commercial industrial rooftop PV." },
  { "id": "tsr", "name": "Thrissur", "latitude": 10.5276, "longitude": 76.2144, "type": "inland", "windProfile": 1.0, "solarCorrection": 1.0, "description": "Cultural heart of Kerala. Balanced topography with solid annual solar insolation profiles." },
  { "id": "pkd", "name": "Palakkad", "latitude": 10.7867, "longitude": 76.6547, "type": "inland", "windProfile": 2.1, "solarCorrection": 1.05, "description": "Palakkad Gap causes powerful wind currents. Highest wind speed cooling multiplier and sunny flat areas." },
  { "id": "mpm", "name": "Malappuram", "latitude": 11.0735, "longitude": 76.0740, "type": "inland", "windProfile": 0.9, "solarCorrection": 1.0, "description": "Vast inland-to-mountain terrain. High average sunny hours during peak dry months." },
  { "id": "kkd", "name": "Kozhikode", "latitude": 11.2588, "longitude": 75.7804, "type": "coastal", "windProfile": 1.1, "solarCorrection": 1.01, "description": "Northern coastal district. Solid year-round horizontal irradiance with coastal wind breezes." },
  { "id": "wyd", "name": "Wayanad", "latitude": 11.6854, "longitude": 76.1320, "type": "mountainous", "windProfile": 1.2, "solarCorrection": 0.94, "description": "Highland mist-covered plateaus. Floating solar setups on reservoirs like Banasura offer unique yields." },
  { "id": "knr", "name": "Kannur", "latitude": 11.8745, "longitude": 75.3704, "type": "coastal", "windProfile": 1.2, "solarCorrection": 1.02, "description": "Rapidly expanding smart coastal city. Strong annual GHI values make small rooftops highly viable." },
  { "id": "ksd", "name": "Kasaragod", "latitude": 12.5101, "longitude": 75.0049, "type": "coastal", "windProfile": 1.3, "solarCorrection": 1.04, "description": "Northernmost district, dry and hot. Highest direct solar irradiation indices during peak seasons." }
]

MONTHLY_BASE_GHI = [5.7, 6.3, 6.5, 6.1, 5.3, 3.6, 3.3, 3.7, 4.5, 4.3, 4.5, 5.2]
MONTHLY_BASE_TEMP = [27.5, 28.5, 29.5, 30.0, 29.5, 26.5, 25.8, 26.0, 26.8, 27.0, 27.2, 27.0]
MONTHLY_BASE_WIND = [2.2, 2.4, 2.3, 2.1, 2.0, 2.8, 2.9, 2.7, 2.2, 1.8, 1.9, 2.1]

class MultivariateRegression:
    def __init__(self):
        self.weights = []
        self.bias = 0.0
        self.mins = []
        self.maxs = []
        self.is_trained = False

    def train(self, X, y, epochs=2500, lr=0.05):
        num_features = len(X[0])
        random.seed(42)
        self.weights = [random.random() * 0.1 for _ in range(num_features)]
        self.bias = random.random() * 0.1

        # Min-Max Normalization
        self.mins = [min(X[i][j] for i in range(len(X))) for j in range(num_features)]
        self.maxs = [max(X[i][j] for i in range(len(X))) for j in range(num_features)]

        scaled_X = []
        for row in X:
            scaled_row = []
            for j in range(num_features):
                range_val = self.maxs[j] - self.mins[j]
                scaled_val = 0.0 if range_val == 0.0 else (row[j] - self.mins[j]) / range_val
                scaled_row.append(scaled_val)
            scaled_X.append(scaled_row)

        m = len(y)
        for epoch in range(epochs):
            d_weights = [0.0] * num_features
            d_bias = 0.0

            for i in range(m):
                row = scaled_X[i]
                pred = self.bias
                for j in range(num_features):
                    pred += row[j] * self.weights[j]

                error = pred - y[i]
                for j in range(num_features):
                    d_weights[j] += (error * row[j]) / m
                d_bias += error / m

            for j in range(num_features):
                self.weights[j] -= lr * d_weights[j]
            self.bias -= lr * d_bias

        self.is_trained = True

    def predict(self, x):
        if not self.is_trained:
            return 0.0
        
        scaled_x = []
        for idx, val in enumerate(x):
            range_val = self.maxs[idx] - self.mins[idx]
            scaled_val = 0.0 if range_val == 0.0 else (val - self.mins[idx]) / range_val
            scaled_x.append(scaled_val)

        pred = self.bias
        for j in range(len(self.weights)):
            pred += scaled_x[j] * self.weights[j]
        return max(0.0, pred)

def main():
    X = []
    y = []

    for dist in DISTRICTS:
        for m in range(12):
            baseGHI = MONTHLY_BASE_GHI[m]
            baseTemp = MONTHLY_BASE_TEMP[m]
            baseWind = MONTHLY_BASE_WIND[m]
            
            districtGHI = baseGHI * dist["solarCorrection"]
            realWind = baseWind * dist["windProfile"]
            avgSunIrr = (districtGHI * 1000 * (math.pi / 24.0)) * 0.7
            cellTemp = baseTemp + (avgSunIrr * 0.03 * max(0.1, 1.0 - 0.05 * realWind))
            efficiencyLossFactor = max(0.6, 1.0 - 0.004 * (cellTemp - 25.0))
            
            expectedKwhDailyLabel = districtGHI * efficiencyLossFactor * 0.75

            X.append([
                dist["latitude"],
                dist["solarCorrection"],
                baseGHI,
                baseTemp,
                realWind
            ])
            y.append(expectedKwhDailyLabel)

    model = MultivariateRegression()
    model.train(X, y)

    try:
        # Read request JSON from standard input
        input_str = sys.stdin.read().strip()
        if input_str:
            input_data = json.loads(input_str)
        else:
            input_data = {}
    except Exception as e:
        input_data = {}

    if "predict_all" in input_data:
        predictions = []
        for item in input_data["predict_all"]:
            features = item["features"]
            predictions.append(model.predict(features))
        print(json.dumps({"predictions": predictions}))
    else:
        # Standalone diagnostics / CLI output
        print(json.dumps({
            "status": "trained",
            "weights": model.weights,
            "bias": model.bias,
            "mins": model.mins,
            "maxs": model.maxs
        }))

if __name__ == "__main__":
    main()
