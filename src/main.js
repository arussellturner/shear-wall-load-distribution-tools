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
  new ShearWall(1, 'Wall A', { x1: 10, y1: 0, x2: 10, y2: 10, height: 10, nailSpacing: 6 }),
  new ShearWall(2, 'Wall B', { x1: 25, y1: 0, x2: 25, y2: 10, height: 10, nailSpacing: 4 }),
  new ShearWall(3, 'Wall C', { x1: 40, y1: 0, x2: 40, y2: 10, height: 10, nailSpacing: 2 }),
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
  const lastWall = walls[walls.length-1];
  const newX = (lastWall?.cx || 0) + 15;
  walls.push(new ShearWall(id, name, { x1: newX, y1: 0, x2: newX, y2: 10, height: 10 }));
  updateUI();
}

function deleteWall(id) {
  walls = walls.filter((w) => w.id !== id);
  if (currentResults) calculate();
  else updateUI();
}

function updateWall(id, prop, value) {
  const wall = walls.find((w) => w.id === id);
  if (wall) {
    if (prop === 'cx' || prop === 'x1' || prop === 'x2') {
        wall.x1 = value;
        wall.x2 = value;
        wall.cx = value;
    } else {
        wall[prop] = value;
        // Re-calculate length if x coordinates changed (standard)
        wall.length = Math.sqrt(Math.pow(wall.x2 - wall.x1, 2) + Math.pow(wall.y2 - wall.y1, 2));
    }
    
    if (currentResults) calculate();
    else updateUI();
  }
}

function updateGlobal(id, value) {
  globalConfig[id] = value;
  if (currentResults) calculate();
}

// --- Listeners ---
addWallBtn.addEventListener('click', addWall);
calculateBtn.addEventListener('click', calculate);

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
