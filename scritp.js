
const STORAGE_ACTIVE = "tasks_active";
const STORAGE_ARCHIVE = "tasks_archive";


window.activeTasks = JSON.parse(localStorage.getItem(STORAGE_ACTIVE)) || [];
window.archivedTasks = JSON.parse(localStorage.getItem(STORAGE_ARCHIVE)) || [];


window.loadTasks = function () {
  window.activeTasks = JSON.parse(localStorage.getItem(STORAGE_ACTIVE)) || [];
  window.archivedTasks = JSON.parse(localStorage.getItem(STORAGE_ARCHIVE)) || [];
  return window.activeTasks;
};

window.saveTasks = function () {
  localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(window.activeTasks || []));
  localStorage.setItem(STORAGE_ARCHIVE, JSON.stringify(window.archivedTasks || []));
};


window.addTask = function (task) {
  window.activeTasks.push(task);
  window.saveTasks();
};

window.deleteTask = function (index) {
  const removed = (window.activeTasks || []).splice(index, 1)[0];
  if (removed) {
    window.archivedTasks = window.archivedTasks || [];
    window.archivedTasks.push(removed); 
  }
  window.saveTasks();
};

window.updateTask = function (index, updatedTask) {
  window.activeTasks[index] = updatedTask;
  window.saveTasks();
};


window.searchTasks = function (query) {
  query = (query || "").toLowerCase();
  const resultsActive = (window.activeTasks || []).filter(t =>
    String(t.title || "").toLowerCase().includes(query)
  );
  const resultsArchive = (window.archivedTasks || []).filter(t =>
    String(t.title || "").toLowerCase().includes(query)
  );
  return { resultsActive, resultsArchive };
};


window.addEventListener("beforeunload", () => {
  if ((window.activeTasks || []).length > 0) {
    window.archivedTasks = (window.archivedTasks || []).concat(window.activeTasks);
    window.activeTasks = [];
    window.saveTasks();
  }
});


window.loadTasks();


document.addEventListener("DOMContentLoaded", () => {
  
  const form = document.getElementById('taskForm');
  const titleInput = document.getElementById('title');
  const descInput = document.getElementById('description');
  const dateInput = document.getElementById('date');
  const priorityInput = document.getElementById('priority');

  const tasksListEl = document.getElementById('tasksList');
  const emptyState = document.getElementById('emptyState');

  const filterState = document.getElementById('filterState');
  const filterPriority = document.getElementById('filterPriority');
  const searchTask = document.getElementById('searchTask');


  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

 
  function addNewTask({ title, description, date, priority }) {
    const newTask = {
      id: generateId(),
      title: (title || "").trim(),
      description: (description || "").trim(),
      date: date || null,
      priority: priority || 'Media',
      state: 'Pendiente',
      createdAt: new Date().toISOString()
    };
    window.addTask(newTask);
    render();
  }

 
  function deleteTaskById(id) {
    if (!confirm('¿Eliminar (archivar) esta tarea?')) return;
    const idx = (window.activeTasks || []).findIndex(t => t.id === id);
    if (idx !== -1) {
      window.deleteTask(idx);
      render();
    }
  }

 
  function updateState(id, newState) {
    const idx = (window.activeTasks || []).findIndex(t => t.id === id);
    if (idx !== -1) {
      const updated = Object.assign({}, window.activeTasks[idx], { state: newState });
      window.updateTask(idx, updated);
      render();
    }
  }

 
  function render() {
    const tasks = window.activeTasks || [];
    const stateFilterVal = filterState?.value || 'Todas';
    const prioFilterVal = filterPriority?.value || 'Todas';
    const q = (searchTask?.value || '').toLowerCase();

    let visible = tasks.slice();

    if (stateFilterVal && stateFilterVal !== 'Todas') {
      visible = visible.filter(t => t.state === stateFilterVal);
    }
    if (prioFilterVal && prioFilterVal !== 'Todas') {
      visible = visible.filter(t => t.priority === prioFilterVal);
    }

   
    if (q) {
      visible = visible.filter(t => (t.title || '').toLowerCase().includes(q));
      if (visible.length === 0) {
       
        const archivedMatches = (window.archivedTasks || []).filter(t => (t.title || '').toLowerCase().includes(q));
        if (archivedMatches.length > 0) {
          
          visible = archivedMatches.map(t => Object.assign({}, t, { _archived: true }));
        }
      }
    }

   
    visible.sort((a, b) => {
      if (a.date && b.date) return new Date(a.date) - new Date(b.date);
      if (a.date && !b.date) return -1;
      if (!a.date && b.date) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  
    tasksListEl.innerHTML = '';
    if (!visible || visible.length === 0) {
      emptyState.style.display = 'block';
      return;
    } else {
      emptyState.style.display = 'none';
    }

    visible.forEach(task => {
      const item = document.createElement('div');
      item.className = 'task';

      const left = document.createElement('div');
      left.className = 'left ' + ((task.state || '').replace(/\s/g, '-'));

      const content = document.createElement('div');
      content.className = 'content';

      const h3 = document.createElement('h3');
      h3.textContent = task.title + (task._archived ? ' (Archivada)' : '');

      const p = document.createElement('p');
      p.textContent = task.description || '';

      const metaRow = document.createElement('div');
      metaRow.className = 'meta-row';

      const dateBadge = document.createElement('div');
      dateBadge.className = 'badge';
      dateBadge.textContent = task.date ? `📅 ${task.date}` : 'Sin fecha';

      const prio = document.createElement('div');
      prio.className = `badge prio-${task.priority}`;
      prio.textContent = task.priority;

      const stateSelect = document.createElement('select');
      stateSelect.className = 'state-select';
      ['Pendiente', 'En Proceso', 'Completada', 'Finalizada'].forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        if (s === task.state) opt.selected = true;
        stateSelect.appendChild(opt);
      });

      stateSelect.addEventListener('change', e => {
        if (task._archived) {
          alert('Esta tarea está archivada. No puede modificarse desde aquí.');
          render();
          return;
        }
        updateState(task.id, e.target.value);
      });

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const btnDelete = document.createElement('button');
      btnDelete.className = 'icon-btn';
      btnDelete.innerHTML = '🗑️';
      btnDelete.title = task._archived ? 'Eliminar permanentemente' : 'Archivar';
      btnDelete.addEventListener('click', () => {
        if (task._archived) {
          if (!confirm('Eliminar permanentemente esta tarea archivada?')) return;
          const idxA = (window.archivedTasks || []).findIndex(t => t.id === task.id);
          if (idxA !== -1) {
            window.archivedTasks.splice(idxA, 1);
            window.saveTasks();
            render();
          }
        } else {
          deleteTaskById(task.id);
        }
      });

      if (task._archived) stateSelect.disabled = true;

      actions.appendChild(stateSelect);
      actions.appendChild(btnDelete);

      metaRow.appendChild(dateBadge);
      metaRow.appendChild(prio);
      metaRow.appendChild(actions);

      content.appendChild(h3);
      content.appendChild(p);
      content.appendChild(metaRow);

      item.appendChild(left);
      item.appendChild(content);

      tasksListEl.appendChild(item);
    });
  }

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const title = (titleInput?.value || '').trim();
      if (!title) {
        alert('El título es obligatorio.');
        return;
      }
      addNewTask({
        title: title,
        description: descInput?.value || '',
        date: dateInput?.value || null,
        priority: priorityInput?.value || 'Media'
      });
      form.reset();
    });
  } else {
    console.error('No se encontró el formulario #taskForm en el DOM.');
  }

  
  filterState?.addEventListener('change', render);
  filterPriority?.addEventListener('change', render);
  searchTask?.addEventListener('input', render);

 
  render();
});
