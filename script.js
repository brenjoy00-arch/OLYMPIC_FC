let userRole = 'player';
let activeColor = 'red';
let currentUser = { first: '', last: '', team: '', age: '', pos: 'Not Set' };
let matchTimer, seconds = 0;

// 1. MATCH TIMER
window.startTimer = () => {
    if (matchTimer) return;
    matchTimer = setInterval(() => {
        seconds++;
        let m = Math.floor(seconds / 60); let s = seconds % 60;
        document.getElementById('match-timer').innerText = `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }, 1000);
};
window.stopTimer = () => { clearInterval(matchTimer); matchTimer = null; };
window.resetTimer = () => { stopTimer(); seconds = 0; document.getElementById('match-timer').innerText = "00:00"; };
window.addExtraTime = () => { seconds += 60; };

// 2. LOGIN LOGIC
window.handleLogin = function(role) {
    const f = document.getElementById('reg-first').value.trim();
    const l = document.getElementById('reg-last').value.trim();
    const t = document.getElementById('reg-team').value;
    const p1 = document.getElementById('reg-pass').value;
    const p2 = document.getElementById('reg-pass-confirm').value;

    if (!f || !t || !p1) return alert("Fill all fields!");
    if (p1 !== p2) return alert("Passwords don't match!");

    if (f.toLowerCase() === 'breanna' && l.toLowerCase() === 'dodds') role = 'coach';

    userRole = role;
    currentUser = { first: f, last: l, team: t, age: document.getElementById('reg-age').value || "--", pos: "Not Set" };
    document.body.className = `user-${role}`;
    
    document.getElementById('user-welcome').innerText = `HELLO, ${f.toUpperCase()}!`;
    document.getElementById('team-display').innerText = `OLYMPIC FC • ${t}`;
    
    updateProfileUI();
    document.getElementById('screen-auth').classList.add('hidden');
    document.getElementById('screen-main').classList.remove('hidden');
    initTactics();
};

// 3. HOME TAB UPDATES
window.updateMatchDisplay = () => {
    const opp = document.getElementById('coach-opp-update').value;
    if (opp) document.getElementById('opp-name').innerText = opp.toUpperCase();
};
window.addGoal = () => {
    const name = document.getElementById('goal-input').value; if (!name) return;
    const time = document.getElementById('match-timer').innerText;
    document.getElementById('goal-list').insertAdjacentHTML('beforeend', `<div class="flex justify-between items-center bg-gray-50 p-2 rounded-lg border-l-4 border-red-600"><span class="text-[10px] font-black uppercase"><i class="fas fa-futbol mr-2 text-red-600"></i>${name}</span><span class="text-[9px] font-bold text-gray-400">${time}</span></div>`);
    document.getElementById('goal-input').value = "";
};

// 4. MESSAGES & POLLS
window.postMessage = () => {
    const val = document.getElementById('chat-input').value; if (!val) return;
    document.getElementById('chat-feed').insertAdjacentHTML('afterbegin', `<div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"><p class="text-[9px] font-black text-red-600 uppercase mb-1">${currentUser.first}</p><p class="text-xs text-slate-700">${val}</p></div>`);
    document.getElementById('chat-input').value = "";
};
window.togglePollModal = () => document.getElementById('poll-modal').classList.toggle('hidden');
window.addPollFromInput = (title) => {
    if (!title) return;
    document.getElementById('chat-feed').insertAdjacentHTML('afterbegin', `<div class="bg-white p-5 rounded-3xl border-2 border-slate-800"><p class="text-sm font-black mb-4 uppercase italic">${title}</p><div class="flex space-x-2"><button class="flex-grow p-3 bg-red-600 text-white text-[10px] font-black rounded-xl uppercase shadow-md">Yes / Available</button><button class="flex-grow p-3 bg-gray-100 text-[10px] font-black rounded-xl uppercase">No / Unavailable</button></div></div>`);
    togglePollModal();
};

// 5. JERSEY TACTICS
function initTactics() {
    const pitch = document.getElementById('tactical-pitch');
    pitch.onclick = function(e) {
        if (userRole !== 'coach' || e.target.closest('.jersey')) return;
        const rect = pitch.getBoundingClientRect();
        const init = prompt("Player Initials:");
        if (!init) return;
        const jersey = document.createElement('div');
        jersey.className = `jersey ${activeColor}`;
        jersey.style.left = `${e.clientX - rect.left - 22}px`; jersey.style.top = `${e.clientY - rect.top - 22}px`;
        jersey.innerHTML = `<span>${init.toUpperCase().substring(0, 2)}</span>`;
        jersey.onclick = (ev) => { ev.stopPropagation(); if(confirm("Remove?")) jersey.remove(); };
        pitch.appendChild(jersey);
    };
}
window.setMarkerColor = (c) => activeColor = c;
window.clearMarkers = () => document.querySelectorAll('.jersey').forEach(j => j.remove());

// 6. DRILL VAULT
window.addDrill = () => {
    const t = document.getElementById('drill-title').value; if (!t) return;
    const v = document.getElementById('drill-video').files[0];
    let vHtml = v ? `<video controls class="w-full rounded-xl mt-3"><source src="${URL.createObjectURL(v)}" type="video/mp4"></video>` : '';
    document.getElementById('drill-feed').insertAdjacentHTML('afterbegin', `<div class="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100"><h4 class="font-black text-sm uppercase text-red-600">${t}</h4><p class="text-[11px] text-slate-600 mt-1">${document.getElementById('drill-notes').value}</p>${vHtml}</div>`);
};

// 7. PROFILE & UI
function updateProfileUI() {
    document.getElementById('prof-name').innerText = `${currentUser.first} ${currentUser.last}`;
    document.getElementById('prof-team-display').innerText = `OLYMPIC FC: ${currentUser.team}`;
    document.getElementById('prof-pos-display').innerText = `Position: ${currentUser.pos}`;
    document.getElementById('prof-age-display').innerText = `Age: ${currentUser.age}`;
    document.getElementById('prof-initials').innerText = currentUser.first.substring(0,2).toUpperCase();
}
window.toggleProfileEdit = () => { document.getElementById('profile-view').classList.toggle('hidden'); document.getElementById('profile-edit').classList.toggle('hidden'); };
window.saveProfile = () => { currentUser.pos = document.getElementById('edit-pos').value || "Not Set"; updateProfileUI(); toggleProfileEdit(); };
window.uploadPhoto = (input) => {
    if (input.files && input.files[0]) {
        const r = new FileReader(); r.onload = (e) => { 
            const img = `<img src="${e.target.result}" class="w-full h-full object-cover">`;
            document.getElementById('prof-img-box').innerHTML = img; document.getElementById('header-img').innerHTML = img;
        }; r.readAsDataURL(input.files[0]);
    }
};
window.showTab = (id, btn) => {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.replace('text-red-600', 'text-gray-300'));
    if (btn) btn.classList.replace('text-gray-300', 'text-red-600');
};
window.logout = () => location.reload();
window.setSlot = (el) => { if(userRole === 'coach') { const n = prompt("Name:"); if(n) el.innerText = n.toUpperCase().substring(0,3); }};
