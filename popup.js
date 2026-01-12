// Load all saved configuration
document.addEventListener('DOMContentLoaded', async () => {
  const config = await chrome.storage.local.get([
    'teamId',
    'projectId',
    'ownerId',
    'doneLaneId',
    'sprintId',
  ]);

  // Load settings fields
  if (config.teamId) document.getElementById('teamId').value = config.teamId;
  if (config.projectId)
    document.getElementById('projectId').value = config.projectId;
  if (config.ownerId) document.getElementById('ownerId').value = config.ownerId;
  if (config.doneLaneId)
    document.getElementById('doneLaneId').value = config.doneLaneId;
  if (config.sprintId)
    document.getElementById('sprintId').value = config.sprintId;

  // Check if settings are configured
  if (
    !config.teamId ||
    !config.projectId ||
    !config.ownerId ||
    !config.doneLaneId
  ) {
    showStatus('⚠️ Please configure your settings first', 'error');
    document.getElementById('settingsPanel').style.display = 'block';
    document.getElementById('toggleSettings').textContent = 'Hide';
  }
});

// Settings toggle
document.getElementById('toggleSettings').addEventListener('click', () => {
  const panel = document.getElementById('settingsPanel');
  const button = document.getElementById('toggleSettings');
  if (panel.style.display === 'none') {
    panel.style.display = 'block';
    button.textContent = 'Hide';
  } else {
    panel.style.display = 'none';
    button.textContent = 'Show';
  }
});

// Save settings
document.getElementById('saveSettings').addEventListener('click', async () => {
  const teamId = document.getElementById('teamId').value.trim();
  const projectId = document.getElementById('projectId').value.trim();
  const ownerId = document.getElementById('ownerId').value.trim();
  const doneLaneId = document.getElementById('doneLaneId').value.trim();

  if (!teamId || !projectId || !ownerId || !doneLaneId) {
    showStatus('Please fill in all settings fields', 'error');
    return;
  }

  await chrome.storage.local.set({
    teamId,
    projectId,
    ownerId,
    doneLaneId,
  });

  showStatus('Settings saved successfully!', 'success');
  document.getElementById('settingsPanel').style.display = 'none';
  document.getElementById('toggleSettings').textContent = 'Show';
});

let allTasks = [];
let selectedTasks = new Set();

// Save sprint ID when changed
document.getElementById('sprintId').addEventListener('change', async (e) => {
  await chrome.storage.local.set({ sprintId: e.target.value });
});

document.getElementById('fetchTasks').addEventListener('click', async () => {
  const sprintId = document.getElementById('sprintId').value.trim();

  if (!sprintId) {
    showStatus('Please enter Sprint ID', 'error');
    return;
  }

  // Load configuration
  const config = await chrome.storage.local.get([
    'teamId',
    'projectId',
    'ownerId',
    'doneLaneId',
  ]);

  if (
    !config.teamId ||
    !config.projectId ||
    !config.ownerId ||
    !config.doneLaneId
  ) {
    showStatus('Please configure your settings first', 'error');
    document.getElementById('settingsPanel').style.display = 'block';
    document.getElementById('toggleSettings').textContent = 'Hide';
    return;
  }

  showStatus('Fetching tasks...', 'info');

  const url = `https://sprints.zoho.in/zsapi/team/${config.teamId}/projects/${config.projectId}/sprints/${sprintId}/item/?groupby=11&subitem=false&sortby=12&isascending=true&laneid=${config.doneLaneId}&lanefilter=%7B%22I-owner%22%3A%5B%22${config.ownerId}%22%5D%7D&range=50&action=data&index=1`;

  console.log('Requesting URL:', url);

  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    // Check if we're on sprints.zoho.in
    if (!tab.url.includes('sprints.zoho.in')) {
      showStatus(
        'Please open this extension while on sprints.zoho.in',
        'error'
      );
      return;
    }

    // Send message to content script running on the Zoho page
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'fetchTasks',
      url: url,
    });

    if (response.error) {
      throw new Error(response.error);
    }

    const data = response.data;

    if (!data.itemJObj) {
      showStatus('No tasks found or invalid response format', 'error');
      return;
    }

    // Format tasks according to your structure
    const items = data.itemJObj;
    allTasks = [];

    for (let obj in items) {
      allTasks.push({
        id: obj,
        taskName: `${items[obj][0]}`,
        taskId: `IQ-${items[obj][1]}`,
        completedDate: items[obj][15], // Store completed date for sorting
      });
    }

    // Sort by completedDate (oldest first, latest last)
    allTasks.sort((a, b) => {
      const dateA = a.completedDate ? new Date(a.completedDate).getTime() : 0;
      const dateB = b.completedDate ? new Date(b.completedDate).getTime() : 0;
      return dateA - dateB;
    });

    if (allTasks.length === 0) {
      showStatus('No done tasks found for your user', 'info');
      document.getElementById('tasksContainer').style.display = 'none';
      return;
    }

    showStatus(`Found ${allTasks.length} task(s)`, 'success');
    renderTasks();
    document.getElementById('tasksContainer').style.display = 'block';
  } catch (error) {
    console.error('Error fetching tasks:', error);
    showStatus(`Error: ${error.message}`, 'error');
    document.getElementById('tasksContainer').style.display = 'none';
  }
});

function renderTasks() {
  const tasksList = document.getElementById('tasksList');
  tasksList.innerHTML = '';

  if (allTasks.length === 0) {
    tasksList.innerHTML = '<div class="no-tasks">No tasks available</div>';
    return;
  }

  allTasks.forEach((task, index) => {
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    if (selectedTasks.has(index)) {
      taskItem.classList.add('selected');
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selectedTasks.has(index);
    checkbox.addEventListener('change', (e) => {
      e.stopPropagation();
      toggleTask(index);
    });

    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = `${task.taskName} - (${task.taskId})`;

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);

    taskItem.addEventListener('click', () => {
      toggleTask(index);
    });

    tasksList.appendChild(taskItem);
  });

  updateCopyButton();
}

function toggleTask(index) {
  if (selectedTasks.has(index)) {
    selectedTasks.delete(index);
  } else {
    selectedTasks.add(index);
  }
  renderTasks();
}

function updateCopyButton() {
  const copyButton = document.getElementById('copyTasks');
  copyButton.disabled = selectedTasks.size === 0;
}

document.getElementById('selectAll').addEventListener('click', () => {
  if (selectedTasks.size === allTasks.length) {
    selectedTasks.clear();
  } else {
    selectedTasks.clear();
    allTasks.forEach((_, index) => selectedTasks.add(index));
  }
  renderTasks();
});

document.getElementById('copyTasks').addEventListener('click', async () => {
  const selectedTasksList = Array.from(selectedTasks)
    .sort((a, b) => a - b)
    .map((index, serialNumber) => {
      const task = allTasks[index];
      return `${serialNumber + 1}. ${task.taskName} - ${task.taskId}`;
    });

  const formattedText = selectedTasksList.join('\n');

  try {
    await navigator.clipboard.writeText(formattedText);
    showStatus(
      `Copied ${selectedTasksList.length} task(s) to clipboard!`,
      'success'
    );

    // Show preview
    console.log('Copied to clipboard:\n', formattedText);
  } catch (error) {
    showStatus('Failed to copy to clipboard', 'error');
    console.error('Copy error:', error);
  }
});

function showStatus(message, type) {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;

  if (type === 'success') {
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }
}
