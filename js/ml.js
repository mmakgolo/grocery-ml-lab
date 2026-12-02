(function () {
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function mean(values) {
    return values.reduce((total, value) => total + value, 0) / values.length;
  }

  function fitLinearRegression(points) {
    const count = points.length;
    const xMean = mean(points.map((point) => point.x));
    const yMean = mean(points.map((point) => point.y));

    let numerator = 0;
    let denominator = 0;
    let totalVariation = 0;
    let residualVariation = 0;

    points.forEach((point) => {
      numerator += (point.x - xMean) * (point.y - yMean);
      denominator += (point.x - xMean) ** 2;
    });

    const slope = denominator === 0 ? 0 : numerator / denominator;
    const intercept = yMean - slope * xMean;

    points.forEach((point) => {
      const prediction = slope * point.x + intercept;
      totalVariation += (point.y - yMean) ** 2;
      residualVariation += (point.y - prediction) ** 2;
    });

    const rSquared = totalVariation === 0 ? 1 : 1 - residualVariation / totalVariation;

    return {
      slope,
      intercept,
      rSquared: clamp(rSquared, 0, 1),
      count
    };
  }

  function calculateBasketFeatures(items) {
    const totals = {
      quantity: 0,
      spend: 0,
      produceSpend: 0,
      proteinSpend: 0,
      snackSpend: 0,
      lowFreshCount: 0,
      pendingCount: 0,
      freshnessSum: 0
    };

    items.forEach((item) => {
      const lineTotal = item.quantity * item.unitPrice;
      totals.quantity += item.quantity;
      totals.spend += lineTotal;
      totals.pendingCount += item.bought ? 0 : 1;
      totals.freshnessSum += item.freshness;

      if (item.category === "produce") {
        totals.produceSpend += lineTotal;
      }

      if (item.category === "protein" || item.category === "dairy") {
        totals.proteinSpend += lineTotal;
      }

      if (item.category === "snacks" || item.category === "frozen") {
        totals.snackSpend += lineTotal;
      }

      if (item.freshness <= 4) {
        totals.lowFreshCount += 1;
      }
    });

    const lineCount = items.length || 1;
    const spend = totals.spend || 1;
    const produceRatio = totals.produceSpend / spend;
    const proteinRatio = totals.proteinSpend / spend;
    const snackRatio = totals.snackSpend / spend;
    const lowFreshRatio = totals.lowFreshCount / lineCount;
    const pendingRatio = totals.pendingCount / lineCount;
    const pantryChaos = clamp(snackRatio * 0.45 + lowFreshRatio * 0.35 + pendingRatio * 0.2, 0, 1);
    const averageFreshness = totals.freshnessSum / lineCount;

    return {
      lineCount,
      itemCount: totals.quantity,
      produceRatio,
      proteinRatio,
      snackRatio,
      pantryChaos,
      averageFreshness,
      subtotal: totals.spend
    };
  }

  function trainGradientModel(samples, options = {}) {
    const epochs = options.epochs || 1400;
    const learningRate = options.learningRate || 0.045;
    const featureCount = samples[0].features.length;
    const featureMeans = [];
    const featureStdDevs = [];

    for (let featureIndex = 0; featureIndex < featureCount; featureIndex += 1) {
      const column = samples.map((sample) => sample.features[featureIndex]);
      const columnMean = mean(column);
      const variance = mean(column.map((value) => (value - columnMean) ** 2));
      featureMeans.push(columnMean);
      featureStdDevs.push(Math.sqrt(variance) || 1);
    }

    const normalizedSamples = samples.map((sample) => {
      return {
        features: sample.features.map((value, index) => {
          return (value - featureMeans[index]) / featureStdDevs[index];
        }),
        label: sample.label
      };
    });

    const weights = new Array(featureCount + 1).fill(0);
    let mse = 0;

    for (let epoch = 0; epoch < epochs; epoch += 1) {
      const gradients = new Array(featureCount + 1).fill(0);
      let squaredErrorTotal = 0;

      normalizedSamples.forEach((sample) => {
        const prediction = weights[0] + sample.features.reduce((sum, value, index) => {
          return sum + value * weights[index + 1];
        }, 0);

        const error = prediction - sample.label;
        squaredErrorTotal += error ** 2;
        gradients[0] += error;

        sample.features.forEach((value, index) => {
          gradients[index + 1] += error * value;
        });
      });

      mse = squaredErrorTotal / normalizedSamples.length;

      gradients.forEach((gradient, index) => {
        weights[index] -= (learningRate * 2 * gradient) / normalizedSamples.length;
      });
    }

    function predict(features) {
      const normalized = features.map((value, index) => {
        return (value - featureMeans[index]) / featureStdDevs[index];
      });

      return weights[0] + normalized.reduce((sum, value, index) => {
        return sum + value * weights[index + 1];
      }, 0);
    }

    return {
      weights,
      featureMeans,
      featureStdDevs,
      mse,
      epochs,
      predict
    };
  }

  function calculateWasteRisk(items) {
    if (!items.length) {
      return {
        label: "Low",
        score: 0.14,
        detail: "Your pantry is eerily calm right now."
      };
    }

    const lowFreshQuantity = items
      .filter((item) => item.freshness <= 4)
      .reduce((sum, item) => sum + item.quantity, 0);

    const quantityTotal = items.reduce((sum, item) => sum + item.quantity, 0) || 1;
    const produceShare = items
      .filter((item) => item.category === "produce")
      .reduce((sum, item) => sum + item.quantity, 0) / quantityTotal;

    const riskScore = clamp(lowFreshQuantity / quantityTotal * 0.65 + produceShare * 0.35, 0, 1);

    if (riskScore > 0.67) {
      return {
        label: "High",
        score: riskScore,
        detail: "Use the produce immediately or it will begin its silent rebellion."
      };
    }

    if (riskScore > 0.4) {
      return {
        label: "Medium",
        score: riskScore,
        detail: "A few ingredients are moving from optimistic to urgent."
      };
    }

    return {
      label: "Low",
      score: riskScore,
      detail: "Freshness pressure is controlled and the greens are behaving."
    };
  }

  function findDominantCategory(items) {
    const totals = new Map();

    items.forEach((item) => {
      totals.set(item.category, (totals.get(item.category) || 0) + item.quantity * item.unitPrice);
    });

    let winner = "produce";
    let winnerValue = 0;

    totals.forEach((value, key) => {
      if (value > winnerValue) {
        winner = key;
        winnerValue = value;
      }
    });

    return winner;
  }

  function modelSignalText(mse) {
    if (mse < 7) {
      return "ridiculously locked in";
    }

    if (mse < 15) {
      return "surprisingly coherent";
    }

    return "chaotic but useful";
  }

  window.GroceryML = {
    calculateBasketFeatures,
    calculateWasteRisk,
    findDominantCategory,
    fitLinearRegression,
    modelSignalText,
    trainGradientModel
  };
})();
