document.addEventListener('DOMContentLoaded', () => {
    const containers = document.querySelectorAll('.column');
    const form       = document.getElementById('task-form');
    const modal      = document.getElementById('task-modal');
    const btn        = document.getElementById('add-task');
    const closeBtn   = document.querySelector('.close');

    // Modal open/close
    btn.onclick = () => {
        modal.classList.add('open');
        document.getElementById('task-name').focus();
    };
    closeBtn.onclick  = () => modal.classList.remove('open');
    modal.onclick     = (e) => { if (e.target === modal) modal.classList.remove('open'); };

    // Mode buttons for timer
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (pause) return; // don't switch while running
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const select = document.getElementById('timer-select');
            select.value = btn.dataset.value;
            // Reset timer display
            timerSecond = 0;
            clearInterval(countdown);
            pause = false;
            document.getElementById('timer-icon').textContent = '▶';
            document.getElementById('start-timer').classList.remove('running');
            const times = { '1': '25:00', '2': '15:00', '3': '5:00' };
            document.getElementById('timer').textContent = times[btn.dataset.value];
        });
    });

    // Drag and drop
    containers.forEach(container => {
        container.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = getDragAfterElement(container, e.clientY);
            const draggable = document.querySelector('.dragging');
            if (!draggable) return;
            if (afterElement == null) {
                container.appendChild(draggable);
            } else {
                container.insertBefore(draggable, afterElement);
            }
        });
        container.addEventListener('drop', e => {
            handleDrop(e, container);
            updateCounts();
        });
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.card:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const name        = document.getElementById('task-name').value;
        const description = document.getElementById('task-description').value;
        const category    = document.getElementById('task-category').value;
        const datetime    = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
        crearTarjeta(name, description, category, datetime);
        modal.classList.remove('open');
        form.reset();
        updateCounts();
    });

    function crearTarjeta(name, description, category, datetime) {
        const card = document.createElement('div');
        card.className = 'card';
        card.draggable  = true;
        card.innerHTML = `
            <p id="algo">${name}</p>
            ${description ? `<p id="descripcion">${description}</p>` : ''}
            <small class="desc">${category}</small>
            <small class="desc"> · ${datetime}</small>
            <button id="cerrar" title="Eliminar">×</button>
        `;

        card.querySelector('#cerrar').onclick = () => {
            card.style.animation = 'none';
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            card.style.transition = 'opacity 0.15s, transform 0.15s';
            setTimeout(() => { card.remove(); updateCounts(); }, 150);
        };

        const porHacerColumn = document.querySelector('#crear');
        porHacerColumn.appendChild(card);
        inicializarDraggable(card);
    }

    function inicializarDraggable(card) {
        card.addEventListener('dragstart', () => card.classList.add('dragging'));
        card.addEventListener('dragend',   () => card.classList.remove('dragging'));
    }

    inicializarDraggables();
});

function inicializarDraggables() {
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('dragstart', () => card.classList.add('dragging'));
        card.addEventListener('dragend',   () => card.classList.remove('dragging'));
    });
}

function updateCounts() {
    // Update column card counts
    document.querySelectorAll('.column').forEach(col => {
        const cards = col.querySelectorAll('.card').length;
        const dot   = col.querySelector('.col-dot');
        if (!dot) return;
        const counter = col.querySelector('.col-count');
        if (counter) counter.textContent = cards;
    });
}

let countdown;
let pause       = false;
let timerSecond = 0;
let audio = new Audio('./audio/alarma.mp3');

function putoTimer() {
    const timerDisplay  = document.getElementById('timer');
    const timerDropdown = document.getElementById('timer-select');
    const timerIcon     = document.getElementById('timer-icon');
    const timerBtn      = document.getElementById('start-timer');
    let timeSelected    = parseInt(timerDropdown.value);

    audio.pause();
    audio.currentTime = 0;

    if (!pause && timerSecond === 0) {
        switch(timeSelected) {
            case 1: timerSecond = 25 * 60; break;
            case 2: timerSecond = 15 * 60; break;
            case 3: timerSecond =  5 * 60; break;
            default: timerSecond = 25 * 60;
        }
    }

    if (pause) {
        clearInterval(countdown);
        pause = false;
        timerIcon.textContent = '▶';
        timerBtn.classList.remove('running');
    } else {
        pause = true;
        timerIcon.textContent = '⏸';
        timerBtn.classList.add('running');
        countdown = setInterval(() => {
            timerSecond--;
            const minutes = Math.floor(timerSecond / 60);
            const seconds = timerSecond % 60;
            timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

            if (timerSecond <= 0) {
                clearInterval(countdown);
                pause = false;
                timerSecond = 0;
                timerDisplay.textContent = '¡Tiempo!';
                timerIcon.textContent = '▶';
                timerBtn.classList.remove('running');
                audio.play();
            }
        }, 1000);
    }
}

function handleDrop(event, container) {
    const draggable = document.querySelector('.dragging');
    if (!draggable) return;
    container.appendChild(draggable);

    if (container.getAttribute('value') === 'Hecho') {
        draggable.classList.add('done');
        draggable.classList.remove('toDo');
        draggable.draggable = false;
    } else if (container.getAttribute('value') === 'Pendiente') {
        draggable.classList.add('toDo');
        draggable.classList.remove('done');
        draggable.draggable = true;
    } else {
        draggable.classList.remove('done', 'toDo');
        draggable.draggable = true;
    }
}
