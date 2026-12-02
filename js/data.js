window.GroceryLabData = {
  categories: [
    { value: "produce", label: "Produce", className: "tag--produce" },
    { value: "protein", label: "Protein", className: "tag--protein" },
    { value: "dairy", label: "Dairy", className: "tag--dairy" },
    { value: "snacks", label: "Snacks", className: "tag--snacks" },
    { value: "pantry", label: "Pantry", className: "tag--pantry" },
    { value: "frozen", label: "Frozen", className: "tag--frozen" }
  ],

  seedItems: [
    {
      id: "item-1",
      name: "Heirloom Tomatoes",
      category: "produce",
      quantity: 4,
      unitPrice: 2.65,
      freshness: 4,
      bought: false
    },
    {
      id: "item-2",
      name: "Miso Dumplings",
      category: "frozen",
      quantity: 2,
      unitPrice: 6.25,
      freshness: 8,
      bought: false
    },
    {
      id: "item-3",
      name: "Greek Yogurt",
      category: "dairy",
      quantity: 3,
      unitPrice: 1.95,
      freshness: 6,
      bought: true
    },
    {
      id: "item-4",
      name: "Sesame Noodles",
      category: "pantry",
      quantity: 2,
      unitPrice: 4.8,
      freshness: 9,
      bought: false
    },
    {
      id: "item-5",
      name: "Dark Chocolate Almonds",
      category: "snacks",
      quantity: 1,
      unitPrice: 5.75,
      freshness: 10,
      bought: false
    },
    {
      id: "item-6",
      name: "Lemon Herb Chicken",
      category: "protein",
      quantity: 2,
      unitPrice: 7.95,
      freshness: 5,
      bought: false
    }
  ],

  randomItems: [
    { name: "Blood Orange Soda", category: "snacks", quantity: 2, unitPrice: 2.4, freshness: 8 },
    { name: "Baby Spinach", category: "produce", quantity: 1, unitPrice: 3.15, freshness: 3 },
    { name: "Kimchi Fried Rice", category: "frozen", quantity: 3, unitPrice: 4.95, freshness: 7 },
    { name: "Smoked Gouda", category: "dairy", quantity: 1, unitPrice: 6.45, freshness: 6 },
    { name: "Crispy Chickpeas", category: "pantry", quantity: 2, unitPrice: 3.85, freshness: 9 },
    { name: "Salmon Fillets", category: "protein", quantity: 2, unitPrice: 9.75, freshness: 4 }
  ],

  history: [
    { week: "W01", itemCount: 8, produceRatio: 0.32, pantryChaos: 0.22, spend: 42.3, predicted: 44.1 },
    { week: "W02", itemCount: 10, produceRatio: 0.36, pantryChaos: 0.18, spend: 48.9, predicted: 49.7 },
    { week: "W03", itemCount: 11, produceRatio: 0.41, pantryChaos: 0.26, spend: 57.6, predicted: 55.2 },
    { week: "W04", itemCount: 12, produceRatio: 0.29, pantryChaos: 0.34, spend: 59.8, predicted: 60.5 },
    { week: "W05", itemCount: 13, produceRatio: 0.44, pantryChaos: 0.31, spend: 68.2, predicted: 67.3 },
    { week: "W06", itemCount: 9, produceRatio: 0.28, pantryChaos: 0.12, spend: 44.7, predicted: 46.4 },
    { week: "W07", itemCount: 14, produceRatio: 0.48, pantryChaos: 0.37, spend: 74.1, predicted: 72.8 },
    { week: "W08", itemCount: 15, produceRatio: 0.52, pantryChaos: 0.4, spend: 82.5, predicted: 80.4 }
  ],

  trainingSamples: [
    { features: [8, 0.32, 0.22], label: 42.3 },
    { features: [10, 0.36, 0.18], label: 48.9 },
    { features: [11, 0.41, 0.26], label: 57.6 },
    { features: [12, 0.29, 0.34], label: 59.8 },
    { features: [13, 0.44, 0.31], label: 68.2 },
    { features: [9, 0.28, 0.12], label: 44.7 },
    { features: [14, 0.48, 0.37], label: 74.1 },
    { features: [15, 0.52, 0.4], label: 82.5 },
    { features: [7, 0.25, 0.15], label: 37.8 },
    { features: [16, 0.54, 0.43], label: 87.2 },
    { features: [12, 0.39, 0.27], label: 63.6 },
    { features: [18, 0.56, 0.5], label: 95.4 }
  ],

  bmiTrainingSamples: [
    { features: [0.52, 0.22, 0.05, 0.78, 0.18], label: 8.4 },
    { features: [0.48, 0.28, 0.07, 0.81, 0.16], label: 9.1 },
    { features: [0.35, 0.34, 0.12, 0.72, 0.28], label: 6.9 },
    { features: [0.27, 0.18, 0.26, 0.63, 0.46], label: 2.8 },
    { features: [0.19, 0.14, 0.34, 0.58, 0.61], label: 0.9 },
    { features: [0.41, 0.31, 0.08, 0.76, 0.22], label: 7.8 },
    { features: [0.38, 0.24, 0.1, 0.73, 0.26], label: 6.5 },
    { features: [0.22, 0.29, 0.24, 0.69, 0.42], label: 3.3 },
    { features: [0.57, 0.21, 0.04, 0.84, 0.12], label: 9.6 },
    { features: [0.31, 0.27, 0.17, 0.68, 0.35], label: 4.8 }
  ],

  mealPlans: [
    {
      id: "mediterranean-glow",
      name: "Mediterranean Glow Week",
      vibe: "Lemony, bright, and suspiciously responsible.",
      blurb: "Chicken bowls, yogurt breakfasts, chopped salads, and a very smug amount of cucumbers.",
      items: [
        { name: "Chicken Breast", category: "protein", quantity: 3, unitPrice: 7.75, freshness: 5 },
        { name: "Greek Yogurt", category: "dairy", quantity: 4, unitPrice: 1.95, freshness: 6 },
        { name: "Cucumbers", category: "produce", quantity: 3, unitPrice: 1.35, freshness: 4 },
        { name: "Cherry Tomatoes", category: "produce", quantity: 2, unitPrice: 3.25, freshness: 4 },
        { name: "Baby Spinach", category: "produce", quantity: 2, unitPrice: 3.15, freshness: 3 },
        { name: "Hummus", category: "pantry", quantity: 1, unitPrice: 4.5, freshness: 7 },
        { name: "Feta Crumbles", category: "dairy", quantity: 1, unitPrice: 4.95, freshness: 5 }
      ]
    },
    {
      id: "gym-core",
      name: "Gym Core Turbo Prep",
      vibe: "Protein shakes, rice bowls, and an aggressively organized fridge.",
      blurb: "Lean protein, rice, berries, eggs, and exactly one snack that pretends to be a reward.",
      items: [
        { name: "Turkey Meatballs", category: "protein", quantity: 2, unitPrice: 8.45, freshness: 5 },
        { name: "Egg Carton", category: "protein", quantity: 1, unitPrice: 4.25, freshness: 7 },
        { name: "Brown Rice", category: "pantry", quantity: 1, unitPrice: 3.6, freshness: 9 },
        { name: "Frozen Broccoli", category: "frozen", quantity: 2, unitPrice: 2.95, freshness: 8 },
        { name: "Blueberries", category: "produce", quantity: 2, unitPrice: 4.35, freshness: 4 },
        { name: "Protein Yogurt", category: "dairy", quantity: 4, unitPrice: 2.25, freshness: 6 },
        { name: "Dark Chocolate Squares", category: "snacks", quantity: 1, unitPrice: 3.95, freshness: 10 }
      ]
    },
    {
      id: "cozy-ramen-reset",
      name: "Cozy Ramen Reset",
      vibe: "Comfort food with enough greens to stay invited to the wellness section.",
      blurb: "Brothy noodles, mushrooms, bok choy, dumplings, and a low-key tea ritual.",
      items: [
        { name: "Ramen Noodles", category: "pantry", quantity: 3, unitPrice: 2.1, freshness: 9 },
        { name: "Mushrooms", category: "produce", quantity: 2, unitPrice: 3.4, freshness: 4 },
        { name: "Bok Choy", category: "produce", quantity: 2, unitPrice: 2.75, freshness: 3 },
        { name: "Tofu Cubes", category: "protein", quantity: 2, unitPrice: 3.95, freshness: 5 },
        { name: "Soup Dumplings", category: "frozen", quantity: 2, unitPrice: 6.45, freshness: 7 },
        { name: "Soft Boiled Eggs", category: "protein", quantity: 1, unitPrice: 3.95, freshness: 6 },
        { name: "Green Tea", category: "pantry", quantity: 1, unitPrice: 4.1, freshness: 10 }
      ]
    },
    {
      id: "snack-spiral",
      name: "Snack Spiral Survival Pack",
      vibe: "Probably delicious, probably chaotic, definitely not subtle.",
      blurb: "Frozen pizza, chips, soda, dip, and just enough fruit to claim balance.",
      items: [
        { name: "Frozen Pizza", category: "frozen", quantity: 2, unitPrice: 7.95, freshness: 8 },
        { name: "Tortilla Chips", category: "snacks", quantity: 2, unitPrice: 4.25, freshness: 9 },
        { name: "Salsa Roja", category: "pantry", quantity: 1, unitPrice: 3.75, freshness: 8 },
        { name: "Chocolate Cookies", category: "snacks", quantity: 1, unitPrice: 4.8, freshness: 10 },
        { name: "Sparkling Soda", category: "snacks", quantity: 3, unitPrice: 2.4, freshness: 10 },
        { name: "Grapes", category: "produce", quantity: 1, unitPrice: 4.35, freshness: 4 }
      ]
    }
  ],

  regressionLines: [
    {
      id: "spend-line",
      name: "Spend / Item Count",
      color: "#cd5c5c",
      description: "Tracks how the grocery total swells as the list gets a little too ambitious.",
      points: [
        { x: 0.08, y: 0.76 },
        { x: 0.18, y: 0.68 },
        { x: 0.29, y: 0.6 },
        { x: 0.41, y: 0.51 },
        { x: 0.55, y: 0.42 },
        { x: 0.68, y: 0.31 }
      ]
    },
    {
      id: "fresh-line",
      name: "Freshness / Waste Pressure",
      color: "#ff3b3b",
      description: "Shows how quickly delicate produce creates dramatic urgency in the basket.",
      points: [
        { x: 0.1, y: 0.35 },
        { x: 0.22, y: 0.42 },
        { x: 0.34, y: 0.49 },
        { x: 0.46, y: 0.57 },
        { x: 0.58, y: 0.63 },
        { x: 0.72, y: 0.72 }
      ]
    },
    {
      id: "snack-line",
      name: "Snack Drift / Impulse Index",
      color: "#8b0000",
      description: "Measures how snack density quietly bends the cart toward delicious chaos.",
      points: [
        { x: 0.14, y: 0.62 },
        { x: 0.25, y: 0.59 },
        { x: 0.36, y: 0.55 },
        { x: 0.48, y: 0.52 },
        { x: 0.61, y: 0.47 },
        { x: 0.74, y: 0.45 }
      ]
    },
    {
      id: "protein-line",
      name: "Protein Lift / Budget Gravity",
      color: "#f97316",
      description: "A steeper line where premium proteins make every extra unit feel expensive immediately.",
      points: [
        { x: 0.12, y: 0.82 },
        { x: 0.23, y: 0.73 },
        { x: 0.35, y: 0.61 },
        { x: 0.46, y: 0.53 },
        { x: 0.58, y: 0.43 },
        { x: 0.71, y: 0.29 }
      ]
    }
  ]
};
