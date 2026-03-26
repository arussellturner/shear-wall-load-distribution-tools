/**
 * Main Entry Point for NDS SDPWS Shear Wall Tool
 */

import './style.css';
import { ShearWall } from './logic/ShearWall.js';
import { DistributionEngine } from './logic/DistributionEngine.js';
import { renderWallList, renderResults, renderLookupManager } from './ui.js';
import { renderPlanView } from './components/PlanView.js';

// --- State ---
let globalConfig = {
  species: 'Douglas Fir-L',
  sheathing: '7/16"',
  nailSize: '8d',
  designMode: 'wind',
};

let walls = [
  new ShearWall(1, 'Wall A', { x1: 10, y1: 0, x2: 20, y2: 0, h: 10, nailSpacing: 6 }),
  new ShearWall(2, 'Wall B', { x1: 25, y1: 0, x2: 35, y2: 0, h: 10, nailSpacing: 4 }),
  new ShearWall(3, 'Wall C', { x1: 40, y1: 0, x2: 50, y2: 0, h: 10, nailSpacing: 2 }),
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

// Modal Elements
const lookupModal = document.getElementById('lookup-modal');
const viewLookupsBtn = document.getElementById('view-lookups-btn');
const closeLookupBtn = document.getElementById('close-lookup-btn');
const lookupEditorContent = document.getElementById('lookup-editor-content');

// --- Functions ---

function updateUI() {
  renderWallList(walls, wallListContainer, deleteWall, updateWall);
  renderPlanView(walls, currentResults, canvasContainer);
  if (currentResults) {
    renderResults(currentResults, resultsContainer);
  }
}

function calculate() {
  const engine = new DistributionEngine(walls, globalConfig);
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
  const lastWall = walls[walls.length - 1];
  const newCx = (lastWall?.cx || 0) + 15;
  const newB  = 10;
  walls.push(new ShearWall(id, name, {
    x1: newCx - newB / 2, y1: 0,
    x2: newCx + newB / 2, y2: 0,
    h: 10,
  }));
  updateUI();
}

function deleteWall(id) {
  walls = walls.filter((w) => w.id !== id);
  if (currentResults) calculate();
  else updateUI();
}

function updateWall(id, prop, value) {
  const wall = walls.find((w) => w.id === id);
  if (!wall) return;

  if (prop === 'cx') {
    // Move the wall horizontally; keep its current length
    const half = wall.b / 2;
    wall.x1 = value - half;
    wall.x2 = value + half;
    wall.cx = value;
  } else if (prop === 'b') {
    // Resize length: keep cx, expand x1/x2 symmetrically
    wall.b = value;
    wall.length = value;          // legacy alias
    wall.x1 = wall.cx - value / 2;
    wall.x2 = wall.cx + value / 2;
  } else if (prop === 'h') {
    wall.h = value;
    wall.height = value;          // legacy alias
  } else {
    wall[prop] = value;
  }

  if (currentResults) calculate();
  else updateUI();
}

function updateGlobal(id, value) {
  globalConfig[id] = value;
  if (currentResults) calculate();
}

// --- Listeners ---
addWallBtn.addEventListener('click', addWall);
calculateBtn.addEventListener('click', calculate);

// Global: select-all text when clicking into any number input
document.addEventListener('focusin', (e) => {
  if (e.target.type === 'number') e.target.select();
});

document.getElementById('global-species').addEventListener('change', (e) => updateGlobal('species', e.target.value));
document.getElementById('global-sheathing').addEventListener('change', (e) => updateGlobal('sheathing', e.target.value));
document.getElementById('global-nail-size').addEventListener('change', (e) => updateGlobal('nailSize', e.target.value));
document.getElementById('design-mode').addEventListener('change', (e) => updateGlobal('designMode', e.target.value));

// Modal Listeners
viewLookupsBtn.addEventListener('click', () => {
  renderLookupManager(lookupEditorContent);
  lookupModal.style.display = 'block';
});

closeLookupBtn.addEventListener('click', () => {
  lookupModal.style.display = 'none';
  calculate(); // Refresh with potential changes
});

// Observe container resize
window.addEventListener('resize', () => {
    renderPlanView(walls, currentResults, canvasContainer);
});

// Initial Render
updateUI();
console.log('NDS SPDWS Shear Wall Tool Initialized');
