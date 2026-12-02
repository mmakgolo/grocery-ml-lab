(function () {
  const data = window.GroceryLabData;
  const ml = window.GroceryML;

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  const categoryLookup = Object.fromEntries(
    data.categories.map((category) => [category.value, category])
  );

  const state = {
    items: cloneData(data.seedItems),
    lines: cloneData(data.regressionLines),
    history: cloneData(data.history),
    selectedLineId: data.regressionLines[0].id,
    lastInjectedPlanId: null,
    hoverTarget: null,
    dragging: null,
    lastFrameTime: 0,
    spendModel: null,
    bmiModel: null,
    canvasRect: null,
    canvasContext: null
  };

  const refs = {
    categorySelect: document.getElementById("item-category"),
    itemForm: document.getElementById("item-form"),
    itemName: document.getElementById("item-name"),
    itemQuantity: document.getElementById("item-quantity"),
    itemPrice: document.getElementById("item-price"),
    freshnessSlider: document.getElementById("item-freshness"),
    freshnessLabel: document.getElementById("freshness-label"),
    groceryBody: document.getElementById("grocery-body"),
    addRandomItem: document.getElementById("add-random-item"),
    marketSwing: document.getElementById("simulate-market-swing"),
    clearBought: document.getElementById("clear-bought"),
    historyBars: document.getElementById("history-bars"),
    weightList: document.getElementById("weight-list"),
    modelMse: document.getElementById("model-mse"),
    modelEpochs: document.getElementById("model-epochs"),
    modelSignal: document.getElementById("model-signal"),
    modelStory: document.getElementById("model-story"),
    forecastCards: document.getElementById("forecast-cards"),
    metricTotal: document.getElementById("metric-total"),
    metricCount: document.getElementById("metric-count"),
    metricPrediction: document.getElementById("metric-prediction"),
    metricConfidence: document.getElementById("metric-confidence"),
    metricRisk: document.getElementById("metric-risk"),
    metricRiskDetail: document.getElementById("metric-risk-detail"),
    metricTrend: document.getElementById("metric-trend"),
    metricTrendDetail: document.getElementById("metric-trend-detail"),
    mealPlanGrid: document.getElementById("meal-plan-grid"),
    lineList: document.getElementById("line-list"),
    canvas: document.getElementById("regression-canvas"),
    tooltip: document.getElementById("line-tooltip"),
    oracleBestPlan: document.getElementById("oracle-best-plan"),
    oracleScore: document.getElementById("oracle-score"),
    oracleReason: document.getElementById("oracle-reason"),
    oracleMse: document.getElementById("oracle-mse"),
    oracleEpochs: document.getElementById("oracle-epochs"),
    oracleSignal: document.getElementById("oracle-signal"),
    oracleRanking: document.getElementById("oracle-ranking")
  };

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });

  function formatCurrency(value) {
    return currencyFormatter.format(value);
  }

  function createId(prefix = "item") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function titleCase(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function getSelectedLine() {
    return state.lines.find((line) => line.id === state.selectedLineId) || state.lines[0];
  }

  function getLineRegression(line) {
    const sortedPoints = [...line.points].sort((a, b) => a.x - b.x);
    return ml.fitLinearRegression(sortedPoints);
  }

  function getCategoryLabel(category) {
    return categoryLookup[category]?.label || titleCase(category);
  }

  function updateFreshnessLabel() {
    refs.freshnessLabel.textContent = `${refs.freshnessSlider.value} days before drama`;
  }

  function populateCategorySelect() {
    refs.categorySelect.innerHTML = data.categories
      .map((category) => `<option value="${category.value}">${category.label}</option>`)
      .join("");
  }

  function renderTable() {
    if (!state.items.length) {
      refs.groceryBody.innerHTML = `
        <tr>
          <td colspan="7">The basket is empty. Add something dramatic.</td>
        </tr>
      `;
      return;
    }

    refs.groceryBody.innerHTML = state.items
      .map((item) => {
        const category = categoryLookup[item.category];
        const statusText = item.bought ? "Bought" : "Pending";

        return `
          <tr data-item-id="${item.id}">
            <td>
              <strong data-item-name></strong>
              <div>${formatCurrency(item.quantity * item.unitPrice)}</div>
            </td>
            <td><span class="tag ${category.className}">${category.label}</span></td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.unitPrice)}</td>
            <td>${item.freshness} days</td>
            <td>${statusText}</td>
            <td>
              <button type="button" class="status-toggle ${item.bought ? "" : "is-pending"}" data-action="toggle">
                ${item.bought ? "Mark Pending" : "Mark Bought"}
              </button>
              <button type="button" class="danger-button" data-action="delete">Delete</button>
            </td>
          </tr>
        `;
      })
      .join("");

    refs.groceryBody.querySelectorAll("[data-item-name]").forEach((name, index) => {
      name.textContent = state.items[index].name;
    });
  }

  function computeSpendPrediction(items) {
    const features = ml.calculateBasketFeatures(items);

    if (!state.spendModel) {
      return {
        features,
        prediction: features.subtotal
      };
    }

    return {
      features,
      prediction: state.spendModel.predict([
        features.itemCount,
        features.produceRatio,
        features.pantryChaos
      ])
    };
  }

  function computeBmiOracleScore(features) {
    const activeLine = getSelectedLine();
    const activeRegression = getLineRegression(activeLine);
    const stability = 1 - features.pantryChaos;
    const rawScore = state.bmiModel.predict([
      features.produceRatio,
      features.proteinRatio,
      features.snackRatio,
      features.averageFreshness / 10,
      stability
    ]);

    const constellationBonus = activeRegression.rSquared * 1.2 - Math.max(0, activeRegression.slope) * 0.4;

    return clamp(rawScore + constellationBonus, -1.5, 12);
  }

  function describeBmiScore(score) {
    if (score >= 9) {
      return "This is apparently elite spreadsheet wellness energy.";
    }

    if (score >= 7) {
      return "The oracle thinks this meal plan has very confident gym-fridge vibes.";
    }

    if (score >= 5) {
      return "Moderately heroic. Respectable salad-to-snack diplomacy.";
    }

    if (score >= 3) {
      return "Mostly fine, slightly chaotic, still pretending to be balanced.";
    }

    return "Delicious, but the nonsense model suspects strong couch-snack gravity.";
  }

  function computeMealPlanEvaluations() {
    return data.mealPlans
      .map((plan) => {
        const planItems = plan.items.map((item) => ({ ...item, bought: false }));
        const spendProjection = computeSpendPrediction(planItems);
        const bmiScore = computeBmiOracleScore(spendProjection.features);

        return {
          ...plan,
          features: spendProjection.features,
          spendPrediction: spendProjection.prediction,
          bmiScore,
          bmiLabel: describeBmiScore(bmiScore)
        };
      })
      .sort((left, right) => right.bmiScore - left.bmiScore);
  }

  function renderDashboard() {
    const { features, prediction } = computeSpendPrediction(state.items);
    const wasteRisk = ml.calculateWasteRisk(state.items);
    const dominantCategory = ml.findDominantCategory(state.items);
    const selectedLine = getSelectedLine();
    const selectedRegression = getLineRegression(selectedLine);
    const mealPlanWinner = computeMealPlanEvaluations()[0];

    refs.metricTotal.textContent = formatCurrency(features.subtotal);
    refs.metricCount.textContent = `${features.lineCount} line items | ${features.itemCount} total units`;
    refs.metricPrediction.textContent = formatCurrency(prediction);
    refs.metricConfidence.textContent =
      `Spend model is ${ml.modelSignalText(state.spendModel?.mse || 99)} after ${state.spendModel?.epochs || 0} training passes.`;
    refs.metricRisk.textContent = wasteRisk.label;
    refs.metricRiskDetail.textContent = wasteRisk.detail;
    refs.metricTrend.textContent = getCategoryLabel(dominantCategory);
    refs.metricTrendDetail.textContent =
      `${selectedLine.name} slope ${selectedRegression.slope.toFixed(2)} is active. Best plan: ${mealPlanWinner.name}.`;
  }

  function renderWeights() {
    const weightNames = ["Bias", "Item Count", "Produce Ratio", "Chaos Index"];
    refs.weightList.innerHTML = state.spendModel.weights
      .map((weight, index) => {
        return `
          <div class="weight-row">
            <span>${weightNames[index]}</span>
            <strong>${weight.toFixed(3)}</strong>
          </div>
        `;
      })
      .join("");
  }

  function renderHistoryBars(prediction) {
    const maxValue = Math.max(
      ...state.history.map((entry) => Math.max(entry.spend, entry.predicted)),
      prediction,
      1
    );

    const rows = state.history.map((entry) => {
      const spendWidth = (entry.spend / maxValue) * 100;
      const predictedWidth = (entry.predicted / maxValue) * 100;

      return `
        <div class="history-row">
          <span class="history-week">${entry.week}</span>
          <div class="history-track">
            <span class="history-fill" style="width: ${spendWidth}%"></span>
            <span class="history-prediction" style="width: ${predictedWidth}%"></span>
          </div>
          <span class="history-amount">${formatCurrency(entry.spend)}</span>
        </div>
      `;
    });

    const nextWidth = (prediction / maxValue) * 100;

    rows.push(`
      <div class="history-row">
        <span class="history-week">NEXT</span>
        <div class="history-track">
          <span class="history-fill" style="width: ${nextWidth}%"></span>
        </div>
        <span class="history-amount">${formatCurrency(prediction)}</span>
      </div>
    `);

    refs.historyBars.innerHTML = rows.join("");
  }

  function renderModelSummary() {
    const { features, prediction } = computeSpendPrediction(state.items);
    const strongestWeight = state.spendModel.weights
      .slice(1)
      .map((weight, index) => ({
        index,
        strength: Math.abs(weight)
      }))
      .sort((left, right) => right.strength - left.strength)[0];

    const weightLabels = ["item count", "produce ratio", "chaos index"];

    refs.modelMse.textContent = `MSE: ${state.spendModel.mse.toFixed(2)}`;
    refs.modelEpochs.textContent = `Epochs: ${state.spendModel.epochs}`;
    refs.modelSignal.textContent = `Signal: ${ml.modelSignalText(state.spendModel.mse)}`;
    renderWeights();
    renderHistoryBars(prediction);

    refs.modelStory.textContent =
      `The strongest learned signal is ${weightLabels[strongestWeight.index]}, which means the spend model thinks ` +
      `${formatCurrency(prediction)} is mostly being pushed by ${weightLabels[strongestWeight.index]} with pantry chaos ` +
      `currently sitting at ${(features.pantryChaos * 100).toFixed(0)}%.`;
  }

  function renderMealPlans() {
    const evaluations = computeMealPlanEvaluations();
    const bestPlanId = evaluations[0]?.id;

    refs.mealPlanGrid.innerHTML = evaluations
      .map((plan, index) => {
        const isBest = plan.id === bestPlanId;
        const isInjected = plan.id === state.lastInjectedPlanId;
        const cardClasses = [
          "meal-plan-card",
          isBest ? "is-best" : "",
          isInjected ? "is-injected" : ""
        ]
          .filter(Boolean)
          .join(" ");

        return `
          <article class="${cardClasses}">
            <div class="meal-plan-topline">
              <span class="meal-plan-rank">#${index + 1}</span>
              <span class="meal-plan-score">BMI vibe ${plan.bmiScore.toFixed(1)}</span>
            </div>
            <h3>${plan.name}</h3>
            <p class="meal-plan-vibe">${plan.vibe}</p>
            <p class="meal-plan-copy">${plan.blurb}</p>
            <div class="meal-plan-meta">
              <span>${formatCurrency(plan.features.subtotal)} list cost</span>
              <span>${(plan.features.produceRatio * 100).toFixed(0)}% produce</span>
              <span>${(plan.features.proteinRatio * 100).toFixed(0)}% protein</span>
            </div>
            <ul class="meal-plan-items">
              ${plan.items.map((item) => `<li>${item.quantity}x ${item.name}</li>`).join("")}
            </ul>
            <button type="button" class="action-button meal-plan-button" data-plan-id="${plan.id}">
              Inject Meal Plan
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderBmiOracle() {
    const evaluations = computeMealPlanEvaluations();
    const bestPlan = evaluations[0];

    refs.oracleBestPlan.textContent = bestPlan.name;
    refs.oracleScore.textContent = `${bestPlan.bmiScore.toFixed(1)} imaginary BMI points`;
    refs.oracleReason.textContent =
      `${bestPlan.bmiLabel} The oracle likes its ${Math.round(bestPlan.features.proteinRatio * 100)}% protein spend, ` +
      `${Math.round(bestPlan.features.produceRatio * 100)}% produce spend, and a chaos score of ` +
      `${Math.round(bestPlan.features.pantryChaos * 100)}%.`;

    refs.oracleMse.textContent = `BMI MSE: ${state.bmiModel.mse.toFixed(2)}`;
    refs.oracleEpochs.textContent = `Epochs: ${state.bmiModel.epochs}`;
    refs.oracleSignal.textContent = `Signal: delightfully fake`;

    refs.oracleRanking.innerHTML = evaluations
      .map((plan) => {
        return `
          <div class="oracle-rank-row">
            <span>${plan.name}</span>
            <strong>${plan.bmiScore.toFixed(1)}</strong>
          </div>
        `;
      })
      .join("");
  }

  function renderForecastCards() {
    const { features, prediction } = computeSpendPrediction(state.items);
    const wasteRisk = ml.calculateWasteRisk(state.items);
    const selectedLine = getSelectedLine();
    const regression = getLineRegression(selectedLine);
    const bestMealPlan = computeMealPlanEvaluations()[0];

    const cards = [
      {
        title: "Pantry Chaos Index",
        value: `${(features.pantryChaos * 100).toFixed(0)}%`,
        body: "This mixes snack drift, low freshness items, and still-pending purchases into one spicy number."
      },
      {
        title: "Produce Gravity",
        value: `${(features.produceRatio * 100).toFixed(0)}%`,
        body: "Higher produce share makes the basket feel fresher and also more urgent."
      },
      {
        title: "Selected Regression",
        value: regression.slope.toFixed(2),
        body: `${selectedLine.name} is active with an R^2 of ${regression.rSquared.toFixed(2)}. Drag its points to rewrite reality.`
      },
      {
        title: "Waste Forecast",
        value: wasteRisk.label,
        body: wasteRisk.detail
      },
      {
        title: "Projected Next Spend",
        value: formatCurrency(prediction),
        body: "The spend model blends item count, produce share, and chaos score into the next estimate."
      },
      {
        title: "Best Meal Plan",
        value: bestMealPlan.name,
        body: `BMI oracle score ${bestMealPlan.bmiScore.toFixed(1)}. Completely unserious, but very decisive.`
      }
    ];

    refs.forecastCards.innerHTML = cards
      .map((card) => {
        return `
          <article class="forecast-card">
            <h3>${card.title}</h3>
            <strong>${card.value}</strong>
            <p>${card.body}</p>
          </article>
        `;
      })
      .join("");
  }

  function renderLineCards() {
    refs.lineList.innerHTML = state.lines
      .map((line) => {
        const regression = getLineRegression(line);
        const activeClass = line.id === state.selectedLineId ? "is-active" : "";

        return `
          <article class="line-card ${activeClass}" data-line-id="${line.id}">
            <div class="swatch" style="background: ${line.color}"></div>
            <h3>${line.name}</h3>
            <p>${line.description}</p>
            <p><strong>Slope:</strong> ${regression.slope.toFixed(2)} | <strong>Intercept:</strong> ${regression.intercept.toFixed(2)}</p>
            <p><strong>Fit:</strong> ${regression.rSquared.toFixed(2)} R^2 across ${regression.count} points</p>
          </article>
        `;
      })
      .join("");
  }

  function trainModels() {
    state.spendModel = ml.trainGradientModel(data.trainingSamples);
    state.bmiModel = ml.trainGradientModel(data.bmiTrainingSamples, {
      epochs: 1800,
      learningRate: 0.04
    });
  }

  function refreshAllPanels() {
    trainModels();
    renderTable();
    renderDashboard();
    renderMealPlans();
    renderModelSummary();
    renderBmiOracle();
    renderForecastCards();
    renderLineCards();
  }

  function addItem(item) {
    state.items.unshift({
      id: createId(),
      ...item
    });
    refreshAllPanels();
  }

  function injectMealPlan(planId) {
    const plan = data.mealPlans.find((entry) => entry.id === planId);
    if (!plan) {
      return;
    }

    const injectedItems = plan.items.map((item) => ({
      id: createId("plan"),
      ...item,
      bought: false
    }));

    state.items = [...injectedItems, ...state.items];
    state.lastInjectedPlanId = plan.id;
    refreshAllPanels();
  }

  function handleFormSubmit(event) {
    event.preventDefault();

    const formData = new FormData(refs.itemForm);
    const item = {
      name: formData.get("itemName").toString().trim(),
      category: formData.get("category").toString(),
      quantity: Number(formData.get("quantity")),
      unitPrice: Number(formData.get("price")),
      freshness: Number(formData.get("freshness")),
      bought: false
    };

    if (!item.name || item.quantity <= 0 || item.unitPrice <= 0) {
      return;
    }

    addItem(item);
    refs.itemForm.reset();
    refs.itemQuantity.value = "1";
    refs.itemPrice.value = "4.50";
    refs.freshnessSlider.value = "6";
    refs.itemName.focus();
    updateFreshnessLabel();
  }

  function handleTableClick(event) {
    const action = event.target.dataset.action;
    if (!action) {
      return;
    }

    const row = event.target.closest("[data-item-id]");
    const itemId = row?.dataset.itemId;
    if (!itemId) {
      return;
    }

    if (action === "delete") {
      state.items = state.items.filter((item) => item.id !== itemId);
    }

    if (action === "toggle") {
      state.items = state.items.map((item) => {
        return item.id === itemId ? { ...item, bought: !item.bought } : item;
      });
    }

    refreshAllPanels();
  }

  function handleMealPlanClick(event) {
    const button = event.target.closest("[data-plan-id]");
    if (!button) {
      return;
    }

    injectMealPlan(button.dataset.planId);
  }

  function addRandomItem() {
    const randomItem = data.randomItems[Math.floor(Math.random() * data.randomItems.length)];
    addItem({ ...randomItem, bought: false });
  }

  function simulateMarketSwing() {
    state.items = state.items.map((item, index) => {
      const swing = 0.88 + Math.random() * 0.34;
      const freshnessShift = (index % 2 === 0 ? -1 : 1) * (Math.random() > 0.55 ? 1 : 0);

      return {
        ...item,
        unitPrice: Number((item.unitPrice * swing).toFixed(2)),
        freshness: clamp(item.freshness + freshnessShift, 1, 10)
      };
    });

    state.lines.forEach((line, lineIndex) => {
      line.points.forEach((point, pointIndex) => {
        const wobble = Math.sin((lineIndex + 1) * (pointIndex + 1)) * 0.01;
        point.y = clamp(point.y + wobble, 0.08, 0.92);
      });
    });

    refreshAllPanels();
  }

  function clearBoughtItems() {
    state.items = state.items.filter((item) => !item.bought);
    refreshAllPanels();
  }

  function resizeCanvas() {
    const rect = refs.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    if (
      !state.canvasRect ||
      rect.width !== state.canvasRect.width ||
      rect.height !== state.canvasRect.height
    ) {
      refs.canvas.width = rect.width * dpr;
      refs.canvas.height = rect.height * dpr;
      state.canvasContext = refs.canvas.getContext("2d");
      state.canvasContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.canvasRect = { width: rect.width, height: rect.height };
    }
  }

  function getPlotBounds() {
    const width = state.canvasRect.width;
    const height = state.canvasRect.height;

    return {
      width,
      height,
      left: 52,
      right: width - 38,
      top: 36,
      bottom: height - 42
    };
  }

  function normalizedToCanvas(point, time, lineIndex, pointIndex, allowFloat = true) {
    const bounds = getPlotBounds();
    const plotWidth = bounds.right - bounds.left;
    const plotHeight = bounds.bottom - bounds.top;
    const draggingPoint =
      state.dragging &&
      state.dragging.lineId === state.lines[lineIndex].id &&
      state.dragging.pointIndex === pointIndex;

    const offsetX =
      allowFloat && !draggingPoint
        ? Math.sin(time / 880 + lineIndex * 0.7 + pointIndex * 0.85) * 5
        : 0;
    const offsetY =
      allowFloat && !draggingPoint
        ? Math.cos(time / 1030 + lineIndex * 0.5 + pointIndex * 0.8) * 6
        : 0;

    return {
      x: bounds.left + point.x * plotWidth + offsetX,
      y: bounds.bottom - point.y * plotHeight + offsetY
    };
  }

  function canvasToNormalized(x, y) {
    const bounds = getPlotBounds();
    const plotWidth = bounds.right - bounds.left;
    const plotHeight = bounds.bottom - bounds.top;

    return {
      x: clamp((x - bounds.left) / plotWidth, 0.05, 0.95),
      y: clamp((bounds.bottom - y) / plotHeight, 0.05, 0.95)
    };
  }

  function distanceToSegment(point, segmentStart, segmentEnd) {
    const dx = segmentEnd.x - segmentStart.x;
    const dy = segmentEnd.y - segmentStart.y;

    if (dx === 0 && dy === 0) {
      return Math.hypot(point.x - segmentStart.x, point.y - segmentStart.y);
    }

    const projection = clamp(
      ((point.x - segmentStart.x) * dx + (point.y - segmentStart.y) * dy) /
        (dx * dx + dy * dy),
      0,
      1
    );

    const projectedX = segmentStart.x + projection * dx;
    const projectedY = segmentStart.y + projection * dy;

    return Math.hypot(point.x - projectedX, point.y - projectedY);
  }

  function hitTest(pointer) {
    let bestHit = null;

    state.lines.forEach((line, lineIndex) => {
      const screenPoints = line.points.map((point, pointIndex) => ({
        pointIndex,
        pixel: normalizedToCanvas(point, state.lastFrameTime, lineIndex, pointIndex)
      }));

      screenPoints.forEach((entry) => {
        const distance = Math.hypot(pointer.x - entry.pixel.x, pointer.y - entry.pixel.y);
        if (distance < 14 && (!bestHit || distance < bestHit.distance)) {
          bestHit = {
            type: "point",
            lineId: line.id,
            pointIndex: entry.pointIndex,
            distance
          };
        }
      });

      if (!bestHit || bestHit.type !== "point") {
        const sorted = [...screenPoints].sort((a, b) => a.pixel.x - b.pixel.x);
        for (let index = 0; index < sorted.length - 1; index += 1) {
          const distance = distanceToSegment(pointer, sorted[index].pixel, sorted[index + 1].pixel);
          if (distance < 12 && (!bestHit || distance < bestHit.distance)) {
            bestHit = {
              type: "line",
              lineId: line.id,
              distance
            };
          }
        }
      }
    });

    return bestHit;
  }

  function updateTooltip(hit, pointer) {
    if (!hit) {
      refs.tooltip.classList.remove("is-visible");
      return;
    }

    const line = state.lines.find((entry) => entry.id === hit.lineId);
    const regression = getLineRegression(line);

    refs.tooltip.innerHTML = `
      <strong>${line.name}</strong><br>
      slope ${regression.slope.toFixed(2)} | intercept ${regression.intercept.toFixed(2)}<br>
      fit ${regression.rSquared.toFixed(2)} R^2
    `;
    refs.tooltip.style.left = `${pointer.x + 20}px`;
    refs.tooltip.style.top = `${pointer.y + 16}px`;
    refs.tooltip.classList.add("is-visible");
  }

  function drawGrid(ctx) {
    const bounds = getPlotBounds();

    ctx.save();
    ctx.strokeStyle = "rgba(205, 92, 92, 0.12)";
    ctx.lineWidth = 1;

    for (let index = 0; index <= 5; index += 1) {
      const y = bounds.top + ((bounds.bottom - bounds.top) / 5) * index;
      ctx.beginPath();
      ctx.moveTo(bounds.left, y);
      ctx.lineTo(bounds.right, y);
      ctx.stroke();
    }

    for (let index = 0; index <= 6; index += 1) {
      const x = bounds.left + ((bounds.right - bounds.left) / 6) * index;
      ctx.beginPath();
      ctx.moveTo(x, bounds.top);
      ctx.lineTo(x, bounds.bottom);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderCanvas(time) {
    resizeCanvas();
    state.lastFrameTime = time;

    const ctx = state.canvasContext;
    const bounds = getPlotBounds();
    ctx.clearRect(0, 0, state.canvasRect.width, state.canvasRect.height);

    drawGrid(ctx);

    ctx.save();
    ctx.strokeStyle = "rgba(139, 0, 0, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bounds.left, bounds.bottom);
    ctx.lineTo(bounds.right, bounds.bottom);
    ctx.moveTo(bounds.left, bounds.top);
    ctx.lineTo(bounds.left, bounds.bottom);
    ctx.stroke();
    ctx.restore();

    state.lines.forEach((line, lineIndex) => {
      const regression = getLineRegression(line);
      const isActive =
        line.id === state.selectedLineId || (state.hoverTarget && state.hoverTarget.lineId === line.id);
      const screenPoints = line.points.map((point, pointIndex) =>
        normalizedToCanvas(point, time, lineIndex, pointIndex)
      );
      const sortedPoints = [...line.points].sort((a, b) => a.x - b.x);

      ctx.save();
      ctx.lineWidth = isActive ? 4 : 2.2;
      ctx.strokeStyle = line.color;
      ctx.globalAlpha = isActive ? 0.95 : 0.55;
      ctx.beginPath();
      screenPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = isActive ? 3.2 : 2;
      ctx.strokeStyle = line.color;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();

      for (let step = 0; step <= 40; step += 1) {
        const x = 0.05 + (0.9 / 40) * step;
        const y = clamp(regression.slope * x + regression.intercept, 0.04, 0.96);
        const pixel = normalizedToCanvas({ x, y }, time, lineIndex, step, false);

        if (step === 0) {
          ctx.moveTo(pixel.x, pixel.y);
        } else {
          ctx.lineTo(pixel.x, pixel.y);
        }
      }

      ctx.stroke();
      ctx.restore();

      screenPoints.forEach((point, pointIndex) => {
        const hovered =
          state.hoverTarget &&
          state.hoverTarget.lineId === line.id &&
          state.hoverTarget.pointIndex === pointIndex;

        ctx.save();
        ctx.fillStyle = line.color;
        ctx.globalAlpha = hovered || isActive ? 1 : 0.85;
        ctx.beginPath();
        ctx.arc(point.x, point.y, hovered ? 9 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
        ctx.restore();
      });

      const labelPoint = normalizedToCanvas(sortedPoints[sortedPoints.length - 1], time, lineIndex, 0, false);
      ctx.save();
      ctx.fillStyle = line.color;
      ctx.font = "700 12px Trebuchet MS";
      ctx.fillText(line.name, labelPoint.x - 34, labelPoint.y - 12);
      ctx.restore();
    });

    requestAnimationFrame(renderCanvas);
  }

  function onCanvasPointerMove(event) {
    const rect = refs.canvas.getBoundingClientRect();
    const pointer = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    if (state.dragging) {
      const line = state.lines.find((entry) => entry.id === state.dragging.lineId);
      const normalized = canvasToNormalized(pointer.x, pointer.y);
      line.points[state.dragging.pointIndex] = normalized;
      renderLineCards();
      renderDashboard();
      renderMealPlans();
      renderBmiOracle();
      renderForecastCards();
      updateTooltip(
        {
          type: "point",
          lineId: line.id,
          pointIndex: state.dragging.pointIndex
        },
        pointer
      );
      return;
    }

    state.hoverTarget = hitTest(pointer);
    updateTooltip(state.hoverTarget, pointer);
  }

  function onCanvasPointerDown(event) {
    const rect = refs.canvas.getBoundingClientRect();
    const pointer = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    const hit = hitTest(pointer);

    if (!hit) {
      return;
    }

    state.selectedLineId = hit.lineId;
    renderLineCards();
    renderDashboard();
    renderMealPlans();
    renderBmiOracle();
    renderForecastCards();

    if (hit.type === "point") {
      state.dragging = {
        lineId: hit.lineId,
        pointIndex: hit.pointIndex,
        pointerId: event.pointerId
      };
      refs.canvas.setPointerCapture(event.pointerId);
    }
  }

  function onCanvasPointerUp(event) {
    if (!state.dragging) {
      return;
    }

    const line = state.lines.find((entry) => entry.id === state.dragging.lineId);
    line.points.sort((left, right) => left.x - right.x);
    state.dragging = null;
    refs.canvas.releasePointerCapture(event.pointerId);
    renderLineCards();
    renderDashboard();
    renderMealPlans();
    renderBmiOracle();
    renderForecastCards();
  }

  function onCanvasPointerLeave() {
    if (!state.dragging) {
      state.hoverTarget = null;
      refs.tooltip.classList.remove("is-visible");
    }
  }

  function handleLineCardClick(event) {
    const card = event.target.closest("[data-line-id]");
    if (!card) {
      return;
    }

    state.selectedLineId = card.dataset.lineId;
    renderLineCards();
    renderDashboard();
    renderMealPlans();
    renderBmiOracle();
    renderForecastCards();
  }

  function bindEvents() {
    refs.itemForm.addEventListener("submit", handleFormSubmit);
    refs.groceryBody.addEventListener("click", handleTableClick);
    refs.mealPlanGrid.addEventListener("click", handleMealPlanClick);
    refs.addRandomItem.addEventListener("click", addRandomItem);
    refs.marketSwing.addEventListener("click", simulateMarketSwing);
    refs.clearBought.addEventListener("click", clearBoughtItems);
    refs.freshnessSlider.addEventListener("input", updateFreshnessLabel);
    refs.lineList.addEventListener("click", handleLineCardClick);
    refs.canvas.addEventListener("pointermove", onCanvasPointerMove);
    refs.canvas.addEventListener("pointerdown", onCanvasPointerDown);
    refs.canvas.addEventListener("pointerup", onCanvasPointerUp);
    refs.canvas.addEventListener("pointerleave", onCanvasPointerLeave);
    window.addEventListener("resize", resizeCanvas);
  }

  function initialize() {
    populateCategorySelect();
    updateFreshnessLabel();
    bindEvents();
    refreshAllPanels();
    requestAnimationFrame(renderCanvas);
  }

  initialize();
})();
