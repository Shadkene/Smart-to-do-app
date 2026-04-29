class MaxHeap {
  constructor() {
    this.heap = [];
  }

  parent(i) {
    return Math.floor((i - 1) / 2);
  }

  left(i) {
    return i * 2 + 1;
  }

  right(i) {
    return i * 2 + 2;
  }

  swap(i, j) {
    let temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }

  insert(task) {
    this.heap.push(task);
    this.heapifyUp(this.heap.length - 1);
  }

  heapifyUp(index) {
    while (
      index > 0 &&
      this.heap[index].priority > this.heap[this.parent(index)].priority
    ) {
      this.swap(index, this.parent(index));
      index = this.parent(index);
    }
  }

  extractMax() {
    if (this.heap.length === 0) {
      return null;
    }

    if (this.heap.length === 1) {
      return this.heap.pop();
    }

    let max = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    return max;
  }

  heapifyDown(index) {
    let largest = index;
    let left = this.left(index);
    let right = this.right(index);

    if (
      left < this.heap.length &&
      this.heap[left].priority > this.heap[largest].priority
    ) {
      largest = left;
    }

    if (
      right < this.heap.length &&
      this.heap[right].priority > this.heap[largest].priority
    ) {
      largest = right;
    }

    if (largest !== index) {
      this.swap(index, largest);
      this.heapifyDown(largest);
    }
  }

  rebuildHeap() {
    for (let i = Math.floor(this.heap.length / 2) - 1; i >= 0; i--) {
      this.heapifyDown(i);
    }
  }

  getTasks() {
    let arr = [];
    for (let i = 0; i < this.heap.length; i++) {
      arr.push(this.heap[i]);
    }

    arr.sort(function(a, b) {
      return b.priority - a.priority;
    });

    return arr;
  }
}

let taskHeap = new MaxHeap();
let completedTasks = [];
let nextId = 1;

function saveData() {
  localStorage.setItem("pendingTasks", JSON.stringify(taskHeap.heap));
  localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
  localStorage.setItem("nextId", nextId);
}

function loadData() {
  let savedPending = localStorage.getItem("pendingTasks");
  let savedCompleted = localStorage.getItem("completedTasks");
  let savedNextId = localStorage.getItem("nextId");

  if (savedPending) {
    taskHeap.heap = JSON.parse(savedPending);
    taskHeap.rebuildHeap();
  }

  if (savedCompleted) {
    completedTasks = JSON.parse(savedCompleted);
  }

  if (savedNextId) {
    nextId = parseInt(savedNextId);
  }
}

function addTask() {
  let title = document.getElementById("title").value.trim();
  let priority = parseInt(document.getElementById("priority").value);
  let dueDate = document.getElementById("dueDate").value;
  let description = document.getElementById("description").value.trim();

  if (title === "" || isNaN(priority)) {
    alert("Please enter title and priority");
    return;
  }

  let task = {
    id: nextId,
    title: title,
    priority: priority,
    dueDate: dueDate,
    description: description
  };

  nextId++;
  taskHeap.insert(task);
  saveData();
  clearInputs();
  renderTasks();
}

function completeTopTask() {
  let task = taskHeap.extractMax();

  if (task === null) {
    alert("No tasks available");
    return;
  }

  completedTasks.push(task);
  saveData();
  alert("Completed task: " + task.title);
  renderTasks();
}

function deleteTask(id) {
  for (let i = 0; i < taskHeap.heap.length; i++) {
    if (taskHeap.heap[i].id === id) {
      taskHeap.heap.splice(i, 1);
      taskHeap.rebuildHeap();
      saveData();
      renderTasks();
      return;
    }
  }
}

function editTask(id) {
  for (let i = 0; i < taskHeap.heap.length; i++) {
    if (taskHeap.heap[i].id === id) {
      let newTitle = prompt("Enter new title:", taskHeap.heap[i].title);
      let newPriority = prompt("Enter new priority:", taskHeap.heap[i].priority);
      let newDueDate = prompt("Enter new due date (YYYY-MM-DD):", taskHeap.heap[i].dueDate);
      let newDescription = prompt("Enter new description:", taskHeap.heap[i].description);

      if (newTitle !== null && newTitle.trim() !== "") {
        taskHeap.heap[i].title = newTitle.trim();
      }

      if (newPriority !== null && !isNaN(parseInt(newPriority))) {
        taskHeap.heap[i].priority = parseInt(newPriority);
      }

      if (newDueDate !== null) {
        taskHeap.heap[i].dueDate = newDueDate;
      }

      if (newDescription !== null) {
        taskHeap.heap[i].description = newDescription.trim();
      }

      taskHeap.rebuildHeap();
      saveData();
      renderTasks();
      return;
    }
  }
}

function clearInputs() {
  document.getElementById("title").value = "";
  document.getElementById("priority").value = "";
  document.getElementById("dueDate").value = "";
  document.getElementById("description").value = "";
}

function renderTasks() {
  let taskList = document.getElementById("taskList");
  let completedList = document.getElementById("completedList");
  let tasks = taskHeap.getTasks();

  if (tasks.length === 0) {
    taskList.innerHTML = "<div class='empty'>No pending tasks</div>";
  } else {
    let html = "";

    for (let i = 0; i < tasks.length; i++) {
      html +=
        "<div class='task-card'>" +
          "<h3>" + tasks[i].title + "</h3>" +
          "<p><b>ID:</b> " + tasks[i].id + "</p>" +
          "<p><b>Priority:</b> " + tasks[i].priority + "</p>" +
          "<p><b>Due Date:</b> " + (tasks[i].dueDate || "Not set") + "</p>" +
          "<p><b>Description:</b> " + (tasks[i].description || "No description") + "</p>" +
          "<div class='task-buttons'>" +
            "<button class='edit-btn' onclick='editTask(" + tasks[i].id + ")'>Edit</button>" +
            "<button class='delete-btn' onclick='deleteTask(" + tasks[i].id + ")'>Delete</button>" +
          "</div>" +
        "</div>";
    }

    taskList.innerHTML = html;
  }

  if (completedTasks.length === 0) {
    completedList.innerHTML = "<div class='empty'>No completed tasks</div>";
  } else {
    let completedHtml = "";

    for (let i = 0; i < completedTasks.length; i++) {
      completedHtml +=
        "<div class='completed-card'>" +
          "<h3>" + completedTasks[i].title + "</h3>" +
          "<p><b>ID:</b> " + completedTasks[i].id + "</p>" +
          "<p><b>Priority:</b> " + completedTasks[i].priority + "</p>" +
          "<p><b>Due Date:</b> " + (completedTasks[i].dueDate || "Not set") + "</p>" +
          "<p><b>Description:</b> " + (completedTasks[i].description || "No description") + "</p>" +
        "</div>";
    }

    completedList.innerHTML = completedHtml;
  }
}

loadData();
renderTasks();