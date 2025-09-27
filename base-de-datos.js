
(() => {
  const STORAGE_ACTIVE = "tasks_active";
  const STORAGE_ARCHIVE = "tasks_archive";

 
  window.activeTasks = JSON.parse(localStorage.getItem(STORAGE_ACTIVE)) || [];
  window.archivedTasks = JSON.parse(localStorage.getItem(STORAGE_ARCHIVE)) || [];

  
  window.tasks = window.activeTasks;

  
  window.loadTasks = function() {
    window.activeTasks = JSON.parse(localStorage.getItem(STORAGE_ACTIVE)) || [];
    window.archivedTasks = JSON.parse(localStorage.getItem(STORAGE_ARCHIVE)) || [];
    window.tasks = window.activeTasks;
    return window.tasks;
  };

  
  window.saveTasks = function() {
    localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(window.activeTasks));
    localStorage.setItem(STORAGE_ARCHIVE, JSON.stringify(window.archivedTasks));
    window.tasks = window.activeTasks;
  };

  
  window.addTask = function(task) {
    window.activeTasks.push(task);
    window.saveTasks();
  };

 
  window.deleteTask = function(index) {
    const removed = window.activeTasks.splice(index, 1)[0];
    if (removed) {
      window.archivedTasks.push(removed);
    }
    window.saveTasks();
  };

  
  window.updateTask = function(index, updatedTask) {
    window.activeTasks[index] = updatedTask;
    window.saveTasks();
  };

 
  window.searchTasks = function(query) {
    query = (query || "").toLowerCase();
    const resultsActive = (window.activeTasks || []).filter(t =>
      String(t.title || "").toLowerCase().includes(query)
    );
    const resultsArchive = (window.archivedTasks || []).filter(t =>
      String(t.title || "").toLowerCase().includes(query)
    );
    return [...resultsActive, ...resultsArchive];
  };

 
  window.addEventListener("beforeunload", () => {
    if ((window.activeTasks || []).length > 0) {
      window.archivedTasks = (window.archivedTasks || []).concat(window.activeTasks);
      window.activeTasks = [];
      window.saveTasks();
    }
  });


  window.loadTasks();
})();
