// App Configuration
const CONFIG = {
    // Credenciales de Supabase (opcional — deja vacío para modo offline local)
    SUPABASE_URL: "", 
    SUPABASE_ANON_KEY: "",
    EDGE_FUNCTION_URL: "",

    // ★ TU API KEY DE GROQ — pégala aquí después de obtenerla en console.groq.com
    // Groq es más rápido y tiene límites más generosos en la versión gratuita
    GROQ_API_KEY: "",

    // ★ TU API KEY DE GEMINI — pégala aquí después de obtenerla en aistudio.google.com
    GEMINI_API_KEY: "",

    // ★ ELIGE QUÉ API USAR: 'groq' o 'gemini'
    AI_PROVIDER: "groq"
};

// Global state variables
let state = {
    deviceId: '',
    theme: 'cold', // 'cold' | 'warm'
    activeScreen: 'scr-01',
    isOnline: navigator.onLine,
    activeGoal: null,
    tasks: [],
    wellbeingToday: null,
    chatMessages: [],
    emotionSelected: '',
    physicalSelected: ''
};

// Added UI navigation for new screens
function navigateTo(screenId) {
    state.activeScreen = screenId;
    renderScreen();
    // Update active menu highlight if needed
}

// Render function (simplified for demo)
function renderScreen() {
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    const active = document.getElementById(state.activeScreen);
    if (active) active.style.display = 'block';
    // Load data for each screen
    if (state.activeScreen === 'scr-05') loadTasks();
    if (state.activeScreen === 'scr-06') renderCalendar(state.calendarMonth, state.calendarYear);
    if (state.activeScreen === 'scr-09') renderSchedule();
}

// ----------------------------------------------------
// TASK MANAGEMENT (Screen SCR-05)
// ----------------------------------------------------
state.tasks = [];
state.taskFilter = 'all'; // all | pending | completed

function loadTasks() {
    if (supabaseClient) {
        // TODO: fetch from Supabase table 'tasks'
    }
    const stored = localStorage.getItem('mentor_tasks');
    state.tasks = stored ? JSON.parse(stored) : [];
    displayTaskList();
}

function saveTasks() {
    localStorage.setItem('mentor_tasks', JSON.stringify(state.tasks));
    if (supabaseClient) {
        // TODO: sync with Supabase
    }
}

function addTask(title, description = '') {
    const newTask = {
        id: DB.generateUUID(),
        title,
        description,
        completed: false,
        created_at: new Date().toISOString()
    };
    state.tasks.push(newTask);
    saveTasks();
    displayTaskList();
}

function toggleTaskDone(id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        displayTaskList();
    }
}

function setTaskFilter(filter) {
    state.taskFilter = filter;
    displayTaskList();
}

function displayTaskList() {
    const listEl = document.getElementById('task-list');
    if (!listEl) return;
    listEl.innerHTML = '';
    const filtered = state.tasks.filter(t => {
        if (state.taskFilter === 'all') return true;
        if (state.taskFilter === 'pending') return !t.completed;
        if (state.taskFilter === 'completed') return t.completed;
    });
    filtered.forEach(t => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTaskDone('${t.id}')" />
            <span class="${t.completed ? 'completed' : ''}">${t.title}</span>
        `;
        listEl.appendChild(li);
    });
}

// ----------------------------------------------------
// COMPACT CALENDAR WITH NOTES (Screen SCR-06)
// ----------------------------------------------------
state.calendarMonth = (new Date()).getMonth(); // 0-indexed
state.calendarYear = (new Date()).getFullYear();
state.calendarNotes = {};

function renderCalendar(month, year) {
    const calendarEl = document.getElementById('calendar-grid');
    if (!calendarEl) return;
    // Clear previous
    calendarEl.innerHTML = '';
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Create blank cells before first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-cell empty';
        calendarEl.appendChild(empty);
    }
    // Populate days
    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-cell day';
        cell.dataset.date = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cell.innerHTML = `<span class="date-num">${d}</span>`;
        // Load note if exists
        const note = state.calendarNotes[cell.dataset.date];
        if (note) {
            const indicator = document.createElement('span');
            indicator.className = 'note-indicator';
            indicator.style.backgroundColor = note.urgencyColor || '#888';
            cell.appendChild(indicator);
        }
        cell.onclick = () => openNoteModal(cell.dataset.date);
        calendarEl.appendChild(cell);
    }
    // Update month/year display
    document.getElementById('calendar-month-label').textContent = `${year} - ${month + 1}`;
}

function loadCalendarNotes() {
    const stored = localStorage.getItem('mentor_calendar_notes');
    state.calendarNotes = stored ? JSON.parse(stored) : {};
}

function saveCalendarNotes() {
    localStorage.setItem('mentor_calendar_notes', JSON.stringify(state.calendarNotes));
    if (supabaseClient) {
        // TODO: sync with Supabase table 'calendar_notes'
    }
}

function openNoteModal(dateStr) {
    const modal = document.getElementById('note-modal');
    modal.style.display = 'block';
    document.getElementById('note-date').textContent = dateStr;
    const note = state.calendarNotes[dateStr] || { text: '', urgencyColor: '#888' };
    document.getElementById('note-text').value = note.text;
    document.getElementById('note-color').value = note.urgencyColor;
    // Save handler
    document.getElementById('save-note-btn').onclick = () => {
        const text = document.getElementById('note-text').value;
        const color = document.getElementById('note-color').value;
        if (text.trim() === '' && color === '#888') {
            delete state.calendarNotes[dateStr];
        } else {
            state.calendarNotes[dateStr] = { text, urgencyColor: color };
        }
        saveCalendarNotes();
        renderCalendar(state.calendarMonth, state.calendarYear);
        modal.style.display = 'none';
    };
    document.getElementById('close-note-modal').onclick = () => { modal.style.display = 'none'; };
}

function prevMonth() { state.calendarMonth--; if (state.calendarMonth < 0) { state.calendarMonth = 11; state.calendarYear--; } renderCalendar(state.calendarMonth, state.calendarYear); }
function nextMonth() { state.calendarMonth++; if (state.calendarMonth > 11) { state.calendarMonth = 0; state.calendarYear++; } renderCalendar(state.calendarMonth, state.calendarYear); }

// ----------------------------------------------------
// USER SCHEDULE (Screen SCR-09)
// ----------------------------------------------------
state.scheduleEntries = [];

function loadSchedule() {
    const stored = localStorage.getItem('mentor_schedule');
    state.scheduleEntries = stored ? JSON.parse(stored) : [];
    renderSchedule();
}

function saveSchedule() {
    localStorage.setItem('mentor_schedule', JSON.stringify(state.scheduleEntries));
    if (supabaseClient) {
        // TODO: sync with Supabase table 'schedule_entries'
    }
}

function addScheduleEntry(day, startHour, endHour, title, color) {
    const entry = {
        id: DB.generateUUID(),
        day, // 0=Sun .. 6=Sat
        startHour, // integer 0-23
        endHour,
        title,
        color
    };
    state.scheduleEntries.push(entry);
    saveSchedule();
    renderSchedule();
}

function renderSchedule() {
    const grid = document.getElementById('schedule-grid');
    if (!grid) return;
    // Clear grid
    grid.innerHTML = '';
    // Create 7 columns (days) and rows (hours 7-20)
    for (let h = 7; h <= 20; h++) {
        const row = document.createElement('div');
        row.className = 'schedule-row';
        row.dataset.hour = h;
        for (let d = 0; d < 7; d++) {
            const cell = document.createElement('div');
            cell.className = 'schedule-cell';
            cell.dataset.day = d;
            cell.dataset.hour = h;
            // Check if any entry occupies this slot
            state.scheduleEntries.forEach(e => {
                if (e.day === d && h >= e.startHour && h < e.endHour) {
                    const block = document.createElement('div');
                    block.className = 'schedule-block';
                    block.style.backgroundColor = e.color || '#6c5ce7';
                    block.textContent = e.title;
                    cell.appendChild(block);
                }
            });
            row.appendChild(cell);
        }
        grid.appendChild(row);
    }
}

function openScheduleModal() {
    const modal = document.getElementById('schedule-modal');
    modal.style.display = 'block';
    document.getElementById('save-schedule-btn').onclick = () => {
        const day = parseInt(document.getElementById('schedule-day').value);
        const start = parseInt(document.getElementById('schedule-start').value);
        const end = parseInt(document.getElementById('schedule-end').value);
        const title = document.getElementById('schedule-title').value;
        const color = document.getElementById('schedule-color').value;
        addScheduleEntry(day, start, end, title, color);
        modal.style.display = 'none';
    };
    document.getElementById('close-schedule-modal').onclick = () => { modal.style.display = 'none'; };
}

// ----------------------------------------------------
// DASHBOARD V2: DESARROLLO INTEGRAL GAMIFICADO
// ----------------------------------------------------

let radarChart = null;

async function renderDashboardV2() {
    // GAMIFICATION SIDEBAR
    const stats = await DB.getGamificationStats();
    const gVal = document.getElementById('global-progress-val');
    if (gVal) gVal.textContent = `${stats.progress}%`;
    const gBar = document.querySelector('.progress-bar-fill');
    if (gBar) gBar.style.width = `${stats.progress}%`;
    const streakCnt = document.querySelector('.streak-count');
    if (streakCnt) streakCnt.textContent = `${stats.streak} días 🔥`;
    const uLevel = document.querySelector('.user-level');
    if (uLevel) uLevel.innerHTML = `<span class="status-dot"></span> Nivel ${stats.level}: ${stats.levelTitle}`;

    // 1. Mini Weekly Calendar (Mon-Fri blocks)
    const calendarGrid = document.getElementById('mini-calendar-grid');
    if (calendarGrid) {
        const sched = await DB.getScheduleActivities();
        const days = [1, 2, 3, 4, 5]; // Mon to Fri
        let calHTML = '';
        days.forEach(dayIndex => {
            const dayActs = sched.filter(a => parseInt(a.day_of_week) === dayIndex);
            calHTML += `<div class="week-col text-center">`;
            if (dayActs.length === 0) {
                calHTML += `<p class="libre-state">Libre</p>`;
            } else {
                dayActs.slice(0, 3).forEach(act => {
                    let cl = 'block-blue';
                    if (act.type === 'wellbeing') cl = 'block-green';
                    if (act.type === 'leisure') cl = 'block-orange';
                    const startText = act.start_time || '10:00';
                    const endText = act.end_time || '12:00';
                    calHTML += `
                    <div class="mini-block ${cl} text-left">
                        <h4 style="margin:0 0 4px 0; font-size:0.8rem;">${escapeHTML(act.title)}</h4>
                        <p style="margin:0; font-size:0.7rem; opacity:0.8;">${startText} - ${endText}</p>
                    </div>`;
                });
            }
            calHTML += `</div>`;
        });
        calendarGrid.innerHTML = calHTML;
    }

    // 2. Aspiraciones Activas (Metas)
    const goalsList = document.getElementById('mini-goals-list');
    if (goalsList) {
        const goal = await DB.getActiveGoal();
        if (goal) {
            const pct = Math.min(100, (goal.current_amount / goal.target_amount) * 100).toFixed(0);
            goalsList.innerHTML = `
                <div class="mini-goal-item">
                    <input type="checkbox" ${pct >= 100 ? 'checked' : ''}>
                    <div class="goal-info">
                        <div class="goal-title-mini">${escapeHTML(goal.title)} (${pct}% progreso)</div>
                        <div class="goal-xp">⭐ +200 XP al completar!</div>
                    </div>
                </div>
            `;
        } else {
            goalsList.innerHTML = `<p style="font-size:0.85rem;color:#718096;text-align:center;">No tienes metas activas. Haz clic para crear una.</p>`;
        }
    }

    // 3. Balance: Academia vs. Bienestar (Chart.js Radar)
    const ctx = document.getElementById('balanceRadarChart');
    if (ctx) {
        const history = await DB.getWellbeingHistory(7);
        let aca = 50, ment = 50, fis = 50, soc = 50, des = 50;
        
        if (history.length > 0) {
            let totalAca = 0, totalMent = 0, totalFis = 0;
            history.forEach(h => {
                const emScore = h.emotion === 'excited' ? 100 : h.emotion === 'happy' ? 80 : h.emotion === 'neutral' ? 50 : 30;
                totalMent += emScore;
                totalFis += h.physical_state === 'active' ? 90 : 40;
                totalAca += 70; // Approximation based on login/use
            });
            ment = totalMent / history.length;
            fis = totalFis / history.length;
            aca = totalAca / history.length;
        }

        if (radarChart) radarChart.destroy();
        radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Académico', 'Mental', 'Físico', 'Social', 'Descanso'],
                datasets: [{
                    label: 'Mi Balance',
                    data: [aca, ment, fis, soc, des],
                    fill: true,
                    backgroundColor: 'rgba(31, 78, 91, 0.2)',
                    borderColor: 'rgba(31, 78, 91, 1)',
                    pointBackgroundColor: '#92DCE5',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgba(31, 78, 91, 1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: 'rgba(0, 0, 0, 0.05)' },
                        grid: { color: 'rgba(0, 0, 0, 0.05)' },
                        pointLabels: { font: { family: "'Outfit', sans-serif", size: 10 }, color: '#718096' },
                        ticks: { display: false, min: 0, max: 100 }
                    }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    // 4. Tu Bitácora de Vida (Mini Journal)
    const journalList = document.getElementById('mini-journal-list');
    if (journalList) {
        const history = await DB.getWellbeingHistory(4); // get up to 4
        if (history.length > 0) {
            let jHTML = '';
            const emotionEmojis = { sad: '😢', worried: '😕', neutral: '😐', happy: '🙂', excited: '😄' };
            history.forEach(h => {
                const text = h.notes ? escapeHTML(h.notes).substring(0, 45) + '...' : 'Día registrado';
                const emoji = emotionEmojis[h.emotion] || '😐';
                jHTML += `
                    <div class="journal-summary-item">
                        <span>${text}</span>
                        <span>${emoji}</span>
                    </div>
                `;
            });
            journalList.innerHTML = jHTML;
        } else {
            journalList.innerHTML = `<p style="font-size:0.85rem;color:#718096;text-align:center;">Tu bitácora está vacía.</p>`;
        }
    }
}

// Initialize on load
window.addEventListener('load', () => {
    checkOnboarding();
    loadCalendarNotes();
    renderCalendar(state.calendarMonth, state.calendarYear);
    loadTasks();
    loadSchedule();
    renderScreen();
    // Render the new Dashboard V2
    if (state.activeScreen === 'scr-01') {
        renderDashboardV2();
    }
});

function checkOnboarding() {
    const userName = localStorage.getItem('mentor_user_name');
    if (!userName) {
        const modal = document.getElementById('onboarding-modal');
        if (modal) modal.style.display = 'flex';
        document.getElementById('onboarding-submit-btn')?.addEventListener('click', () => {
            const name = document.getElementById('onboarding-name-input').value.trim();
            if (name) {
                localStorage.setItem('mentor_user_name', name);
                document.getElementById('onboarding-modal').style.display = 'none';
                updateUserNameDisplay(name);
            }
        });
    } else {
        updateUserNameDisplay(userName);
    }
}

function updateUserNameDisplay(name) {
    const userEl = document.getElementById('user-greeting-name');
    if (userEl) userEl.textContent = name;
    const botEl = document.getElementById('bot-greeting-name');
    if (botEl) botEl.textContent = name;
}

// state removed from here

// Supabase client instance (remains null if config is empty)
let supabaseClient = null;

// Initialize Supabase if credentials are provided
function initSupabase() {
    if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY) {
        try {
            supabaseClient = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
            console.log("Supabase inicializado correctamente.");
        } catch (e) {
            console.error("Error al inicializar Supabase:", e);
        }
    } else {
        console.log("Modo Local Storage activo (credenciales de Supabase vacías).");
    }
}

// ----------------------------------------------------
// DATABASE & STORAGE LAYER (Dual-Mode: Supabase / LocalStorage)
// ----------------------------------------------------
const DB = {
    // Generate UUID locally for device_id
    generateUUID() {
        return 'dev_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    },

    // Initialize Device ID
    initDevice() {
        let storedId = localStorage.getItem('mentor_360_device_id');
        if (!storedId) {
            storedId = this.generateUUID();
            localStorage.setItem('mentor_360_device_id', storedId);
        }
        state.deviceId = storedId;
    },

    // Core read operations
    async getTasks() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('tasks')
                .select('*')
                .eq('device_id', state.deviceId)
                .eq('completed', false)
                .order('created_at', { ascending: false });
            if (!error) return data;
            console.error("Error leyendo tareas de Supabase, usando local:", error);
        }
        
        // LocalStorage Fallback
        const localTasks = JSON.parse(localStorage.getItem('mentor_tasks') || '[]');
        return localTasks.filter(t => t.device_id === state.deviceId && !t.completed);
    },

    async addTask(title, tag, dueDate = null, taskType = 'task') {
        const newTask = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            title,
            tag,
            due_date: dueDate,
            task_type: taskType, // 'task' o 'exam'
            completed: false,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('tasks')
                .insert([newTask])
                .select();
            if (!error) return data[0];
            console.error("Error insertando tarea en Supabase, guardando local:", error);
        }

        // LocalStorage fallback
        const localTasks = JSON.parse(localStorage.getItem('mentor_tasks') || '[]');
        localTasks.push(newTask);
        localStorage.setItem('mentor_tasks', JSON.stringify(localTasks));

        // Queue sync if offline
        if (!supabaseClient) this.queueSync('tasks', newTask);

        return newTask;
    },

    async getTasksByDate(dateStr) {
        const allTasks = await this.getTasks();
        return allTasks.filter(t => {
            if (!t.due_date) return false;
            const taskDate = new Date(t.due_date).toISOString().split('T')[0];
            return taskDate === dateStr && !t.completed;
        });
    },

    async getAllTasksWithDates() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('tasks')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('due_date', { ascending: true });
            if (!error) return data;
            console.error("Error leyendo tareas con fechas de Supabase, usando local:", error);
        }

        const localTasks = JSON.parse(localStorage.getItem('mentor_tasks') || '[]');
        return localTasks.filter(t => t.device_id === state.deviceId && !t.completed);
    },

    async getAllTasks(includeCompleted = true) {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('tasks')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('created_at', { ascending: false });
            if (!error) return data;
            console.error("Error leyendo todas las tareas de Supabase, usando local:", error);
        }

        const localTasks = JSON.parse(localStorage.getItem('mentor_tasks') || '[]');
        const filtered = localTasks.filter(t => t.device_id === state.deviceId);
        if (!includeCompleted) {
            return filtered.filter(t => !t.completed);
        }
        return filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    async completeTask(id) {
        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('tasks')
                .update({ completed: true })
                .eq('id', id);
            if (!error) return true;
            console.error("Error completando tarea en Supabase, localizando:", error);
        }

        // LocalStorage fallback
        const localTasks = JSON.parse(localStorage.getItem('mentor_tasks') || '[]');
        const taskIndex = localTasks.findIndex(t => t.id === id);
        if (taskIndex !== -1) {
            localTasks[taskIndex].completed = true;
            localStorage.setItem('mentor_tasks', JSON.stringify(localTasks));
            this.queueSync('complete_task', { id });
            return true;
        }
        return false;
    },

    async getWellbeingToday() {
        const todayDateStr = new Date().toISOString().split('T')[0];
        
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('wellbeing_records')
                .select('*')
                .eq('device_id', state.deviceId)
                .gte('created_at', todayDateStr + 'T00:00:00Z')
                .order('created_at', { ascending: false });
            if (!error && data.length > 0) return data[0];
        }

        // LocalStorage fallback
        const localRecords = JSON.parse(localStorage.getItem('mentor_wellbeing') || '[]');
        return localRecords.find(r => r.device_id === state.deviceId && r.created_at.startsWith(todayDateStr)) || null;
    },

    async addWellbeing(emotion, physicalState, mentalNotes = '') {
        const newRecord = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            emotion,
            physical_state: physicalState,
            mental_notes: mentalNotes,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('wellbeing_records')
                .insert([newRecord])
                .select();
            if (!error) return data[0];
            console.error("Error guardando bienestar en Supabase:", error);
        }

        const localRecords = JSON.parse(localStorage.getItem('mentor_wellbeing') || '[]');
        localRecords.push(newRecord);
        localStorage.setItem('mentor_wellbeing', JSON.stringify(localRecords));

        if (!supabaseClient) this.queueSync('wellbeing', newRecord);
        return newRecord;
    },

    async getWellbeingHistory(days = 7) {
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - days);

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('wellbeing_records')
                .select('*')
                .eq('device_id', state.deviceId)
                .gte('created_at', startDate.toISOString())
                .order('created_at', { ascending: false });
            if (!error) return data;
            console.error("Error leyendo historial de bienestar de Supabase, usando local:", error);
        }

        const localRecords = JSON.parse(localStorage.getItem('mentor_wellbeing') || '[]');
        return localRecords
            .filter(r => r.device_id === state.deviceId && new Date(r.created_at) >= startDate)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    async addBirthday(name, month, day) {
        const newBirthday = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            name,
            month,
            day,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('birthdays')
                .insert([newBirthday])
                .select();
            if (!error) return data[0];
            console.error("Error insertando cumpleaños en Supabase, guardando local:", error);
        }

        const localBirthdays = JSON.parse(localStorage.getItem('mentor_birthdays') || '[]');
        localBirthdays.push(newBirthday);
        localStorage.setItem('mentor_birthdays', JSON.stringify(localBirthdays));

        return newBirthday;
    },

    async getBirthdays() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('birthdays')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('month', { ascending: true });
            if (!error) return data;
            console.error("Error leyendo cumpleaños de Supabase, usando local:", error);
        }

        const localBirthdays = JSON.parse(localStorage.getItem('mentor_birthdays') || '[]');
        return localBirthdays.filter(b => b.device_id === state.deviceId);
    },

    async deleteBirthday(id) {
        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('birthdays')
                .delete()
                .eq('id', id);
            if (!error) return true;
            console.error("Error eliminando cumpleaños de Supabase, usando local:", error);
        }

        const localBirthdays = JSON.parse(localStorage.getItem('mentor_birthdays') || '[]');
        const filtered = localBirthdays.filter(b => b.id !== id);
        localStorage.setItem('mentor_birthdays', JSON.stringify(filtered));
        return true;
    },

    async saveDailyJournal(journalText) {
        const today = new Date().toISOString().split('T')[0];
        const journalData = {
            device_id: state.deviceId,
            date: today,
            journal: journalText,
            updated_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('daily_journals')
                .upsert(journalData, { onConflict: 'device_id,date' })
                .select();
            if (!error) return data[0];
            console.error("Error guardando diario en Supabase, usando local:", error);
        }

        const localJournals = JSON.parse(localStorage.getItem('mentor_journals') || '[]');
        const existingIndex = localJournals.findIndex(j => j.device_id === state.deviceId && j.date === today);
        if (existingIndex >= 0) {
            localJournals[existingIndex] = journalData;
        } else {
            localJournals.push(journalData);
        }
        localStorage.setItem('mentor_journals', JSON.stringify(localJournals));

        return journalData;
    },

    async getDailyJournal(date = null) {
        const targetDate = date || new Date().toISOString().split('T')[0];

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('daily_journals')
                .select('*')
                .eq('device_id', state.deviceId)
                .eq('date', targetDate)
                .limit(1);
            if (!error && data.length > 0) return data[0];
        }

        const localJournals = JSON.parse(localStorage.getItem('mentor_journals') || '[]');
        return localJournals.find(j => j.device_id === state.deviceId && j.date === targetDate) || null;
    },

    async saveAdditionalNotes(notes) {
        const today = new Date().toISOString().split('T')[0];
        const notesData = {
            device_id: state.deviceId,
            date: today,
            notes,
            updated_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('additional_notes')
                .upsert(notesData, { onConflict: 'device_id,date' })
                .select();
            if (!error) return data[0];
            console.error("Error guardando notas en Supabase, usando local:", error);
        }

        const localNotes = JSON.parse(localStorage.getItem('mentor_additional_notes') || '[]');
        const existingIndex = localNotes.findIndex(n => n.device_id === state.deviceId && n.date === today);
        if (existingIndex >= 0) {
            localNotes[existingIndex] = notesData;
        } else {
            localNotes.push(notesData);
        }
        localStorage.setItem('mentor_additional_notes', JSON.stringify(localNotes));

        return notesData;
    },

    async getAdditionalNotes(date = null) {
        const targetDate = date || new Date().toISOString().split('T')[0];

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('additional_notes')
                .select('*')
                .eq('device_id', state.deviceId)
                .eq('date', targetDate)
                .limit(1);
            if (!error && data.length > 0) return data[0];
        }

        const localNotes = JSON.parse(localStorage.getItem('mentor_additional_notes') || '[]');
        return localNotes.find(n => n.device_id === state.deviceId && n.date === targetDate) || null;
    },

    async addLifeGoal(title, description, targetDate = null) {
        const newLifeGoal = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            title,
            description,
            target_date: targetDate,
            progress: 0,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('life_goals')
                .insert([newLifeGoal])
                .select();
            if (!error) return data[0];
            console.error("Error insertando meta de vida en Supabase, guardando local:", error);
        }

        const localLifeGoals = JSON.parse(localStorage.getItem('mentor_life_goals') || '[]');
        localLifeGoals.push(newLifeGoal);
        localStorage.setItem('mentor_life_goals', JSON.stringify(localLifeGoals));

        return newLifeGoal;
    },

    async getLifeGoals() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('life_goals')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('created_at', { ascending: false });
            if (!error) return data;
            console.error("Error leyendo metas de vida de Supabase, usando local:", error);
        }

        const localLifeGoals = JSON.parse(localStorage.getItem('mentor_life_goals') || '[]');
        return localLifeGoals.filter(g => g.device_id === state.deviceId);
    },

    async updateLifeGoalProgress(id, progress) {
        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('life_goals')
                .update({ progress })
                .eq('id', id);
            if (!error) return true;
            console.error("Error actualizando progreso de meta de vida en Supabase, usando local:", error);
        }

        const localLifeGoals = JSON.parse(localStorage.getItem('mentor_life_goals') || '[]');
        const goalIndex = localLifeGoals.findIndex(g => g.id === id);
        if (goalIndex >= 0) {
            localLifeGoals[goalIndex].progress = progress;
            localStorage.setItem('mentor_life_goals', JSON.stringify(localLifeGoals));
            return true;
        }
        return false;
    },

    async deleteLifeGoal(id) {
        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('life_goals')
                .delete()
                .eq('id', id);
            if (!error) return true;
            console.error("Error eliminando meta de vida de Supabase, usando local:", error);
        }

        const localLifeGoals = JSON.parse(localStorage.getItem('mentor_life_goals') || '[]');
        const filtered = localLifeGoals.filter(g => g.id !== id);
        localStorage.setItem('mentor_life_goals', JSON.stringify(filtered));
        return true;
    },

    async addScheduleActivity(name, day, startTime, endTime, color) {
        const newActivity = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            name,
            day,
            start_time: startTime,
            end_time: endTime,
            color,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('schedule_activities')
                .insert([newActivity])
                .select();
            if (!error) return data[0];
            console.error("Error insertando actividad de horario en Supabase, guardando local:", error);
        }

        const localActivities = JSON.parse(localStorage.getItem('mentor_schedule_activities') || '[]');
        localActivities.push(newActivity);
        localStorage.setItem('mentor_schedule_activities', JSON.stringify(localActivities));

        return newActivity;
    },

    async getScheduleActivities() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('schedule_activities')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('day', { ascending: true });
            if (!error) return data;
            console.error("Error leyendo actividades de horario de Supabase, usando local:", error);
        }

        const localActivities = JSON.parse(localStorage.getItem('mentor_schedule_activities') || '[]');
        return localActivities.filter(a => a.device_id === state.deviceId);
    },

    async deleteScheduleActivity(id) {
        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('schedule_activities')
                .delete()
                .eq('id', id);
            if (!error) return true;
            console.error("Error eliminando actividad de horario de Supabase, usando local:", error);
        }

        const localActivities = JSON.parse(localStorage.getItem('mentor_schedule_activities') || '[]');
        const filtered = localActivities.filter(a => a.id !== id);
        localStorage.setItem('mentor_schedule_activities', JSON.stringify(filtered));
        return true;
    },

    async getActiveGoal() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('goals')
                .select('*')
                .eq('device_id', state.deviceId)
                .eq('active', true)
                .limit(1);
            if (!error && data.length > 0) return data[0];
        }

        // LocalStorage fallback
        const localGoals = JSON.parse(localStorage.getItem('mentor_goals') || '[]');
        return localGoals.find(g => g.device_id === state.deviceId && g.active) || null;
    },

    async getGamificationStats() {
        // Calculate Streak based on wellbeing history
        const records = await this.getWellbeingHistory(30); // up to 30 days
        let streak = 0;
        let d = new Date();
        d.setHours(0,0,0,0);
        let foundToday = false;
        
        // Count consecutive days backward
        const datesMap = new Set(records.map(r => new Date(r.created_at).toDateString()));
        
        if (datesMap.has(d.toDateString())) {
            foundToday = true;
            streak++;
        }
        
        let checkDate = new Date(d);
        checkDate.setDate(checkDate.getDate() - 1);
        
        while(datesMap.has(checkDate.toDateString())) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }

        // Global Progress (XP system base)
        const allTasks = await this.getAllTasks(true); // get completed and pending
        const completedTasks = allTasks.filter(t => t.completed).length;
        const totalTasks = allTasks.length || 1;
        
        let progress = Math.min(100, Math.floor((completedTasks / totalTasks) * 100));
        let xp = completedTasks * 100;
        
        const goal = await this.getActiveGoal();
        if (goal) {
            const goalPct = (goal.current_amount / goal.target_amount) * 100;
            progress = Math.min(100, Math.floor((progress + goalPct) / 2));
            xp += Math.floor(goal.current_amount);
        }

        // Level calculation
        let level = 1;
        let levelTitle = "Principiante";
        if (xp > 500) { level = 5; levelTitle = "Aprendiz"; }
        if (xp > 1500) { level = 12; levelTitle = "Aprendiz Equilibrado"; }
        if (xp > 3000) { level = 20; levelTitle = "Guerrero Disciplinado"; }
        if (xp > 5000) { level = 30; levelTitle = "Maestro del Tiempo"; }

        return { streak, progress, xp, level, levelTitle };
    },

    async saveGoal(title, targetAmount, currentAmount) {
        // Deactivate all current goals
        await this.deactivateGoals();

        const newGoal = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            title,
            target_amount: parseFloat(targetAmount),
            current_amount: parseFloat(currentAmount),
            active: true,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('goals')
                .insert([newGoal])
                .select();
            if (!error) return data[0];
            console.error("Error guardando meta en Supabase:", error);
        }

        const localGoals = JSON.parse(localStorage.getItem('mentor_goals') || '[]');
        localGoals.push(newGoal);
        localStorage.setItem('mentor_goals', JSON.stringify(localGoals));
        
        if (!supabaseClient) this.queueSync('goals', newGoal);
        return newGoal;
    },

    async deactivateGoals() {
        if (supabaseClient) {
            await supabaseClient
                .from('goals')
                .update({ active: false })
                .eq('device_id', state.deviceId);
        }

        const localGoals = JSON.parse(localStorage.getItem('mentor_goals') || '[]');
        localGoals.forEach(g => {
            if (g.device_id === state.deviceId) g.active = false;
        });
        localStorage.setItem('mentor_goals', JSON.stringify(localGoals));
    },

    async addGoalProgress(goalId, amount) {
        const val = parseFloat(amount);
        const newProgress = {
            id: this.generateUUID(),
            goal_id: goalId,
            amount: val,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            const { error } = await supabaseClient
                .from('goal_progress')
                .insert([newProgress]);
            if (!error) {
                // Return updated goal
                return await this.getActiveGoal();
            }
            console.error("Error al registrar abono en Supabase:", error);
        }

        // LocalStorage fallback
        const progressList = JSON.parse(localStorage.getItem('mentor_goal_progress') || '[]');
        progressList.push(newProgress);
        localStorage.setItem('mentor_goal_progress', JSON.stringify(progressList));

        // Update goal locally
        const localGoals = JSON.parse(localStorage.getItem('mentor_goals') || '[]');
        const goalIndex = localGoals.findIndex(g => g.id === goalId);
        if (goalIndex !== -1) {
            localGoals[goalIndex].current_amount += val;
            localStorage.setItem('mentor_goals', JSON.stringify(localGoals));
            
            if (!supabaseClient) {
                this.queueSync('goal_progress', newProgress);
                this.queueSync('update_goal_amount', { id: goalId, amount: localGoals[goalIndex].current_amount });
            }
            return localGoals[goalIndex];
        }
        return null;
    },

    async getChatMessages() {
        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('chat_messages')
                .select('*')
                .eq('device_id', state.deviceId)
                .order('created_at', { ascending: true })
                .limit(50);
            if (!error) return data;
        }

        const localChat = JSON.parse(localStorage.getItem('mentor_chat') || '[]');
        return localChat.filter(c => c.device_id === state.deviceId);
    },

    async saveChatMessage(sender, message) {
        const newMessage = {
            id: this.generateUUID(),
            device_id: state.deviceId,
            sender,
            message,
            created_at: new Date().toISOString()
        };

        if (supabaseClient) {
            await supabaseClient.from('chat_messages').insert([newMessage]);
        }

        const localChat = JSON.parse(localStorage.getItem('mentor_chat') || '[]');
        localChat.push(newMessage);
        localStorage.setItem('mentor_chat', JSON.stringify(localChat));
        
        return newMessage;
    },

    // Chat IA service — llama a Groq API o Gemini API según configuración
    async getAIResponse(userMessage) {
        // 1. Guardar el mensaje del usuario en el historial local
        await this.saveChatMessage('user', userMessage);

        // 2. Determinar qué API usar
        const useGroq = CONFIG.AI_PROVIDER === 'groq' && CONFIG.GROQ_API_KEY;
        const useGemini = CONFIG.AI_PROVIDER === 'gemini' && CONFIG.GEMINI_API_KEY;

        if (!navigator.onLine) {
            const botReply = this.generateMockResponse(userMessage, state.wellbeingToday);
            await this.saveChatMessage('bot', botReply);
            return botReply;
        }

        // Contexto del estudiante
        const emotion = state.wellbeingToday ? state.wellbeingToday.emotion : 'neutral';
        const physical = state.wellbeingToday ? state.wellbeingToday.physical_state : 'normal';
        const mentalNotes = state.wellbeingToday && state.wellbeingToday.mental_notes ? state.wellbeingToday.mental_notes : '';

        // Obtener historial de bienestar de los últimos 7 días
        const wellbeingHistory = await this.getWellbeingHistory(7);
        const historySummary = wellbeingHistory.slice(0, 5).map(record => {
            const date = new Date(record.created_at).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
            const notes = record.mental_notes ? `Notas: ${record.mental_notes}` : '';
            return `${date}: ${record.emotion} (${record.physical_state}). ${notes}`;
        }).join('\n');

        // Prompt del sistema del mentor
        const systemPrompt = `Eres un mentor digital empático y práctico para un estudiante universitario. Tu único propósito es ayudarlo a combatir la procrastinación, mantener el enfoque académico, planificar metas (como viajes y ahorros) y cuidar su bienestar emocional y físico.

Reglas de respuesta:
- Respóndele de forma cercana ("tú"), con empatía e inspiración real.
- Sé muy conciso: máximo 2 o 3 párrafos cortos, orientados a una acción concreta e inmediata.
- Evita respuestas largas o divagaciones para no quitarle tiempo valioso.
- Si el usuario comparte preocupaciones emocionales, ofrécele apoyo y validación.

Contexto del estudiante hoy:
- Estado emocional: ${emotion}
- Estado físico: ${physical}
- Notas mentales de hoy: ${mentalNotes || 'Sin notas específicas'}

Historial de bienestar (últimos días):
${historySummary || 'Sin historial disponible'}`;

        try {
            // 3. Usar Groq API (recomendado)
            if (useGroq) {
                const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
                
                const response = await fetch(groqUrl, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${CONFIG.GROQ_API_KEY}`
                    },
                    body: JSON.stringify({
                        model: 'llama-3.1-8b-instant',
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: userMessage }
                        ],
                        max_tokens: 280,
                        temperature: 0.75
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    const botMsg = data.choices?.[0]?.message?.content?.trim() || "Estoy aquí para apoyarte. Cuéntame más.";
                    await this.saveChatMessage('bot', botMsg);
                    return botMsg;
                } else {
                    const errData = await response.json();
                    console.error("Error de Groq API:", errData);
                }
            }

            // 4. Usar Gemini API (alternativa)
            if (useGemini) {
                const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

                const response = await fetch(geminiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            role: "user",
                            parts: [
                                { text: systemPrompt },
                                { text: `El estudiante te escribe: "${userMessage}"` }
                            ]
                        }],
                        generationConfig: {
                            maxOutputTokens: 280,
                            temperature: 0.75
                        }
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    const botMsg = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Estoy aquí para apoyarte. Cuéntame más.";
                    await this.saveChatMessage('bot', botMsg);
                    return botMsg;
                } else {
                    const errData = await response.json();
                    console.error("Error de Gemini API:", errData);
                }
            }
        } catch (e) {
            console.error("Error al llamar a la API de IA:", e);
        }

        // 5. Fallback offline — respuesta local simulada si no hay clave o no hay red
        const botReply = this.generateMockResponse(userMessage, state.wellbeingToday);
        await this.saveChatMessage('bot', botReply);
        return botReply;
    },

    generateMockResponse(message, wellbeing) {
        const msg = message.toLowerCase();
        const emotion = wellbeing ? wellbeing.emotion : 'neutral';
        
        // Empathetic phrases according to emotion
        let intro = "Hola. ";
        if (emotion === 'sad') {
            intro = "Veo que hoy te sientes un poco desanimado. Es importante ir a tu propio ritmo. ";
        } else if (emotion === 'worried') {
            intro = "Sé que el estrés académico puede abrumarte, respira profundo. ";
        } else if (emotion === 'happy' || emotion === 'excited') {
            intro = "¡Qué alegría que tengas buena energía hoy! Aprovechemos ese impulso. ";
        }

        if (msg.includes('motivacion') || msg.includes('motivar')) {
            return intro + "Recuerda que el éxito no se logra de golpe, sino con pequeños pasos constantes. Haz solo 10 minutos de estudio hoy, te aseguro que te sentirás mejor después. ¡Tú tienes el control!";
        }
        if (msg.includes('procrastinar') || msg.includes('flojera')) {
            return intro + "Para ganarle a la procrastinación, aplica la técnica de los 5 minutos: comprométete a trabajar en tu tarea académica por solo 5 minutos. Si deseas parar después, puedes hacerlo, pero el 80% de las veces querrás continuar. ¡Pruébalo!";
        }
        if (msg.includes('estres') || msg.includes('estresado') || msg.includes('examen')) {
            return intro + "El estrés bloquea tu mente. Intenta descansar 15 minutos, toma agua y organiza tu repaso en bloques pequeños. Prioriza el descanso físico. ¡Estudiar estresado reduce tu retención!";
        }

        return intro + "Comprendo lo que compartes. Como tu mentor, te sugiero que te enfoques en completar tu registro diario y avanzar en tu meta activa. ¿Qué pequeña acción académica puedes realizar en la siguiente hora?";
    },

    // Offline synchronization queue
    queueSync(action, payload) {
        const queue = JSON.parse(localStorage.getItem('mentor_sync_queue') || '[]');
        queue.push({ action, payload, time: new Date().toISOString() });
        localStorage.setItem('mentor_sync_queue', JSON.stringify(queue));
    },

    async processSyncQueue() {
        if (!supabaseClient || !navigator.onLine) return;
        const queue = JSON.parse(localStorage.getItem('mentor_sync_queue') || '[]');
        if (queue.length === 0) return;

        console.log(`Procesando ${queue.length} elementos en cola de sincronización...`);
        
        for (const item of queue) {
            try {
                if (item.action === 'tasks') {
                    await supabaseClient.from('tasks').insert([item.payload]);
                } else if (item.action === 'complete_task') {
                    await supabaseClient.from('tasks').update({ completed: true }).eq('id', item.payload.id);
                } else if (item.action === 'wellbeing') {
                    await supabaseClient.from('wellbeing_records').insert([item.payload]);
                } else if (item.action === 'goals') {
                    await supabaseClient.from('goals').insert([item.payload]);
                } else if (item.action === 'goal_progress') {
                    await supabaseClient.from('goal_progress').insert([item.payload]);
                }
            } catch (e) {
                console.error("Error sincronizando ítem:", item, e);
            }
        }
        // Clear queue on success
        localStorage.removeItem('mentor_sync_queue');
        showToast("¡Datos locales sincronizados con la nube!", "success");
    }
};

// ----------------------------------------------------
// UI NAVIGATION ROUTER
// ----------------------------------------------------
const Router = {
    init() {
        // Screen Navigation Button Listeners
        document.getElementById('nav-home')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('nav-chat')?.addEventListener('click', () => this.navigate('scr-03'));

        // FAB and Back button listeners
        document.getElementById('fab-register')?.addEventListener('click', () => this.navigate('scr-02'));
        document.getElementById('cancel-register-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('chat-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('cancel-goal-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('academic-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('tasks-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('wellbeing-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('aspirations-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
        document.getElementById('schedule-back-btn')?.addEventListener('click', () => this.navigate('scr-01'));
    },

    navigate(screenId) {
        state.activeScreen = screenId;
        
        // Toggle screen views
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const nextScreen = document.getElementById(screenId);
        if (nextScreen) nextScreen.classList.add('active');

        // Dynamic Sub-rendering
        if (screenId === 'scr-01') renderDashboardV2();
        if (screenId === 'scr-05') loadTasks();
        if (screenId === 'scr-06') loadTasks(); // can enhance with filters
        if (screenId === 'scr-08') renderAspirationsScreen();
        if (screenId === 'scr-07') renderJournalEntries();
        
        // Update Bottom Nav Active Styling
        const bottomNav = document.getElementById('bottom-navigation');
        const navHome = document.getElementById('nav-home');
        const navChat = document.getElementById('nav-chat');
        
        navHome.classList.remove('active');
        navChat.classList.remove('active');
        
        if (screenId === 'scr-01') {
            navHome.classList.add('active');
            bottomNav.classList.remove('hidden');
        } else if (screenId === 'scr-03') {
            navChat.classList.add('active');
            bottomNav.classList.remove('hidden');
            // Scroll chat to bottom
            setTimeout(() => {
                const chatBox = document.getElementById('chat-messages-box');
                chatBox.scrollTop = chatBox.scrollHeight;
            }, 50);
        } else {
            bottomNav.classList.add('hidden'); // Hide bottom tabs on forms
        }

        // On screen entry hooks
        if (screenId === 'scr-01') {
            loadDashboardData();
        } else if (screenId === 'scr-03') {
            loadChatHistory();
        } else if (screenId === 'scr-02') {
            resetRegisterForm();
        } else if (screenId === 'scr-05') {
            loadAcademicDetail();
        } else if (screenId === 'scr-06') {
            loadAllTasks();
        } else if (screenId === 'scr-07') {
            loadWellbeingDetail();
        } else if (screenId === 'scr-08') {
            loadAspirationsDetail();
        } else if (screenId === 'scr-09') {
            loadScheduleDetail();
        }
    }
};

// ----------------------------------------------------
// UI RENDERING & DATA MANAGEMENT
// ----------------------------------------------------

async function loadDashboardData() {
    // Show loading indicators inside pillar cards
    const tasksContainer = document.getElementById('dashboard-tasks');
    const wellbeingContainer = document.getElementById('dashboard-wellbeing');
    const goalContainer = document.getElementById('dashboard-goal');
    
    // Fetch data asynchronously
    try {
        state.tasks = await DB.getTasks();
        state.wellbeingToday = await DB.getWellbeingToday();
        state.activeGoal = await DB.getActiveGoal();
    } catch (e) {
        showToast("Error cargando información. Modo de contingencia.", "error");
    }

    // Render Academic Tasks
    if (tasksContainer) {
        tasksContainer.innerHTML = '';
        if (state.tasks.length === 0) {
            tasksContainer.innerHTML = `<span class="empty-state">¡Todo al día! No tienes tareas pendientes. Tómate un respiro.</span>`;
        } else {
        state.tasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskEl.dataset.id = task.id;
            
            const tagClass = task.tag === 'prioridad' ? 'tag-priority' : 'tag-review';
            const tagLabel = task.tag === 'prioridad' ? 'Prioridad' : 'Repaso';
            
            taskEl.innerHTML = `
                <div class="task-item-left">
                    <span class="task-checkbox-custom" onclick="toggleTaskCompletion('${task.id}')">
                        <i data-lucide="check"></i>
                    </span>
                    <span class="task-title">${escapeHTML(task.title)}</span>
                </div>
                <span class="task-tag ${tagClass}">${tagLabel}</span>
            `;
            tasksContainer.appendChild(taskEl);
        });
        lucide.createIcons();
    }
    }

    // Render Wellbeing Card
    if (wellbeingContainer) {
        wellbeingContainer.innerHTML = '';
        if (!state.wellbeingToday) {
            wellbeingContainer.innerHTML = `<span class="empty-state">Registra tu bienestar de hoy usando el botón flotante.</span>`;
        } else {
        const emotionEmojis = { sad: '😢', worried: '😕', neutral: '😐', happy: '🙂', excited: '😄' };
        const emoji = emotionEmojis[state.wellbeingToday.emotion] || '😐';
        
        let pStateText = "Normal";
        if (state.wellbeingToday.physical_state === 'tired') pStateText = "Cansado";
        if (state.wellbeingToday.physical_state === 'active') pStateText = "Activo";

        wellbeingContainer.innerHTML = `
            <div class="wellbeing-dashboard-row">
                <span class="wellbeing-emoji-large">${emoji}</span>
                <div class="wellbeing-info-text">
                    <span>Estado físico:</span>
                    <span class="wellbeing-physical-badge">${pStateText}</span>
                </div>
            </div>
        `;
    }
    }

    // Render Goal Card
    if (goalContainer) {
        goalContainer.innerHTML = '';
        if (!state.activeGoal) {
            goalContainer.innerHTML = `<span class="empty-state">Toca aquí para definir tu próximo viaje o meta de ahorro.</span>`;
        } else {
        const goal = state.activeGoal;
        const pct = Math.min(100, Math.max(0, (goal.current_amount / goal.target_amount) * 100)).toFixed(0);
        
        goalContainer.innerHTML = `
            <div class="goal-dashboard-info" onclick="Router.navigate('scr-04')">
                <span class="goal-title-text">${escapeHTML(goal.title)}</span>
                <div class="goal-progress-wrapper">
                    <div class="goal-progress-bar" style="width: ${pct}%"></div>
                </div>
                <div class="goal-progress-text">
                    <span>$${goal.current_amount.toLocaleString()} de $${goal.target_amount.toLocaleString()}</span>
                    <span>${pct}%</span>
                </div>
            </div>
        `;
        }
    }
}

async function toggleTaskCompletion(taskId) {
    const success = await DB.completeTask(taskId);
    if (success) {
        showToast("¡Tarea completada! Buen enfoque.", "success");
        loadDashboardData();
    }
}

async function loadChatHistory() {
    const chatBox = document.getElementById('chat-messages-box');
    chatBox.innerHTML = '';

    // Show spinner if loading
    const messages = await DB.getChatMessages();

    if (messages.length === 0) {
        chatBox.innerHTML = `
            <div class="chat-bubble bot">
                ¡Hola! Soy tu Mentor Digital 360. Cuéntame cómo vas con tus estudios hoy o cómo te sientes emocionalmente. Estoy aquí para motivarte.
            </div>
        `;
    } else {
        messages.forEach(msg => {
            const bubble = document.createElement('div');
            bubble.className = `chat-bubble ${msg.sender === 'user' ? 'user' : 'bot'}`;
            bubble.textContent = msg.message;
            chatBox.appendChild(bubble);
        });
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ----------------------------------------------------
// ACADEMIC DETAIL & CALENDAR FUNCTIONS
// ----------------------------------------------------

let calendarState = {
    currentDate: new Date(),
    selectedDate: new Date()
};

async function loadAcademicDetail() {
    await renderCalendar();
    await loadDayTasks(calendarState.selectedDate);
    await loadDailyTodos();
    renderSchedule();
    initCalendarListeners();
}

async function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const monthYear = document.getElementById('calendar-month-year');

    const year = calendarState.currentDate.getFullYear();
    const month = calendarState.currentDate.getMonth();

    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    monthYear.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    let html = dayNames.map(day => `<div class="calendar-day-name">${day}</div>`).join('');

    // Días del mes anterior
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${prevMonthLastDay - i}</div>`;
    }

    // Días del mes actual
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Obtener todas las tareas con fechas para calcular urgencias
    const allTasks = await DB.getAllTasksWithDates();

    for (let day = 1; day <= totalDays; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === todayStr;
        const isSelected = dateStr === calendarState.selectedDate.toISOString().split('T')[0];

        // Verificar si hay tareas en este día y obtener el color de urgencia más alto
        const dayTasks = allTasks.filter(t => {
            if (!t.due_date) return false;
            const taskDate = new Date(t.due_date).toISOString().split('T')[0];
            return taskDate === dateStr && !t.completed;
        });

        let urgencyColor = '';
        let hasTask = dayTasks.length > 0;

        if (hasTask) {
            // Obtener el color de urgencia más alto (más urgente primero)
            const colors = dayTasks.map(t => getUrgencyColor(t.due_date));
            // Prioridad: #561C24 > #6D2932 > #C7B7A3 > #E8D8C4
            if (colors.includes('#561C24')) urgencyColor = '#561C24';
            else if (colors.includes('#6D2932')) urgencyColor = '#6D2932';
            else if (colors.includes('#C7B7A3')) urgencyColor = '#C7B7A3';
            else urgencyColor = '#E8D8C4';
        }

        const styleAttr = urgencyColor ? `style="background-color: ${urgencyColor};"` : '';

        html += `<div class="calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${hasTask ? 'has-task' : ''}"
                     data-date="${dateStr}" onclick="selectDate('${dateStr}')" ${styleAttr}>${day}</div>`;
    }

    // Días del mes siguiente
    const remainingCells = 42 - (startingDay + totalDays);
    for (let i = 1; i <= remainingCells; i++) {
        html += `<div class="calendar-day other-month">${i}</div>`;
    }

    grid.innerHTML = html;
}

async function checkDayHasTask(dateStr) {
    const tasks = await DB.getTasksByDate(dateStr);
    return tasks.length > 0;
}

function getUrgencyColor(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Colores según urgencia
    if (diffDays <= 1) return '#561C24'; // La entrega ya está muy cerca
    if (diffDays <= 3) return '#6D2932'; // La entrega está cerca
    if (diffDays <= 7) return '#C7B7A3'; // Aún falta poco para la entrega
    return '#E8D8C4'; // Falta mucho para la entrega
}

function selectDate(dateStr) {
    calendarState.selectedDate = new Date(dateStr);
    renderCalendar();
    loadDayTasks(calendarState.selectedDate);
}

async function loadDayTasks(date) {
    const container = document.getElementById('day-tasks-list');
    const dateStr = date.toISOString().split('T')[0];
    
    const tasks = await DB.getTasksByDate(dateStr);
    
    if (tasks.length === 0) {
        container.innerHTML = `<span class="empty-state">No hay tareas programadas para este día.</span>`;
    } else {
        container.innerHTML = tasks.map(task => {
            const isExam = task.task_type === 'exam';
            const typeLabel = isExam ? 'Examen' : 'Tarea';
            const formattedDate = new Date(task.due_date).toLocaleDateString('es-ES', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            });
            
            return `
                <div class="task-item-detailed ${isExam ? 'exam' : ''}">
                    <div class="task-info">
                        <div class="task-title">${escapeHTML(task.title)}</div>
                        <div class="task-date">${formattedDate}</div>
                    </div>
                    <span class="task-type">${typeLabel}</span>
                </div>
            `;
        }).join('');
    }
}

async function loadDailyTodos() {
    const container = document.getElementById('daily-todos-list');
    const todayStr = new Date().toISOString().split('T')[0];
    
    const allTasks = await DB.getTasks();
    const todayTasks = allTasks.filter(t => {
        if (!t.due_date) return true; // Tareas sin fecha son para hoy
        const taskDate = new Date(t.due_date).toISOString().split('T')[0];
        return taskDate === todayStr && !t.completed;
    });
    
    if (todayTasks.length === 0) {
        container.innerHTML = `<span class="empty-state">¡Todo al día! No tienes deberes pendientes para hoy.</span>`;
    } else {
        container.innerHTML = todayTasks.map(task => {
            const isExam = task.task_type === 'exam';
            const typeLabel = isExam ? 'Examen' : 'Tarea';
            
            return `
                <div class="task-item-detailed ${isExam ? 'exam' : ''}">
                    <div class="task-info">
                        <div class="task-title">${escapeHTML(task.title)}</div>
                    </div>
                    <span class="task-type">${typeLabel}</span>
                </div>
            `;
        }).join('');
    }
}

function initCalendarListeners() {
    document.getElementById('prev-month').addEventListener('click', () => {
        calendarState.currentDate.setMonth(calendarState.currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('next-month').addEventListener('click', () => {
        calendarState.currentDate.setMonth(calendarState.currentDate.getMonth() + 1);
        renderCalendar();
    });

    document.getElementById('prev-year').addEventListener('click', () => {
        calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() - 1);
        renderCalendar();
    });

    document.getElementById('next-year').addEventListener('click', () => {
        calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() + 1);
        renderCalendar();
    });

    document.getElementById('add-task-with-date-btn').addEventListener('click', () => {
        // TODO: Implementar modal para agregar tarea con fecha
        showToast("Función para agregar tarea con fecha próximamente", "warning");
    });
}

// ----------------------------------------------------
// ALL TASKS SCREEN FUNCTIONS
// ----------------------------------------------------

let tasksFilterState = 'all'; // 'all', 'pending', 'completed'

async function loadAllTasks() {
    const container = document.getElementById('all-tasks-list');
    const allTasks = await DB.getAllTasks(true);

    let filteredTasks = allTasks;
    if (tasksFilterState === 'pending') {
        filteredTasks = allTasks.filter(t => !t.completed);
    } else if (tasksFilterState === 'completed') {
        filteredTasks = allTasks.filter(t => t.completed);
    }

    if (filteredTasks.length === 0) {
        container.innerHTML = `<span class="empty-state">No hay tareas para mostrar.</span>`;
    } else {
        container.innerHTML = filteredTasks.map(task => {
            const isExam = task.task_type === 'exam';
            const typeLabel = isExam ? 'Examen' : 'Tarea';
            const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString('es-ES', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
            }) : 'Sin fecha';

            return `
                <div class="task-item-all ${task.completed ? 'completed' : ''}">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTaskCompletion('${task.id}')"></div>
                    <div class="task-info-all">
                        <div class="task-title">${escapeHTML(task.title)}</div>
                        <div class="task-meta">${typeLabel} • ${dueDate}</div>
                    </div>
                    <button class="task-delete-btn" onclick="deleteTask('${task.id}')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
        }).join('');

        // Re-initialize Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    initTasksFilters();
}

function initTasksFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            tasksFilterState = btn.dataset.filter;
            loadAllTasks();
        });
    });
}

async function toggleTaskCompletion(taskId) {
    const success = await DB.completeTask(taskId);
    if (success) {
        showToast("¡Tarea completada!", "success");
        loadAllTasks();
    }
}

async function deleteTask(taskId) {
    if (confirm('¿Estás seguro de eliminar esta tarea?')) {
        // Implementar eliminación de tarea
        showToast("Función de eliminación próximamente", "warning");
    }
}

function renderSchedule() {
    const grid = document.getElementById('schedule-grid');
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const hours = ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    let html = '<div class="schedule-time"></div>';
    days.forEach(day => {
        html += `<div class="schedule-time">${day}</div>`;
    });

    hours.forEach(hour => {
        html += `<div class="schedule-time">${hour}</div>`;
        for (let i = 0; i < 7; i++) {
            html += `<div class="schedule-cell empty"></div>`;
        }
    });

    grid.innerHTML = html;
}

// ----------------------------------------------------
// WELLBEING DETAIL SCREEN FUNCTIONS
// ----------------------------------------------------

let birthdayCalendarState = {
    currentDate: new Date()
};

async function loadWellbeingDetail() {
    await renderBirthdayCalendar();
    await loadBirthdaysList();
    await loadDailyJournal();
    await loadAdditionalNotes();
    initWellbeingListeners();
}

async function renderBirthdayCalendar() {
    const grid = document.getElementById('birthday-calendar-grid');
    const monthYear = document.getElementById('birthday-month-year');

    const year = birthdayCalendarState.currentDate.getFullYear();
    const month = birthdayCalendarState.currentDate.getMonth();

    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    monthYear.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    let html = dayNames.map(day => `<div class="calendar-day-name">${day}</div>`).join('');

    // Días del mes anterior
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${prevMonthLastDay - i}</div>`;
    }

    // Obtener cumpleaños del mes
    const allBirthdays = await DB.getBirthdays();
    const monthBirthdays = allBirthdays.filter(b => b.month === month + 1);

    // Días del mes actual
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    for (let day = 1; day <= totalDays; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === todayStr;
        const hasBirthday = monthBirthdays.some(b => b.day === day);

        const styleAttr = hasBirthday ? `style="background-color: var(--color-wellbeing); color: white;"` : '';

        html += `<div class="calendar-day ${isToday ? 'today' : ''} ${hasBirthday ? 'has-task' : ''}"
                     data-date="${dateStr}" ${styleAttr}>${day}</div>`;
    }

    // Días del mes siguiente
    const remainingCells = 42 - (startingDay + totalDays);
    for (let i = 1; i <= remainingCells; i++) {
        html += `<div class="calendar-day other-month">${i}</div>`;
    }

    grid.innerHTML = html;
}

async function loadBirthdaysList() {
    const container = document.getElementById('birthdays-list');
    const allBirthdays = await DB.getBirthdays();

    if (allBirthdays.length === 0) {
        container.innerHTML = `<span class="empty-state">No hay cumpleaños registrados.</span>`;
    } else {
        container.innerHTML = allBirthdays.map(birthday => {
            const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
                                'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
            const dateStr = `${birthday.day} de ${monthNames[birthday.month - 1]}`;

            return `
                <div class="birthday-item">
                    <div class="birthday-info">
                        <div class="birthday-name">${escapeHTML(birthday.name)}</div>
                        <div class="birthday-date">${dateStr}</div>
                    </div>
                    <button class="birthday-delete-btn" onclick="deleteBirthday('${birthday.id}')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
        }).join('');

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

async function loadDailyJournal() {
    const journal = await DB.getDailyJournal();
    const textarea = document.getElementById('daily-journal');
    if (journal && journal.journal) {
        textarea.value = journal.journal;
    } else {
        textarea.value = '';
    }
}

async function loadAdditionalNotes() {
    const notes = await DB.getAdditionalNotes();
    const textarea = document.getElementById('additional-notes');
    if (notes && notes.notes) {
        textarea.value = notes.notes;
    } else {
        textarea.value = '';
    }
}

function initWellbeingListeners() {
    document.getElementById('prev-month-birthday').addEventListener('click', () => {
        birthdayCalendarState.currentDate.setMonth(birthdayCalendarState.currentDate.getMonth() - 1);
        renderBirthdayCalendar();
    });

    document.getElementById('next-month-birthday').addEventListener('click', () => {
        birthdayCalendarState.currentDate.setMonth(birthdayCalendarState.currentDate.getMonth() + 1);
        renderBirthdayCalendar();
    });

    document.getElementById('add-birthday-btn').addEventListener('click', () => {
        const name = prompt('Nombre de la persona:');
        if (name) {
            const day = prompt('Día (1-31):');
            const month = prompt('Mes (1-12):');
            if (day && month) {
                DB.addBirthday(name, parseInt(month), parseInt(day));
                renderBirthdayCalendar();
                loadBirthdaysList();
                showToast('¡Cumpleaños agregado!', 'success');
            }
        }
    });

    document.getElementById('save-journal-btn').addEventListener('click', async () => {
        const journalText = document.getElementById('daily-journal').value.trim();
        await DB.saveDailyJournal(journalText);
        showToast('¡Diario guardado!', 'success');
    });

    document.getElementById('save-notes-btn').addEventListener('click', async () => {
        const notes = document.getElementById('additional-notes').value.trim();
        await DB.saveAdditionalNotes(notes);
        showToast('¡Notas guardadas!', 'success');
    });
}

async function deleteBirthday(id) {
    if (confirm('¿Estás seguro de eliminar este cumpleaños?')) {
        await DB.deleteBirthday(id);
        renderBirthdayCalendar();
        loadBirthdaysList();
        showToast('Cumpleaños eliminado', 'success');
    }
}

// ----------------------------------------------------
// ASPIRATIONS DETAIL SCREEN FUNCTIONS
// ----------------------------------------------------

async function loadAspirationsDetail() {
    await loadLifeGoals();
    await loadActiveSavingsGoal();
    await loadGoalsProgress();
    initAspirationsListeners();
}

async function loadLifeGoals() {
    const container = document.getElementById('life-goals-list');
    const lifeGoals = await DB.getLifeGoals();

    if (lifeGoals.length === 0) {
        container.innerHTML = `<span class="empty-state">No hay metas de vida registradas. ¡Agrega tu primera meta!</span>`;
    } else {
        container.innerHTML = lifeGoals.map(goal => {
            const targetDate = goal.target_date ? new Date(goal.target_date).toLocaleDateString('es-ES', {
                day: 'numeric', month: 'short', year: 'numeric'
            }) : 'Sin fecha límite';
            const progress = Math.min(100, Math.max(0, goal.progress || 0));

            return `
                <div class="life-goal-item">
                    <button class="life-goal-delete-btn" onclick="deleteLifeGoal('${goal.id}')">
                        <i data-lucide="trash-2"></i>
                    </button>
                    <div class="life-goal-title">${escapeHTML(goal.title)}</div>
                    <div class="life-goal-description">${escapeHTML(goal.description || 'Sin descripción')}</div>
                    <div class="life-goal-description">Fecha límite: ${targetDate}</div>
                    <div class="life-goal-progress">
                        <div class="life-goal-progress-bar">
                            <div class="life-goal-progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <span class="life-goal-progress-text">${progress}%</span>
                    </div>
                </div>
            `;
        }).join('');

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

async function loadActiveSavingsGoal() {
    const container = document.getElementById('active-savings-goal');
    const activeGoal = await DB.getActiveGoal();

    if (!activeGoal) {
        container.innerHTML = `<span class="empty-state">No hay meta de ahorro activa. Establece una para comenzar.</span>`;
    } else {
        const pct = Math.min(100, Math.max(0, (activeGoal.current_amount / activeGoal.target_amount) * 100)).toFixed(0);

        container.innerHTML = `
            <div class="active-goal-display">
                <div class="goal-title">${escapeHTML(activeGoal.title)}</div>
                <div class="goal-amount">$${activeGoal.current_amount.toLocaleString()} de $${activeGoal.target_amount.toLocaleString()}</div>
                <div class="goal-progress-wrapper">
                    <div class="goal-progress-bar" style="width: ${pct}%"></div>
                </div>
                <div class="goal-progress-text">
                    <span>Progreso</span>
                    <span>${pct}%</span>
                </div>
            </div>
        `;
    }
}

async function loadGoalsProgress() {
    const container = document.getElementById('goals-progress-list');
    const lifeGoals = await DB.getLifeGoals();
    const activeGoal = await DB.getActiveGoal();

    let html = '';

    // Agregar metas de vida
    lifeGoals.forEach(goal => {
        const progress = Math.min(100, Math.max(0, goal.progress || 0));
        html += `
            <div class="task-item-detailed" style="border-left-color: var(--color-aspirations);">
                <div class="task-info">
                    <div class="task-title">${escapeHTML(goal.title)}</div>
                    <div class="task-date">Meta de vida • ${progress}% completado</div>
                </div>
            </div>
        `;
    });

    // Agregar meta de ahorro activa
    if (activeGoal) {
        const pct = Math.min(100, Math.max(0, (activeGoal.current_amount / activeGoal.target_amount) * 100)).toFixed(0);
        html += `
            <div class="task-item-detailed" style="border-left-color: var(--color-aspirations);">
                <div class="task-info">
                    <div class="task-title">${escapeHTML(activeGoal.title)}</div>
                    <div class="task-date">Ahorro • ${pct}% completado</div>
                </div>
            </div>
        `;
    }

    if (!html) {
        container.innerHTML = `<span class="empty-state">No hay progreso de metas para mostrar.</span>`;
    } else {
        container.innerHTML = html;
    }
}

function initAspirationsListeners() {
    document.getElementById('add-life-goal-btn').addEventListener('click', () => {
        const title = prompt('Título de la meta de vida:');
        if (title) {
            const description = prompt('Descripción (opcional):');
            const targetDate = prompt('Fecha límite (YYYY-MM-DD, opcional):');
            DB.addLifeGoal(title, description || '', targetDate || null);
            loadLifeGoals();
            loadGoalsProgress();
            showToast('¡Meta de vida agregada!', 'success');
        }
    });

    document.getElementById('set-savings-goal-btn').addEventListener('click', () => {
        Router.navigate('scr-04');
    });
}

async function deleteLifeGoal(id) {
    if (confirm('¿Estás seguro de eliminar esta meta de vida?')) {
        await DB.deleteLifeGoal(id);
        loadLifeGoals();
        loadGoalsProgress();
        showToast('Meta de vida eliminada', 'success');
    }
}

// ----------------------------------------------------
// SCHEDULE DETAIL SCREEN FUNCTIONS
// ----------------------------------------------------

async function loadScheduleDetail() {
    renderScheduleDetailGrid();
    await loadScheduleActivities();
    initScheduleDetailListeners();
}

function renderScheduleDetailGrid() {
    const grid = document.getElementById('schedule-detail-grid');
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const hours = ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    let html = '<div class="schedule-time"></div>';
    days.forEach(day => {
        html += `<div class="schedule-time">${day}</div>`;
    });

    hours.forEach(hour => {
        html += `<div class="schedule-time">${hour}</div>`;
        for (let i = 0; i < 7; i++) {
            html += `<div class="schedule-cell empty"></div>`;
        }
    });

    grid.innerHTML = html;
}

async function loadScheduleActivities() {
    const container = document.getElementById('schedule-activities-list');
    const activities = await DB.getScheduleActivities();

    if (activities.length === 0) {
        container.innerHTML = `<span class="empty-state">No hay actividades registradas. ¡Agrega tu primera clase o actividad!</span>`;
    } else {
        const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
        container.innerHTML = activities.map(activity => {
            return `
                <div class="schedule-activity-item">
                    <div class="activity-color" style="background-color: ${activity.color};"></div>
                    <div class="activity-info">
                        <div class="activity-name">${escapeHTML(activity.name)}</div>
                        <div class="activity-time">${dayNames[activity.day]} • ${activity.start_time} - ${activity.end_time}</div>
                    </div>
                    <button class="activity-delete-btn" onclick="deleteScheduleActivity('${activity.id}')">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
        }).join('');

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

function initScheduleDetailListeners() {
    document.getElementById('edit-schedule-detail-btn').addEventListener('click', () => {
        showToast('Función de edición de horario próximamente', 'warning');
    });

    document.getElementById('add-activity-btn').addEventListener('click', () => {
        const name = prompt('Nombre de la actividad/clase:');
        if (name) {
            const day = prompt('Día (0=Lun, 1=Mar, 2=Mié, 3=Jue, 4=Vie, 5=Sáb, 6=Dom):');
            const startTime = prompt('Hora inicio (HH:MM):');
            const endTime = prompt('Hora fin (HH:MM):');
            const colors = ['#E2B8AD', '#87564B', '#6D322A', '#D2BDAB', '#CFA195', '#A59383', '#C6B8AB'];
            const colorIndex = prompt('Color (0-6):');
            
            if (day && startTime && endTime && colorIndex !== null) {
                DB.addScheduleActivity(name, parseInt(day), startTime, endTime, colors[parseInt(colorIndex)]);
                loadScheduleActivities();
                showToast('¡Actividad agregada!', 'success');
            }
        }
    });
}

async function deleteScheduleActivity(id) {
    if (confirm('¿Estás seguro de eliminar esta actividad?')) {
        await DB.deleteScheduleActivity(id);
        loadScheduleActivities();
        showToast('Actividad eliminada', 'success');
    }
}

// ----------------------------------------------------
// FORMS SUBMISSION & VALIDATION
// ----------------------------------------------------

function resetRegisterForm() {
    document.getElementById('register-form').reset();
    state.emotionSelected = '';
    state.physicalSelected = '';
    
    // Clear custom styling
    document.querySelectorAll('.emoji-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.physical-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById('emotion-input').value = '';
    document.getElementById('physical-input').value = '';
}

function initFormListeners() {
    // Formulario Registro - Emoji buttons
    document.getElementById('emotion-selector').addEventListener('click', (e) => {
        const btn = e.target.closest('.emoji-btn');
        if (!btn) return;
        
        document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        state.emotionSelected = btn.dataset.emotion;
        document.getElementById('emotion-input').value = state.emotionSelected;
    });

    // Formulario Registro - Physical status buttons
    document.getElementById('physical-selector').addEventListener('click', (e) => {
        const btn = e.target.closest('.physical-btn');
        if (!btn) return;
        
        document.querySelectorAll('.physical-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        state.physicalSelected = btn.dataset.physical;
        document.getElementById('physical-input').value = state.physicalSelected;
    });

    // Formulario Registro - Tag selection
    document.querySelectorAll('.tag-option').forEach(label => {
        label.addEventListener('click', () => {
            document.querySelectorAll('.tag-option').forEach(l => l.classList.remove('active'));
            label.classList.add('active');
        });
    });

    // Formulario Registro - Submit
    document.getElementById('register-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const taskTitle = document.getElementById('task-title-input').value.trim();
        const taskTag = document.querySelector('input[name="task-tag"]:checked').value;
        const emotion = document.getElementById('emotion-input').value;
        const physical = document.getElementById('physical-input').value;
        const mentalNotes = document.getElementById('mental-notes-input').value.trim();
        const goalDepositVal = document.getElementById('goal-deposit-input').value;

        // Custom validation check
        if (!emotion || !physical) {
            showToast("Por favor selecciona tu estado de bienestar (emocional y físico).", "error");
            return;
        }

        const saveBtn = document.getElementById('save-register-btn');
        saveBtn.disabled = true;
        saveBtn.textContent = "Procesando...";

        try {
            // 1. Save Wellbeing (MUST)
            await DB.addWellbeing(emotion, physical, mentalNotes);

            // 2. Save Task if written (Optional)
            if (taskTitle) {
                await DB.addTask(taskTitle, taskTag);
            }

            // 3. Save Goal Progress if active goal exists and deposit written (Optional)
            if (goalDepositVal && parseFloat(goalDepositVal) > 0) {
                const activeGoal = await DB.getActiveGoal();
                if (activeGoal) {
                    await DB.addGoalProgress(activeGoal.id, goalDepositVal);
                } else {
                    showToast("No hay meta activa para abonar. Registro guardado sin ahorro.", "warning");
                }
            }

            showToast("¡Registro diario guardado con éxito! +1 día de autogestión.", "success");
            Router.navigate('scr-01');
        } catch (err) {
            showToast("Error al guardar el registro.", "error");
            console.error(err);
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = "Guardar Registro";
        }
    });

    // Formulario Meta - Submit
    document.getElementById('goal-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('goal-title-input').value.trim();
        const target = document.getElementById('goal-target-input').value;
        const current = document.getElementById('goal-current-input').value || 0;

        const saveBtn = document.getElementById('save-goal-btn');
        saveBtn.disabled = true;

        try {
            await DB.saveGoal(title, target, current);
            showToast("¡Meta guardada con éxito!", "success");
            Router.navigate('scr-01');
        } catch (err) {
            showToast("Error al guardar la meta.", "error");
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = "Guardar Meta";
        }
    });

    // Chat Form - Submit
    document.getElementById('chat-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const chatInput = document.getElementById('chat-input');
        const userMsg = chatInput.value.trim();
        if (!userMsg) return;

        chatInput.value = '';
        appendChatBubble('user', userMsg);
        
        // Disable sending while waiting
        const chatSendBtn = document.getElementById('chat-send-btn');
        chatInput.disabled = true;
        chatSendBtn.disabled = true;
        
        // Show bot typing bubble
        const typingBubble = appendChatBubble('bot', '', true);
        
        try {
            const reply = await DB.getAIResponse(userMsg);
            typingBubble.remove();
            appendChatBubble('bot', reply);
        } catch (err) {
            typingBubble.remove();
            appendChatBubble('bot', "Lo siento, tengo problemas para procesar tu mensaje. ¿Deseas reintentar?");
        } finally {
            chatInput.disabled = false;
            chatSendBtn.disabled = false;
            chatInput.focus();
        }
    });

    // Chat Chips - Quick prompts
    document.getElementById('chat-chips-container')?.addEventListener('click', (e) => {
        const btn = e.target.closest('.chip-btn');
        if (!btn) return;
        
        const promptText = btn.dataset.prompt;
        document.getElementById('chat-input').value = promptText;
        document.getElementById('chat-form').dispatchEvent(new Event('submit'));
    });

    // Quick Chat Widget (Sidebar)
    const quickChatInput = document.getElementById('quick-chat-input');
    if (quickChatInput) {
        quickChatInput.addEventListener('keydown', async (e) => {
            if (e.key === 'Enter') {
                const userMsg = quickChatInput.value.trim();
                if (!userMsg) return;
                
                quickChatInput.value = '';
                quickChatInput.disabled = true;
                const bubble = document.querySelector('#bot-bubble-greeting');
                if (bubble) bubble.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
                
                try {
                    const reply = await DB.getAIResponse(userMsg);
                    if (bubble) bubble.textContent = reply;
                } catch (err) {
                    if (bubble) bubble.textContent = "Error de conexión 😕";
                } finally {
                    quickChatInput.disabled = false;
                    quickChatInput.focus();
                }
            }
        });
    }

    // ----------------------------------------------------
    // SCHEDULE MODAL LISTENERS
    // ----------------------------------------------------
    const addActivityBtn = document.getElementById('add-activity-btn');
    if (addActivityBtn) {
        addActivityBtn.addEventListener('click', () => {
            document.getElementById('schedule-event-modal').style.display = 'flex';
        });
    }
    const addActivityDashBtn = document.getElementById('add-activity-btn-dashboard');
    if (addActivityDashBtn) {
        addActivityDashBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click
            document.getElementById('schedule-event-modal').style.display = 'flex';
        });
    }
    const cancelEventBtn = document.getElementById('cancel-event-btn');
    if (cancelEventBtn) {
        cancelEventBtn.addEventListener('click', () => {
            document.getElementById('schedule-event-modal').style.display = 'none';
        });
    }
    const saveEventBtn = document.getElementById('save-event-btn');
    if (saveEventBtn) {
        saveEventBtn.addEventListener('click', async () => {
            const title = document.getElementById('event-title-input').value.trim();
            const start = document.getElementById('event-start-input').value;
            const end = document.getElementById('event-end-input').value;
            const type = document.getElementById('event-type-input').value;
            if (title && start && end) {
                const dayOfWeek = 1; // Defaulting to Monday for quick demo
                await DB.addScheduleActivity(title, dayOfWeek, start, end, type);
                document.getElementById('schedule-event-modal').style.display = 'none';
                showToast("Evento guardado.", "success");
                renderDashboardV2();
            } else {
                showToast("Rellena todos los campos.", "warning");
            }
        });
    }

    // ----------------------------------------------------
    // ASPIRATIONS LISTENERS
    // ----------------------------------------------------
    const addAspirationBtn = document.getElementById('add-aspiration-btn');
    if (addAspirationBtn) {
        addAspirationBtn.addEventListener('click', async () => {
            const title = document.getElementById('new-aspiration-input').value.trim();
            if (title) {
                await DB.saveGoal(title, 100, 0);
                document.getElementById('new-aspiration-input').value = '';
                showToast("Meta guardada y activada.", "success");
                renderAspirationsScreen();
                renderDashboardV2();
            }
        });
    }

    // ----------------------------------------------------
    // JOURNAL LISTENERS
    // ----------------------------------------------------
    const saveJournalEntryBtn = document.getElementById('save-journal-entry-btn');
    if (saveJournalEntryBtn) {
        saveJournalEntryBtn.addEventListener('click', async () => {
            const title = document.getElementById('journal-title-input').value.trim();
            const text = document.getElementById('daily-journal-text').value.trim();
            if (text) {
                const fullText = title ? `**${title}**\n${text}` : text;
                await DB.addWellbeing("neutral", "active", fullText);
                document.getElementById('journal-title-input').value = '';
                document.getElementById('daily-journal-text').value = '';
                showToast("Entrada guardada en la bitácora.", "success");
                renderJournalEntries();
                renderDashboardV2();
            }
        });
    }
}

// ----------------------------------------------------
// DYNAMIC RENDERERS (SCR-08 & SCR-07)
// ----------------------------------------------------
async function renderAspirationsScreen() {
    const list = document.getElementById('dynamic-aspirations-list');
    if (!list) return;
    const goal = await DB.getActiveGoal();
    if (goal) {
        const pct = Math.min(100, (goal.current_amount / goal.target_amount) * 100).toFixed(0);
        list.innerHTML = `
            <div style="background: white; padding: 16px; border-radius: 16px; border: 1px solid var(--border-color);">
                <div style="display:flex; align-items:center; gap:12px; margin-bottom: 12px;">
                    <input type="checkbox" ${pct >= 100 ? 'checked' : ''} style="width: 20px; height: 20px;">
                    <strong style="font-size:1.1rem;">${escapeHTML(goal.title)}</strong>
                </div>
                <div style="display:flex; align-items:center; gap:12px;">
                    <div style="flex:1; height:8px; background:#e0e0e0; border-radius:4px; overflow:hidden;">
                        <div style="width:${pct}%; height:100%; background:var(--secondary-color);"></div>
                    </div>
                    <span style="font-weight:bold; color:var(--secondary-color);">${pct}%</span>
                </div>
                <div style="margin-top: 16px; display:flex; gap:10px;">
                    <button class="btn-secondary" style="flex:1; font-size:0.9rem;" onclick="addGoalProgress(${goal.target_amount * 0.1})">+10% Progreso</button>
                    <button class="btn-secondary" style="flex:1; font-size:0.9rem;" onclick="addGoalProgress(${goal.target_amount * 0.25})">+25% Progreso</button>
                </div>
            </div>
        `;
    } else {
        list.innerHTML = `<p style="color:#718096;">No hay metas activas.</p>`;
    }
}

window.addGoalProgress = async function(amount) {
    const goal = await DB.getActiveGoal();
    if (goal) {
        await DB.addGoalProgress(goal.id, amount);
        renderAspirationsScreen();
        showToast("Progreso actualizado.", "success");
    }
};

async function renderJournalEntries() {
    const list = document.getElementById('journal-entries-list');
    if (!list) return;
    const history = await DB.getWellbeingHistory(30); // up to 30 days
    if (history.length > 0) {
        let html = '';
        const emotionEmojis = { sad: '😢', worried: '😕', neutral: '😐', happy: '🙂', excited: '😄' };
        history.forEach(h => {
            if (!h.notes) return;
            const date = new Date(h.created_at).toLocaleDateString();
            const emoji = emotionEmojis[h.emotion] || '😐';
            html += `
                <div style="background: white; padding: 16px; border-radius: 12px; border: 1px solid var(--border-color);">
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.85rem; color:#718096;">
                        <span>${date}</span>
                        <span>Estado: ${emoji}</span>
                    </div>
                    <p style="margin:0; white-space:pre-wrap; line-height:1.5;">${escapeHTML(h.notes)}</p>
                </div>
            `;
        });
        list.innerHTML = html || `<p style="color:#718096;">No hay entradas con texto.</p>`;
    } else {
        list.innerHTML = `<p style="color:#718096;">Tu bitácora está vacía.</p>`;
    }
}

function appendChatBubble(sender, text, isTyping = false) {
    const chatBox = document.getElementById('chat-messages-box');
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender} ${isTyping ? 'typing' : ''}`;
    
    if (isTyping) {
        bubble.innerHTML = `
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        `;
    } else {
        bubble.textContent = text;
    }
    
    chatBox.appendChild(bubble);
    chatBox.scrollTop = chatBox.scrollHeight;
    return bubble;
}

// ----------------------------------------------------
// THEME MANAGEMENT (Custom Warm/Cold psychological colors)
// ----------------------------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem('mentor_360_theme_preference') || 'cold';
    setTheme(savedTheme);
    
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
        const nextTheme = state.theme === 'cold' ? 'warm' : 'cold';
        setTheme(nextTheme);
        showToast(`Tema cambiado a: ${nextTheme === 'cold' ? 'Estabilidad y Confianza (Frío)' : 'Pasión y Extroversión (Cálido)'}`, "success");
    });
}

function setTheme(themeName) {
    state.theme = themeName;
    const container = document.getElementById('app-container');
    container.className = `theme-${themeName}`;
    localStorage.setItem('mentor_360_theme_preference', themeName);
}

// ----------------------------------------------------
// UTILITIES (Offline banner, toasts, helper methods)
// ----------------------------------------------------
function initConnectivity() {
    window.addEventListener('online', () => {
        state.isOnline = true;
        document.getElementById('offline-banner').classList.add('hidden');
        DB.processSyncQueue();
    });

    window.addEventListener('offline', () => {
        state.isOnline = false;
        document.getElementById('offline-banner').classList.remove('hidden');
    });

    // Check on startup
    if (!state.isOnline) {
        document.getElementById('offline-banner').classList.remove('hidden');
    }
}

function showToast(message, type = 'success') {
    // Remove existing toast
    const oldToast = document.querySelector('.toast');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';
    if (type === 'warning') iconName = 'alert-circle';
    
    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span>${message}</span>
    `;
    
    document.getElementById('app-container').appendChild(toast);
    lucide.createIcons();
    
    // Auto dismiss after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideUp 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// ----------------------------------------------------
// MAIN INITIALIZATION
// ----------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
    // Remove initial skeleton/loader after 500ms
    setTimeout(() => {
        document.getElementById('loading-screen').classList.remove('active');
        Router.navigate('scr-01');
    }, 600);

    // Initializations
    DB.initDevice();
    initSupabase();
    initTheme();
    Router.init();
    initFormListeners();
    initConnectivity();
    
    // Draw Lucide icons
    lucide.createIcons();
});

// ----------------------------------------------------
// SYSTEM INTEGRATION TESTS
// ----------------------------------------------------
window.runIntegrationTests = async function() {
    console.log("=== INICIANDO PRUEBAS DE INTEGRACIÓN ===");
    
    // 1. Clear previous test data
    localStorage.removeItem('mentor_tasks');
    localStorage.removeItem('mentor_goals');
    localStorage.removeItem('mentor_wellbeing');
    console.log("1. Base de datos limpiada.");

    // 2. Create Goal
    await DB.saveGoal("Meta de Prueba", 1000, 500);
    const activeGoal = await DB.getActiveGoal();
    console.assert(activeGoal !== null, "Error: La meta no se guardó correctamente");
    console.log("2. Meta creada y leída exitosamente.");

    // 3. Create Tasks
    await DB.addTask("Tarea de Prueba 1", "prioridad");
    await DB.addTask("Tarea de Prueba 2", "repaso");
    const tasks = await DB.getTasks();
    console.assert(tasks.length === 2, "Error: Las tareas no se guardaron correctamente");
    console.log("3. Tareas creadas exitosamente.");

    // 4. Complete a Task
    await DB.completeTask(tasks[0].id);
    const pendingTasks = await DB.getTasks();
    console.assert(pendingTasks.length === 1, "Error: La tarea no se marcó como completada");
    console.log("4. Tarea completada exitosamente.");

    // 5. Register Wellbeing
    await DB.addWellbeing("happy", "active", "Día increíble de pruebas");
    const history = await DB.getWellbeingHistory(7);
    console.assert(history.length === 1, "Error: El bienestar no se registró");
    console.log("5. Registro de bienestar guardado exitosamente.");

    // 6. Test Gamification Stats
    const stats = await DB.getGamificationStats();
    console.assert(stats.streak === 1, "Error: La racha no se calculó correctamente");
    console.log("6. Estadísticas de gamificación validadas:", stats);

    // 7. Refresh UI
    await renderDashboardV2();
    console.log("7. UI del Dashboard renderizada con los nuevos datos.");

    console.log("=== PRUEBAS DE INTEGRACIÓN COMPLETADAS EXITOSAMENTE ===");
    showToast("Pruebas de Integración exitosas. Revisa la consola.", "success");
};
