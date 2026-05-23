/** AI-style analytics helpers (rule-based predictions for production baseline) */

export const predictDeliveryDelay = (shipment, historicalData = {}) => {
  let probability = 0;
  const reasons = [];

  const now = new Date();
  const deliveryDate = new Date(shipment.deliveryDate);
  const hoursUntilDelivery = (deliveryDate - now) / (1000 * 60 * 60);

  if (shipment.status === 'in_transit' && hoursUntilDelivery < 4) {
    probability += 0.3;
    reasons.push('Tight delivery window');
  }

  if (shipment.priority === 'urgent' || shipment.priority === 'high') {
    probability += 0.1;
  }

  const delayedRate = historicalData.delayedRate || 0.15;
  probability += delayedRate * 0.5;

  if (!shipment.assignedDriver || !shipment.assignedVehicle) {
    probability += 0.25;
    reasons.push('Resources not fully assigned');
  }

  probability = Math.min(Math.round(probability * 100) / 100, 0.95);

  return {
    probability,
    reason: reasons.length ? reasons.join('; ') : 'Low risk based on current factors',
    recommendation: probability > 0.5
      ? 'Consider alternate route or backup driver'
      : 'Proceed as scheduled',
  };
};

export const suggestFuelOptimization = (fuelLogs) => {
  if (!fuelLogs?.length) return { suggestions: ['Insufficient data for analysis'] };

  const byVehicle = {};
  fuelLogs.forEach((log) => {
    const vid = log.vehicle?._id?.toString() || log.vehicle?.toString();
    if (!byVehicle[vid]) byVehicle[vid] = [];
    byVehicle[vid].push(log.mileage || 0);
  });

  const suggestions = [];
  Object.entries(byVehicle).forEach(([vid, mileages]) => {
    const avg = mileages.reduce((a, b) => a + b, 0) / mileages.length;
    if (avg < 8) {
      suggestions.push(`Vehicle ${vid}: Low efficiency (${avg.toFixed(1)} km/L). Schedule maintenance check.`);
    }
  });

  if (!suggestions.length) {
    suggestions.push('Fleet fuel efficiency within acceptable range');
  }

  return { suggestions };
};

export const analyzeDriverBehavior = (driver, trips = []) => {
  const violations = driver.violations?.length || 0;
  const rating = driver.rating || 5;
  const onTimeRate = trips.length
    ? trips.filter((t) => t.status === 'delivered' && !t.delayReason).length / trips.length
    : 1;

  let score = rating * 20 + onTimeRate * 50 - violations * 10;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    behaviorScore: score,
    rating,
    violations,
    onTimeRate: Math.round(onTimeRate * 100),
    insights:
      score >= 80
        ? 'Excellent performance'
        : score >= 60
          ? 'Room for improvement in punctuality'
          : 'Requires coaching and monitoring',
  };
};

export const optimizeRoute = (origin, destination, stops = []) => {
  const allPoints = [origin, ...stops, destination].filter(Boolean);
  const totalDistance = allPoints.length * 45;
  const fuelEstimate = totalDistance * 0.12;
  const tollEstimate = Math.max(0, (allPoints.length - 2) * 150);

  return {
    optimizedOrder: stops.map((s, i) => ({ ...s, sequence: i + 1 })),
    distance: { value: totalDistance, unit: 'km' },
    estimatedDuration: Math.round(totalDistance / 50 * 60),
    fuelEstimate,
    tollEstimate,
    suggestions: [
      'Avoid peak hours (8-10 AM, 5-7 PM)',
      'Use highway NH-48 for long haul segments',
      'Schedule fuel stop at midpoint',
    ],
  };
};
