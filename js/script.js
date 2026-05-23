const todos = [];
const RENDER_EVENT = 'render-todo';
const SAVED_EVENT = 'saved-todo';
const storageKey = 'STORAGE-KEY';

function checkForStorage() {
    return typeof (Storage) !== 'undefined';
}

// 'DOMContentLoaded' = Menunggu hingga seluruh HTML selesai dimuat sebelum menjalankan kode di dalamnya. Ini adalah event yang dijalankan browser tepat saat dokumen HTML selesai diparse, tanpa menunggu aset lain seperti gambar atau stylesheet selesai dimuat.
document.addEventListener('DOMContentLoaded', function () {
    if (checkForStorage()) {
        if (localStorage.getItem(storageKey) !== null) {
            getDataFromStorage();
            document.dispatchEvent(new Event(RENDER_EVENT));
        }
    } else {
        alert('Browser yang anda gunakan tidak mendukung web storage!');
    }

    const submitForm = document.getElementById('form');
    submitForm.addEventListener('submit', function (event) {
        event.preventDefault();
        addTodo();
    });
});

function addTodo() {
    const textTodo = document.getElementById('title').value;
    const timestamp = document.getElementById('date').value;

    const generatedID = generateId();
    const todoObject = generateTodoObject(generatedID, textTodo, timestamp, false);
    todos.push(todoObject);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveDataToStorage();
}

function generateId() {
    return +new Date();
}

function generateTodoObject(id, task, timestamp, isCompleted) {
    return {
        id,
        task,
        timestamp,
        isCompleted
    }
}

// untuk membuat UI ToDoList
function makeTodo(todoObject) {
    const textTitle = document.createElement('h2');
    textTitle.innerText = todoObject.task;

    const textTimestamp = document.createElement('p');
    textTimestamp.innerText = todoObject.timestamp;

    const textContainer = document.createElement('div');
    textContainer.classList.add('inner');
    textContainer.append(textTitle, textTimestamp);

    const container = document.createElement('div');
    // classList disini untuk styling. class item dan shadow disini adalah class untuk styling dari pengaturan CSS.
    container.classList.add('item', 'shadow');
    container.append(textContainer);
    // ini untuk memberikan attribute id pada class item todo nya. dimana value dari id tersebut adalah todo-[nomor id]
    container.setAttribute('id', `todo-${todoObject.id}`);

    if (todoObject.isCompleted) {
        const undoButton = document.createElement('button');
        undoButton.classList.add('undo-button');
        undoButton.addEventListener('click', function () {
            undoTaskFromCompleted(todoObject.id);
        });

        const trashButton = document.createElement('button');
        trashButton.classList.add('trash-button');
        trashButton.addEventListener('click', function () {
            removeTaskFromCompleted(todoObject.id);
        });

        container.append(undoButton, trashButton);
    } else {
        const checkButton = document.createElement('button');
        checkButton.classList.add('check-button');

        checkButton.addEventListener('click', function () {
            addTaskToCompleted(todoObject.id);
        });

        container.append(checkButton);
    }

    return container;
}

// Untuk menyimpan data di localStorage
function saveDataToStorage() {
    if (checkForStorage()) {
        const parsed = JSON.stringify(todos);
        localStorage.setItem(storageKey, parsed);
        document.dispatchEvent(new Event(SAVED_EVENT));
    }
}

function getDataFromStorage() {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data !== null) {
        for (const todo of data) {
            todos.push(todo);
        }
    }
}

// pendengar event render untuk melakukan pemindahan rak barang (todo)
document.addEventListener(RENDER_EVENT, function () {
    const uncompletedTODOList = document.getElementById('todos');
    uncompletedTODOList.innerHTML = '';

    const completedTODOList = document.getElementById('completed-todos');
    completedTODOList.innerHTML = '';

    for (const todoItem of todos) {
        const todoElement = makeTodo(todoItem);
        if (!todoItem.isCompleted) {
            uncompletedTODOList.append(todoElement);
        } else {
            completedTODOList.append(todoElement);
        }
    }
});

// Data yang disimpan pada localStorage, ditampilkan melalui console
document.addEventListener(SAVED_EVENT, function() {
    console.log(localStorage.getItem(storageKey));
})


function addTaskToCompleted(todoId) {
    const todoTarget = findTodo(todoId);

    if (todoTarget == null) return;

    todoTarget.isCompleted = true;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveDataToStorage();
}

function findTodo(todoId) {
    for (const todoItem of todos) {
        if (todoItem.id === todoId) {
            return todoItem;
        }
    }
    return null;
}

function findTodoIndex(todoId) {
    for (const index in todos) {
        if (todos[index].id === todoId) {
            return index;
        }
    }

    return -1;
}

// pahami dari sini
// ini masih ada hubungannya, dia akan memanggil listener render 

function removeTaskFromCompleted(todoId) {
    const todoTarget = findTodoIndex(todoId);

    if (todoTarget === -1) return;

    // splice(posisi-index, jumlah yang dihapus, item-baru-ditambahkan-1, item-baru-ditambahkan-2, ...)
    todos.splice(todoTarget, 1);
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveDataToStorage();
}

function undoTaskFromCompleted(todoId) {
    const todoTarget = findTodo(todoId);

    if (todoTarget == null) return;

    todoTarget.isCompleted = false;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveDataToStorage();
}