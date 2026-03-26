/**
 * Main Entry Point for Shear Wall Load Distribution Tool
 */

import './style.css';
import { ShearWall } from './logic/ShearWall.js';
import { DistributionEngine } from './logic/DistributionEngine.js';
import { renderWallList, renderResults } from './ui.js';
import { renderPlanView } from './components/PlanView.js';

// --- State ---
let walls = [
  new ShearWall(1, 'Wall A', 10, 0, 10, 20),
  new ShearWall(2, 'Wall B', 30, 0, 30, 15),
  new ShearWall(3, 'Wall C', 50, 0, 50, 10),
];

let currentResults = null;

// --- DOM Elements ---
const wallListContainer = document.getElementById('wall-list');
const resultsContainer = document.getElementById('results-content');
const canvasContainer = document.getElementById('canvas-container');
const addWallBtn = document.getElementById('add-wall-btn');
const calculateBtn = document.getElementById('calculate-btn');
const diaphragmSelect = document.getElementById('diaphragm-type');
const loadMagnitudeInput = document.getElementById('load-magnitude');
const loadLocationInput = document.getElementById('load-location');

// --- Functions ---

function updateUI() {
  renderWallList(walls, wallListContainer, deleteWall);
  renderPlanView(walls, currentResults, canvasContainer);
  if (currentResults) {
    renderResults(currentResults, resultsContainer);
  }
}

function calculate() {
  const engine = new DistributionEngine(walls);
  const V_total = parseFloat(loadMagnitudeInput.value) || 0;
  const x_load = parseFloat(loadLocationInput.value) || 0;
  const type = diaphragmSelect.value;

  if (type === 'rigid') {
    currentResults = engine.calculateRigid(V_total, x_load);
  } else {
    currentResults = engine.calculateFlexible(V_total, x_load);
  }

  updateUI();
}

function addWall() {
  const id = Date.now();
  const name = `Wall ${String.fromCharCode(65 + (walls.length % 26))}`;
  const lastWall = walls[walls.length-1];
  const newX = (lastWall?.cx || 0) + 15;
  walls.push(new ShearWall(id, name, newX, 0, newX, 15));
  updateUI();
}

function deleteWall(id) {
  walls = walls.filter((w) => w.id !== id);
  if (currentResults) {
      calculate(); // Recalculate if result was visible
  } else {
      updateUI();
  }
}

// --- Listeners ---
addWallBtn.addEventListener('click', addWall);
calculateBtn.addEventListener('click', calculate);

// Observe container resize
window.addEventListener('resize', () => {
    renderPlanView(walls, currentResults, canvasContainer);
});

// Initial Render
updateUI();
console.log('Shear Wall Tool Initialized');
