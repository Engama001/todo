// app.js
// Created by Team Hamtop

class Todo {
  constructor(title, description, dueDate, priority) {
    this.title = title;
    this.description = description;
    this.dueDate = dueDate;
    this.priority = priority;
    this.completed = false;
    this.id = Date.now();
  }
}

class Project {
  constructor(name) {
    this.name = name;
    this.todos = [];
    this.id = Date.now();
  }

  addTodo(todo) {
    this.todos.push(todo);
  }

  deleteTodo(todoId) {
    this.todos = this.todos.filter(todo => todo.id !== todoId);
  }

  toggleTodoCompletion(todoId) {
    const todo = this.todos.find(t => t.id === todoId);
    if (todo) todo.completed = !todo.completed;
  }
}

const Storage = {
  saveProjects(projects) {
    localStorage.setItem('projects', JSON.stringify(projects));
  },

  loadProjects() {
    const projects = JSON.parse(localStorage.getItem('projects')) || [];
    return projects.map(p => {
      const project = new Project(p.name);
      project.id = p.id;
      project.todos = p.todos.map(t => {
        const todo = new Todo(t.title, t.description, t.dueDate, t.priority);
        todo.id = t.id;
        todo.completed = t.completed || false;
        return todo;
      });
      return project;
    });
  }
};

const UI = {
  projects: [],
  currentProject: null,

  init() {
    this.projects = Storage.loadProjects();
    if (this.projects.length === 0) {
      this.projects.push(new Project("Default"));
    }
    this.currentProject = this.projects[0];
    this.renderProjects();
    this.renderTodos();
    this.initEventListeners();
  },

  renderProjects() {
    const list = document.getElementById("project-list");
    list.innerHTML = "";
    this.projects.forEach(project => {
      const li = document.createElement("li");
      li.textContent = project.name;
      li.classList.toggle("active", project === this.currentProject);
      li.onclick = () => {
        this.currentProject = project;
        this.renderProjects();
        this.renderTodos();
      };
      list.appendChild(li);
    });
  },

  renderTodos() {
    document.getElementById("current-project").textContent = this.currentProject.name;
    const list = document.getElementById("todo-list");
    list.innerHTML = "";
    this.currentProject.todos.forEach(todo => {
      const card = document.createElement("div");
      card.classList.add("todo-card", `priority-${todo.priority}`);
      if (todo.completed) {
        card.classList.add("completed");
        card.style.opacity = '0.7';
      }

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = todo.completed;
      checkbox.classList.add("todo-checkbox");
      checkbox.addEventListener("change", () => {
        this.currentProject.toggleTodoCompletion(todo.id);
        this.saveAndRender();
      });

      const icon = document.createElement("span");
      icon.innerHTML = todo.completed ? '✅' : '📝';
      icon.style.fontSize = "1.5rem";
      icon.style.marginRight = "0.5rem";

      const title = document.createElement("h3");
      title.textContent = todo.title;
      if (todo.completed) {
        title.classList.add("strikethrough");
      }

      const date = document.createElement("p");
      date.textContent = todo.dueDate;

      const button = document.createElement("button");
      button.textContent = "Delete";
      button.classList.add("delete-btn");
      button.addEventListener("click", () => this.deleteTodo(todo.id));

      const header = document.createElement("div");
      header.style.display = "flex";
      header.style.alignItems = "center";
      header.appendChild(icon);
      header.appendChild(title);

      card.appendChild(checkbox);
      card.appendChild(header);
      card.appendChild(date);
      card.appendChild(button);
      list.appendChild(card);
    });
  },

  deleteTodo(id) {
    this.currentProject.deleteTodo(id);
    this.saveAndRender();
  },

  saveAndRender() {
    Storage.saveProjects(this.projects);
    this.renderTodos();
    this.renderProjects();
  },

  initEventListeners() {
    document.getElementById("add-todo").onclick = () => {
      document.getElementById("todo-modal").classList.remove("hidden");
    };

    document.getElementById("cancel-todo").onclick = () => {
      document.getElementById("todo-modal").classList.add("hidden");
    };

    document.getElementById("todo-form").onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById("todo-title").value.trim();
      const description = document.getElementById("todo-description").value.trim();
      const dueDate = document.getElementById("todo-dueDate").value;
      const priority = document.getElementById("todo-priority").value;

      if (!title || !dueDate) return alert("Please fill in required fields.");

      const todo = new Todo(title, description, dueDate, priority);
      this.currentProject.addTodo(todo);
      document.getElementById("todo-form").reset();
      document.getElementById("todo-modal").classList.add("hidden");
      this.saveAndRender();
    };

    document.getElementById("add-project").onclick = () => {
      const name = prompt("Project name:").trim();
      if (!name) return;
      if (this.projects.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        return alert("Project name already exists.");
      }
      const project = new Project(name);
      this.projects.push(project);
      this.currentProject = project;
      this.saveAndRender();
    };
  }
};

window.onload = () => UI.init();
