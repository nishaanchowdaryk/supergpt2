import fs from 'fs';

const jsContent = `
// State Management
const STATE = {
    paper: JSON.parse(localStorage.getItem('supergpt_phd_paper')) || { loaded: false, title: '', pages: 0, words: 0 },
    journey: JSON.parse(localStorage.getItem('supergpt_phd_journey')) || {
        activeStage: 1,
        stages: [
            { id: 0, name: 'Topic Selection', completed: true, tasks: [] },
            { id: 1, name: 'Literature Review', completed: false, tasks: [
                { id: 't1', text: 'Initial search done', done: true },
                { id: 't2', text: '12 papers collected', done: true },
                { id: 't3', text: 'Synthesis in progress', done: false },
                { id: 't4', text: 'Gaps identified', done: false }
            ]},
            { id: 2, name: 'Methodology', completed: false, tasks: [] },
            { id: 3, name: 'Data Collection', completed: false, tasks: [] },
            { id: 4, name: 'Writing & Drafting', completed: false, tasks: [] },
            { id: 5, name: 'Citation & References', completed: false, tasks: [] },
            { id: 6, name: 'Peer Review & Submission', completed: false, tasks: [] }
        ]
    },
    citations: JSON.parse(localStorage.getItem('supergpt_phd_citations')) || [],
    config: JSON.parse(localStorage.getItem('supergpt_phd_config')) || {
        body: 'UGC',
        citationStyle: 'APA 7th',
        language: { primary: 'English', regional: 'None' },
        skills: {
            academicTone: true,
            apaFormat: true,
            researchMode: true,
            plagiarismCheck: true,
            multilingual: true
        },
        paper: { autoRef: true, autoSuggest: true }
    },
    messages: JSON.parse(localStorage.getItem('supergpt_phd_messages')) || [],
    activeTool: null
};

const TOOLS = [
    { id: 'paper-analyzer', icon: '🔬', name: 'Paper Analyzer' },
    { id: 'citation-manager', icon: '📝', name: 'Citation Manager' },
    { id: 'literature-review', icon: '📚', name: 'Literature Review Writer' },
    { id: 'gap-finder', icon: '🔍', name: 'Research Gap Finder' },
    { id: 'thesis-outline', icon: '🏗️', name: 'Thesis Outline Builder' },
    { id: 'grant-proposal', icon: '💰', name: 'Grant Proposal Writer' },
    { id: 'peer-review', icon: '👥', name: 'Peer Review Simulator' },
    { id: 'abstract-writer', icon: '📋', name: 'Abstract Writer' },
    { id: 'plagiarism-rewriter', icon: '🔄', name: 'Plagiarism Rewriter' },
    { id: 'data-stats', icon: '📊', name: 'Data & Stats Analyzer' }
];

const SKILLS = [
    { id: 'academicTone', icon: '🎓', name: 'Academic Tone' },
    { id: 'apaFormat', icon: '📖', name: 'APA Formatter' },
    { id: 'researchMode', icon: '🔬', name: 'Research Mode' },
    { id: 'plagiarismCheck', icon: '🔍', name: 'Plagiarism Check' },
    { id: 'multilingual', icon: '🌐', name: 'Multilingual' }
];

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderPaperWorkspace();
    renderJourney();
    renderQuickTools();
    renderActiveSkills();
    renderChatMessages();
    syncConfigUI();
    
    // Auto-resize textarea
    const textarea = document.getElementById('chat-input');
    textarea.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });
});

// --- Paper Workspace ---
function simulateUpload() {
    const uploadState = document.getElementById('upload-state');
    const uploadGhost = document.getElementById('upload-ghost');
    
    uploadState.innerHTML = \`<div class="animate-pulse flex flex-col items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary mb-2 animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg><span class="text-[13px] font-semibold text-primary">Processing paper...</span></div>\`;
    
    setTimeout(() => {
        STATE.paper = {
            loaded: true,
            title: 'The Impact of AI on Academic Performance',
            pages: 24,
            words: 8247
        };
        saveState('paper');
        renderPaperWorkspace();
        
        // Send AI message
        setTimeout(() => {
            appendAIBubble("I've loaded your paper **'The Impact of AI on Academic Performance'**. I can now provide personalized analysis. What would you like to work on?");
        }, 500);
    }, 1500);
}

function removePaper() {
    STATE.paper = { loaded: false, title: '', pages: 0, words: 0 };
    saveState('paper');
    renderPaperWorkspace();
}

function renderPaperWorkspace() {
    const uploadState = document.getElementById('upload-state');
    const uploadGhost = document.getElementById('upload-ghost');
    const loadedState = document.getElementById('loaded-state');
    
    if (STATE.paper.loaded) {
        uploadState.classList.add('hidden');
        uploadGhost.classList.add('hidden');
        loadedState.classList.remove('hidden');
        
        // Animate in
        setTimeout(() => {
            document.getElementById('paper-card').classList.remove('translate-y-[-8px]', 'opacity-0');
        }, 50);
        
        // Update tool buttons
        renderQuickTools();
    } else {
        uploadState.classList.remove('hidden');
        uploadGhost.classList.remove('hidden');
        loadedState.classList.add('hidden');
        
        // Reset upload state HTML
        uploadState.innerHTML = \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-muted mb-1"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v6"/><path d="m9 15 3-3 3 3"/></svg>
        <span class="text-[13px] font-semibold text-primary">Upload your research paper</span>
        <span class="text-[11px] text-muted">PDF, DOCX, TXT — max 20MB</span>\`;
        
        document.getElementById('paper-card').classList.add('translate-y-[-8px]', 'opacity-0');
        renderQuickTools();
    }
}

// --- Research Journey ---
function renderJourney() {
    const container = document.getElementById('journey-stages');
    container.innerHTML = '';
    
    STATE.journey.stages.forEach((stage, index) => {
        const isActive = index === STATE.journey.activeStage;
        const isCompleted = stage.completed;
        
        let circleHtml = '';
        if (isCompleted) {
            circleHtml = \`<div class="w-4 h-4 rounded-full bg-[#D97757] flex items-center justify-center flex-shrink-0 z-10 transform transition-transform duration-300 hover:scale-110"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>\`;
        } else if (isActive) {
            circleHtml = \`<div class="w-4 h-4 rounded-full border-2 border-[#D97757] bg-white flex items-center justify-center flex-shrink-0 z-10"><div class="w-1.5 h-1.5 bg-[#D97757] rounded-full animate-pulse-dot"></div></div>\`;
        } else {
            circleHtml = \`<div class="w-4 h-4 rounded-full border-2 border-[#E8E5E1] bg-white flex items-center justify-center flex-shrink-0 z-10"><span class="text-[8px] font-bold text-muted">\${index + 1}</span></div>\`;
        }
        
        let contentHtml = \`<div class="text-[13px] font-semibold \${isCompleted || isActive ? 'text-primary' : 'text-muted'}">\${stage.name}</div>\`;
        
        if (isActive && stage.tasks.length > 0) {
            const completedTasks = stage.tasks.filter(t => t.done).length;
            const progress = (completedTasks / stage.tasks.length) * 100;
            
            let tasksHtml = stage.tasks.map((task, tIndex) => \`
                <div class="flex items-start gap-1.5 mt-1.5 cursor-pointer group" onclick="toggleTask(\${index}, \${tIndex}, event)">
                    <div class="w-3 h-3 mt-0.5 rounded-sm border \${task.done ? 'bg-[#D97757] border-[#D97757]' : 'border-[#E8E5E1] group-hover:border-[#D97757]'} flex items-center justify-center flex-shrink-0 transition-colors">
                        \${task.done ? '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                    </div>
                    <span class="text-[11px] \${task.done ? 'text-muted line-through' : 'text-secondary'} leading-tight">\${task.text}</span>
                </div>
            \`).join('');
            
            contentHtml += \`
                <div class="mt-2 mb-1 w-full h-1 bg-[#E8E5E1] rounded-full overflow-hidden">
                    <div class="h-full bg-[#D97757] transition-all duration-500 ease-out" style="width: \${progress}%"></div>
                </div>
                <div class="flex flex-col gap-0.5 mb-2">
                    \${tasksHtml}
                </div>
                <button class="text-[11px] text-[#D97757] font-semibold hover:underline mt-1" onclick="continueStage(\${index}, event)">Continue →</button>
            \`;
        }
        
        container.innerHTML += \`
            <div class="flex gap-3 cursor-pointer group" onclick="selectStage(\${index})">
                \${circleHtml}
                <div class="flex-1 pt-0.5">
                    \${contentHtml}
                </div>
            </div>
        \`;
    });
}

function toggleTask(stageIndex, taskIndex, event) {
    event.stopPropagation();
    const stage = STATE.journey.stages[stageIndex];
    stage.tasks[taskIndex].done = !stage.tasks[taskIndex].done;
    
    // Check if all done
    const allDone = stage.tasks.every(t => t.done);
    if (allDone) {
        stage.completed = true;
        if (stageIndex < STATE.journey.stages.length - 1) {
            STATE.journey.activeStage = stageIndex + 1;
        }
    } else {
        stage.completed = false;
    }
    
    saveState('journey');
    renderJourney();
}

function selectStage(index) {
    if (STATE.journey.activeStage !== index) {
        STATE.journey.activeStage = index;
        saveState('journey');
        renderJourney();
        
        const stageName = STATE.journey.stages[index].name;
        appendUserBubble(\`I'm working on stage: \${stageName}. What should I focus on?\`);
        
        setTimeout(() => {
            appendAIBubble(\`For **\${stageName}**, I recommend starting with the Quick Tools. I've highlighted the most relevant ones for this stage.\`);
        }, 1000);
    }
}

function continueStage(index, event) {
    event.stopPropagation();
    const stageName = STATE.journey.stages[index].name;
    appendUserBubble(\`Let's continue working on \${stageName}.\`);
    
    setTimeout(() => {
        appendAIBubble(\`Great. Let's pick up where we left off with **\${stageName}**.\`);
    }, 1000);
}

// --- Quick Tools ---
function renderQuickTools() {
    const container = document.getElementById('quick-tools-list');
    container.innerHTML = '';
    
    TOOLS.forEach(tool => {
        const isActive = STATE.activeTool === tool.id;
        const paperBadge = STATE.paper.loaded ? \`<span class="text-[10px] text-[#D97757] italic ml-auto mr-2">Using your paper</span>\` : '';
        
        container.innerHTML += \`
            <button onclick="openTool('\${tool.id}')" class="w-full h-[36px] px-3 bg-white border \${isActive ? 'border-[#D97757] bg-[#F5E6DF]' : 'border-[#E8E5E1] hover:border-[#D97757] hover:shadow-sm'} rounded-lg flex items-center transition-all group">
                <span class="text-[16px] mr-2">\${tool.icon}</span>
                <span class="text-[13px] font-medium \${isActive ? 'text-[#D97757]' : 'text-primary group-hover:text-[#D97757]'}">\${tool.name}</span>
                \${paperBadge}
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${isActive ? 'text-[#D97757]' : 'text-muted group-hover:text-[#D97757]'} \${STATE.paper.loaded ? '' : 'ml-auto'}"><path d="m9 18 6-6-6-6"/></svg>
            </button>
        \`;
    });
}

// --- Active Skills ---
function renderActiveSkills() {
    const container = document.getElementById('active-skills-list');
    const toolbarContainer = document.getElementById('extensions-toolbar');
    const modalContainer = document.getElementById('modal-skills-list');
    
    container.innerHTML = '';
    let toolbarHtml = '';
    modalContainer.innerHTML = '';
    
    let activeCount = 0;
    
    SKILLS.forEach(skill => {
        const isOn = STATE.config.skills[skill.id];
        if (isOn) activeCount++;
        
        // Sidebar pills
        container.innerHTML += \`
            <button onclick="toggleSkill('\${skill.id}')" class="border \${isOn ? 'border-[#E8E5E1] bg-white' : 'border-transparent bg-transparent opacity-50'} rounded-md p-1.5 flex items-center justify-between hover:bg-[#F9F8F7] transition-colors" title="\${skill.name}">
                <div class="flex items-center gap-1.5 overflow-hidden">
                    <span class="text-[14px] flex-shrink-0">\${skill.icon}</span>
                    <span class="text-[11px] font-medium text-secondary truncate">\${skill.name}</span>
                </div>
                <div class="w-1.5 h-1.5 rounded-full \${isOn ? 'bg-green-500' : 'bg-gray-300'} flex-shrink-0 ml-1"></div>
            </button>
        \`;
        
        // Toolbar pills
        if (isOn) {
            toolbarHtml += \`<span class="px-2.5 py-1 bg-[#F5E6DF] text-[#D97757] rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer hover:bg-[#EACFC2] transition-colors" onclick="toggleSkill('\${skill.id}')">\${skill.icon} \${skill.name} — ON</span>\`;
        }
        
        // Modal toggles
        modalContainer.innerHTML += \`
            <div class="flex items-center justify-between p-2 hover:bg-[#F9F8F7] rounded-md transition-colors">
                <div class="flex items-center gap-2">
                    <span class="text-[16px]">\${skill.icon}</span>
                    <span class="text-[13px] font-medium text-primary">\${skill.name}</span>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" class="sr-only peer" \${isOn ? 'checked' : ''} onchange="toggleSkill('\${skill.id}')">
                    <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D97757]"></div>
                </label>
            </div>
        \`;
    });
    
    // Add context badge to toolbar
    toolbarHtml += \`<span class="px-2.5 py-1 bg-[#F1EFEc] text-secondary rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer hover:bg-[#E8E5E1] transition-colors" onclick="openConfigModal()">🇮🇳 \${STATE.config.body} Context</span>\`;
    toolbarHtml += \`<button onclick="openConfigModal()" class="px-2.5 py-1 border border-dashed border-[#E8E5E1] text-muted hover:text-primary hover:border-primary rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors">+ Skills</button>\`;
    
    toolbarContainer.innerHTML = toolbarHtml;
    
    // Update counts
    document.getElementById('active-skills-count').textContent = \`\${activeCount} skills active\`;
}

function toggleSkill(skillId) {
    STATE.config.skills[skillId] = !STATE.config.skills[skillId];
    saveState('config');
    renderActiveSkills();
}

// --- Chat Logic ---
function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
}

function handleInput(textarea) {
    const val = textarea.value;
    if (val.startsWith('/')) {
        showSlashMenu(val.substring(1));
    } else {
        hideSlashMenu();
    }
}

function handleSend() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;
    
    input.value = '';
    input.style.height = 'auto';
    hideSlashMenu();
    
    appendUserBubble(text);
    
    // Hide welcome state if visible
    document.getElementById('welcome-state').classList.add('hidden');
    
    showTypingIndicator();
    
    setTimeout(() => {
        hideTypingIndicator();
        const response = getMockResponse(text);
        appendAIBubble(response.text);
        
        if (response.tool) {
            setTimeout(() => {
                appendToolTriggerCard(response.tool);
            }, 500);
        }
    }, 1500);
}

function sendPredefinedMessage(text) {
    document.getElementById('chat-input').value = text;
    handleSend();
}

function appendUserBubble(text) {
    const container = document.getElementById('messages-container');
    const html = \`
        <div class="message-bubble user-message">
            <div class="avatar user-avatar">NS</div>
            <div class="prose max-w-none text-[14px]">\${marked.parse(text)}</div>
        </div>
    \`;
    container.insertAdjacentHTML('beforeend', html);
    scrollToBottom();
    
    STATE.messages.push({ role: 'user', text });
    saveState('messages');
}

function appendAIBubble(text) {
    const container = document.getElementById('messages-container');
    const html = \`
        <div class="message-bubble ai-message">
            <div class="avatar ai-avatar">🎓</div>
            <div class="prose max-w-none text-[14px]">\${marked.parse(text)}</div>
        </div>
    \`;
    container.insertAdjacentHTML('beforeend', html);
    scrollToBottom();
    
    STATE.messages.push({ role: 'ai', text });
    saveState('messages');
}

function appendToolTriggerCard(toolId) {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;
    
    const container = document.getElementById('messages-container');
    const html = \`
        <div class="self-start ml-8 mt-[-12px] mb-2 animate-slideUpFade">
            <button onclick="openTool('\${tool.id}')" class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-[#D97757] rounded-lg px-4 py-2.5 flex items-center gap-3 hover:shadow-md transition-all group">
                <span class="text-[18px]">\${tool.icon}</span>
                <span class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">\${tool.name}</span>
                <span class="text-[11px] text-muted ml-2 flex items-center gap-1">Opening in right panel <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></span>
            </button>
        </div>
    \`;
    container.insertAdjacentHTML('beforeend', html);
    scrollToBottom();
}

function showTypingIndicator() {
    document.getElementById('typing-indicator').classList.remove('hidden');
    scrollToBottom();
}

function hideTypingIndicator() {
    document.getElementById('typing-indicator').classList.add('hidden');
}

function scrollToBottom() {
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderChatMessages() {
    const container = document.getElementById('messages-container');
    container.innerHTML = '';
    
    if (STATE.messages.length > 0) {
        document.getElementById('welcome-state').classList.add('hidden');
        STATE.messages.forEach(msg => {
            if (msg.role === 'user') {
                container.innerHTML += \`
                    <div class="message-bubble user-message">
                        <div class="avatar user-avatar">NS</div>
                        <div class="prose max-w-none text-[14px]">\${marked.parse(msg.text)}</div>
                    </div>
                \`;
            } else {
                container.innerHTML += \`
                    <div class="message-bubble ai-message">
                        <div class="avatar ai-avatar">🎓</div>
                        <div class="prose max-w-none text-[14px]">\${marked.parse(msg.text)}</div>
                    </div>
                \`;
            }
        });
        scrollToBottom();
    }
}

// --- Mock Responses ---
function getMockResponse(text) {
    const lower = text.toLowerCase();
    
    if (lower.includes('abstract')) {
        return {
            text: \`I'll rewrite your abstract following **\${STATE.config.body} guidelines** (250 words max, structured format):

---
**ABSTRACT** *(Revised — \${STATE.config.body} Compliant)*

**Background:** The integration of artificial intelligence in higher education has emerged as a transformative pedagogical paradigm, yet empirical evidence regarding its impact on academic performance remains limited, particularly within the Indian university context.

**Objectives:** This study investigates the influence of AI-powered learning tools on academic performance, engagement, and learning outcomes among undergraduate students in Indian private universities.

**Methodology:** Employing a mixed-methods design, data were collected from 240 undergraduate students across three universities in Hyderabad using structured questionnaires and semi-structured interviews (n=18). Statistical analyses included ANOVA, multiple regression, and thematic coding.

**Results:** Findings indicate a statistically significant improvement in academic performance (F=14.23, p<0.001) among AI tool users. Engagement scores increased by 31.4% compared to control groups. Qualitative data revealed three emergent themes: accessibility, cognitive offloading, and dependency concerns.

**Conclusion:** AI integration demonstrates measurable academic benefits; however, institutional frameworks under \${STATE.config.body} guidelines must address ethical usage policies and digital equity to ensure sustainable implementation.

**Keywords:** Artificial Intelligence, Academic Performance, Higher Education, EdTech, \${STATE.config.body}, Mixed Methods
---

**Word count: 189 / 250** ✅ \${STATE.config.body} compliant

Applied skills: 🎓 Academic Tone + 📖 \${STATE.config.citationStyle} Formatter

Want me to also open the **Abstract Writer tool** in the right panel to fine-tune this further?\`,
            tool: 'abstract-writer'
        };
    }
    
    if (lower.includes('gap')) {
        return {
            text: \`Running **Research Gap Finder** on your paper and cross-referencing with current literature in AI + Indian Higher Education...

Here are the critical gaps I've identified:

**🔴 Critical Gaps (High Opportunity)**

**Gap 1: Regional disparity in AI adoption**
No study has examined AI tool adoption differences between Tier-1 cities (Hyderabad, Mumbai) vs Tier-2/3 institutions under \${STATE.config.body} jurisdiction. Your paper's Hyderabad sample creates an opportunity here.
*Opportunity score: ★★★★★*

**Gap 2: Long-term retention impact**
Existing studies (including yours) measure immediate performance gains. Zero longitudinal studies (>1 year) exist for Indian undergraduate populations.
*Opportunity score: ★★★★☆*

Shall I generate a **research proposal outline** targeting Gap 1? It would strengthen your thesis significantly.\`,
            tool: 'gap-finder'
        };
    }
    
    if (lower.includes('cite') || lower.includes('citation')) {
        return {
            text: \`Opening **Citation Manager** in the right panel with your paper context pre-loaded...

Here are verified citations for the gaps we discussed, formatted in **\${STATE.config.citationStyle}**:

**For Gap 1 (Regional AI Disparity):**
Sharma, R., & Patel, A. K. (2022). Digital divide in AI-enhanced learning: A comparative study of Indian urban and rural universities. *Journal of Educational Technology & Society*, 25(3), 112–128.

Reddy, V., & Krishnan, S. (2023). Technology adoption in Tier-2 Indian institutions: Barriers and enablers. *Indian Journal of Educational Research*, 18(2), 45–67.

All formatted correctly. I've added them to your citation library.\`,
            tool: 'citation-manager'
        };
    }
    
    if (lower.includes('analyze') || lower.includes('overview')) {
        return {
            text: \`I've analyzed your paper **'The Impact of AI on Academic Performance'**. Here's my assessment:

**✅ Strengths**
1. **Clear research question** — Well-defined scope focusing on undergraduate students across 3 universities
2. **Mixed-methods approach** — Strong triangulation combining quantitative surveys (n=240) with qualitative interviews (n=18)
3. **Theoretical grounding** — Effective use of TAM (Technology Acceptance Model) as framework

**⚠️ Areas for Improvement**
1. **Limited generalizability** — Sample restricted to 3 private universities in Hyderabad; \${STATE.config.body} reviewers may flag this
2. **Literature gap** — Missing key Indian studies: Sharma et al. (2022) and Reddy & Krishnan (2023) are directly relevant
3. **Abstract** — Exceeds \${STATE.config.body}'s 250-word limit by 47 words

**💡 Immediate Actions**
- Run the **Research Gap Finder** to identify missing literature
- Use **Abstract Writer** to trim to \${STATE.config.body} guidelines\`,
            tool: 'paper-analyzer'
        };
    }
    
    return {
        text: \`I can certainly help with that. As your PhD Assistant specialized in \${STATE.config.body} guidelines, I recommend we use one of our dedicated tools for the best result. Would you like me to open the relevant tool in the right panel?\`
    };
}

// --- Slash Commands ---
const SLASH_COMMANDS = [
    { cmd: 'analyze', desc: 'Analyze uploaded paper', icon: '🔬', tool: 'paper-analyzer' },
    { cmd: 'cite', desc: 'Generate citation', icon: '📝', tool: 'citation-manager' },
    { cmd: 'review', desc: 'Get literature review', icon: '📚', tool: 'literature-review' },
    { cmd: 'gaps', desc: 'Find research gaps', icon: '🔍', tool: 'gap-finder' },
    { cmd: 'outline', desc: 'Build thesis outline', icon: '🏗️', tool: 'thesis-outline' },
    { cmd: 'abstract', desc: 'Write/improve abstract', icon: '📋', tool: 'abstract-writer' },
    { cmd: 'grant', desc: 'Write grant proposal', icon: '💰', tool: 'grant-proposal' },
    { cmd: 'simulate', desc: 'Simulate peer review', icon: '👥', tool: 'peer-review' },
    { cmd: 'rewrite', desc: 'Plagiarism rewriter', icon: '🔄', tool: 'plagiarism-rewriter' },
    { cmd: 'stats', desc: 'Analyze data/stats', icon: '📊', tool: 'data-stats' },
    { cmd: 'ugc', desc: 'Set UGC guidelines', icon: '🇮🇳', action: () => changeAcademicBody('UGC') },
    { cmd: 'icmr', desc: 'Set ICMR format', icon: '🇮🇳', action: () => changeAcademicBody('ICMR') },
    { cmd: 'dst', desc: 'Set DST format', icon: '🇮🇳', action: () => changeAcademicBody('DST') }
];

function showSlashMenu(query) {
    const menu = document.getElementById('slash-menu');
    const itemsContainer = document.getElementById('slash-menu-items');
    
    const filtered = SLASH_COMMANDS.filter(c => c.cmd.includes(query.toLowerCase()));
    
    if (filtered.length === 0) {
        hideSlashMenu();
        return;
    }
    
    itemsContainer.innerHTML = filtered.map((c, i) => \`
        <button class="w-full text-left px-4 py-2 hover:bg-[#F9F8F7] flex items-center gap-3 transition-colors \${i === 0 ? 'bg-[#F5E6DF]' : ''}" onclick="executeSlashCommand('\${c.cmd}')">
            <span class="text-[16px]">\${c.icon}</span>
            <div>
                <div class="text-[13px] font-semibold text-primary">/\${c.cmd}</div>
                <div class="text-[11px] text-muted">\${c.desc}</div>
            </div>
        </button>
    \`).join('');
    
    menu.classList.remove('hidden');
}

function hideSlashMenu() {
    document.getElementById('slash-menu').classList.add('hidden');
}

function toggleSlashMenu() {
    const menu = document.getElementById('slash-menu');
    if (menu.classList.contains('hidden')) {
        document.getElementById('chat-input').value = '/';
        showSlashMenu('');
        document.getElementById('chat-input').focus();
    } else {
        hideSlashMenu();
    }
}

function executeSlashCommand(cmdStr) {
    const cmd = SLASH_COMMANDS.find(c => c.cmd === cmdStr);
    if (!cmd) return;
    
    document.getElementById('chat-input').value = '';
    hideSlashMenu();
    
    if (cmd.tool) {
        openTool(cmd.tool);
        appendUserBubble(\`Let's use the \${cmd.desc} tool.\`);
        setTimeout(() => {
            appendAIBubble(\`Opening **\${cmd.icon} \${TOOLS.find(t=>t.id===cmd.tool).name}** in the right panel.\`);
        }, 500);
    } else if (cmd.action) {
        cmd.action();
    }
}

// --- Tool Panel ---
function openTool(toolId) {
    STATE.activeTool = toolId;
    renderQuickTools();
    
    const panel = document.getElementById('right-panel-container');
    const defaultState = document.getElementById('tool-default-state');
    const dynamicContainer = document.getElementById('dynamic-tool-container');
    const headerTitle = document.getElementById('tool-header-title');
    
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;
    
    headerTitle.innerHTML = \`<span class="text-[18px]">\${tool.icon}</span> \${tool.name}\`;
    
    defaultState.classList.add('hidden');
    dynamicContainer.classList.remove('hidden');
    
    dynamicContainer.innerHTML = getToolHTML(toolId);
    
    // Slide in
    panel.classList.remove('translate-x-full');
}

function closeToolPanel() {
    STATE.activeTool = null;
    renderQuickTools();
    
    const panel = document.getElementById('right-panel-container');
    panel.classList.add('translate-x-full');
    
    setTimeout(() => {
        document.getElementById('tool-default-state').classList.remove('hidden');
        document.getElementById('dynamic-tool-container').classList.add('hidden');
        document.getElementById('tool-header-title').innerHTML = '';
    }, 300);
}

function getToolHTML(toolId) {
    const paperBanner = STATE.paper.loaded ? \`
        <div class="bg-[#F5E6DF] border border-[#D97757]/30 rounded-lg p-2.5 flex items-center gap-2 mb-4">
            <span class="text-[14px] text-[#D97757]">✓</span>
            <span class="text-[12px] text-[#D97757] font-medium truncate">Using: \${STATE.paper.title}</span>
        </div>
    \` : '';

    switch(toolId) {
        case 'paper-analyzer':
            return \`
                \${paperBanner}
                <div class="bg-white border border-[#E8E5E1] rounded-lg p-4 shadow-sm mb-4">
                    <h3 class="text-[12px] font-bold text-primary mb-3">Analysis Options</h3>
                    <div class="grid grid-cols-2 gap-2 mb-4">
                        <label class="flex items-center gap-2 text-[12px] text-secondary cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> Summary</label>
                        <label class="flex items-center gap-2 text-[12px] text-secondary cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> Key Findings</label>
                        <label class="flex items-center gap-2 text-[12px] text-secondary cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> Gaps</label>
                        <label class="flex items-center gap-2 text-[12px] text-secondary cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> Methodology</label>
                        <label class="flex items-center gap-2 text-[12px] text-secondary cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> Citations</label>
                        <label class="flex items-center gap-2 text-[12px] font-bold text-[#D97757] cursor-pointer"><input type="checkbox" checked class="accent-[#D97757]"> \${STATE.config.body} Check</label>
                    </div>
                    <button class="w-full h-[40px] bg-[#D97757] text-white rounded-lg font-semibold hover:bg-[#C4623E] transition-colors">🔬 Analyze Paper</button>
                </div>
                
                <div class="flex gap-2 overflow-x-auto no-scrollbar mb-4 border-b border-[#E8E5E1] pb-1">
                    <button class="px-3 py-1.5 text-[12px] font-medium text-muted hover:text-primary whitespace-nowrap">Summary</button>
                    <button class="px-3 py-1.5 text-[12px] font-medium text-muted hover:text-primary whitespace-nowrap">Findings</button>
                    <button class="px-3 py-1.5 text-[12px] font-medium text-muted hover:text-primary whitespace-nowrap">Gaps</button>
                    <button class="px-3 py-1.5 text-[12px] font-bold text-[#D97757] border-b-2 border-[#D97757] whitespace-nowrap">\${STATE.config.body} Check</button>
                </div>
                
                <div class="bg-white border border-[#E8E5E1] rounded-lg p-4 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-[13px] font-bold text-primary">\${STATE.config.body} Compliance</h3>
                        <span class="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-[10px] font-bold">6/8 Met</span>
                    </div>
                    <div class="flex flex-col gap-3 text-[12px]">
                        <div class="flex items-start gap-2"><span class="text-green-500 mt-0.5">✅</span><span class="text-secondary">Abstract word count (189/250)</span></div>
                        <div class="flex items-start gap-2"><span class="text-green-500 mt-0.5">✅</span><span class="text-secondary">Keywords present (6 keywords)</span></div>
                        <div class="flex items-start gap-2"><span class="text-orange-500 mt-0.5">⚠️</span><span class="text-secondary">Title page format — missing institution code</span></div>
                        <div class="flex items-start gap-2 animate-pulse"><span class="text-red-500 mt-0.5">❌</span><span class="text-primary font-medium">Certificate page — not included</span></div>
                        <div class="flex items-start gap-2"><span class="text-green-500 mt-0.5">✅</span><span class="text-secondary">Table of contents present</span></div>
                        <div class="flex items-start gap-2"><span class="text-orange-500 mt-0.5">⚠️</span><span class="text-secondary">Page margins — right margin 2.5cm (should be 3cm)</span></div>
                        <div class="flex items-start gap-2"><span class="text-green-500 mt-0.5">✅</span><span class="text-secondary">Font size (12pt Times New Roman)</span></div>
                        <div class="flex items-start gap-2 animate-pulse"><span class="text-red-500 mt-0.5">❌</span><span class="text-primary font-medium">Plagiarism certificate — not attached</span></div>
                    </div>
                    <button class="mt-4 w-full h-[32px] border border-[#D97757] text-[#D97757] rounded-md font-semibold hover:bg-[#F5E6DF] transition-colors text-[12px]">Fix Issues →</button>
                </div>
            \`;
        case 'gap-finder':
            return \`
                \${paperBanner}
                <div class="bg-white border border-[#E8E5E1] rounded-lg p-4 shadow-sm mb-4">
                    <div class="flex gap-2 mb-4">
                        <button class="flex-1 py-1.5 border border-[#D97757] bg-[#F5E6DF] text-[#D97757] rounded-md text-[12px] font-medium">5 Years</button>
                        <button class="flex-1 py-1.5 border border-[#E8E5E1] text-secondary rounded-md text-[12px] font-medium">10 Years</button>
                        <button class="flex-1 py-1.5 border border-[#E8E5E1] text-secondary rounded-md text-[12px] font-medium">All Time</button>
                    </div>
                    <button class="w-full h-[40px] bg-[#D97757] text-white rounded-lg font-semibold hover:bg-[#C4623E] transition-colors">🔍 Find Gaps</button>
                </div>
                
                <div class="flex flex-col gap-3">
                    <div class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-red-500 rounded-lg p-3 shadow-sm">
                        <div class="flex justify-between items-start mb-1">
                            <h4 class="text-[13px] font-bold text-primary">Regional AI Disparity</h4>
                            <span class="text-[10px] text-red-500 font-bold uppercase">Critical</span>
                        </div>
                        <p class="text-[11px] text-secondary mb-2">No study has examined AI tool adoption differences between Tier-1 cities vs Tier-2/3 institutions under \${STATE.config.body} jurisdiction.</p>
                        <div class="flex justify-between items-center">
                            <span class="text-[12px] text-yellow-400">★★★★★</span>
                            <button class="text-[11px] text-[#D97757] font-semibold hover:underline">Explore →</button>
                        </div>
                    </div>
                    
                    <div class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-amber-500 rounded-lg p-3 shadow-sm">
                        <div class="flex justify-between items-start mb-1">
                            <h4 class="text-[13px] font-bold text-primary">Long-term Retention</h4>
                            <span class="text-[10px] text-amber-500 font-bold uppercase">Moderate</span>
                        </div>
                        <p class="text-[11px] text-secondary mb-2">Zero longitudinal studies (>1 year) exist for Indian undergraduate populations regarding AI-assisted learning retention.</p>
                        <div class="flex justify-between items-center">
                            <span class="text-[12px] text-yellow-400">★★★★☆</span>
                            <button class="text-[11px] text-[#D97757] font-semibold hover:underline">Explore →</button>
                        </div>
                    </div>
                    
                    <div class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-green-500 rounded-lg p-3 shadow-sm">
                        <div class="flex justify-between items-start mb-1">
                            <h4 class="text-[13px] font-bold text-primary">Vernacular AI Tools</h4>
                            <span class="text-[10px] text-green-500 font-bold uppercase">Emerging</span>
                        </div>
                        <p class="text-[11px] text-secondary mb-2">No studies examine AI tools in Hindi, Telugu, or Tamil medium instruction — massive gap for Indian context.</p>
                        <div class="flex justify-between items-center">
                            <span class="text-[12px] text-yellow-400">★★★☆☆</span>
                            <button class="text-[11px] text-[#D97757] font-semibold hover:underline">Explore →</button>
                        </div>
                    </div>
                </div>
                
                <div class="mt-4 flex flex-wrap gap-2">
                    <span class="text-[10px] font-bold text-muted uppercase w-full mb-1">AI Assist</span>
                    <button class="px-2.5 py-1 bg-white border border-[#E8E5E1] rounded-full text-[11px] text-secondary hover:border-[#D97757] hover:text-[#D97757] transition-colors">Narrow to India</button>
                    <button class="px-2.5 py-1 bg-white border border-[#E8E5E1] rounded-full text-[11px] text-secondary hover:border-[#D97757] hover:text-[#D97757] transition-colors">Find DST funding</button>
                    <button class="px-2.5 py-1 bg-white border border-[#E8E5E1] rounded-full text-[11px] text-secondary hover:border-[#D97757] hover:text-[#D97757] transition-colors">Draft research question</button>
                </div>
            \`;
        case 'abstract-writer':
            return \`
                <div class="bg-[#F5E6DF] border border-[#D97757]/30 rounded-lg p-2.5 flex items-center gap-2 mb-4">
                    <span class="text-[14px] text-[#D97757]">✨</span>
                    <span class="text-[12px] text-[#D97757] font-medium">Auto-filled from your paper</span>
                </div>
                
                <div class="bg-white border border-[#E8E5E1] rounded-lg p-4 shadow-sm mb-4 flex flex-col gap-3">
                    <div>
                        <label class="text-[10px] font-bold text-muted uppercase mb-1 block">Objective</label>
                        <textarea class="w-full border border-[#E8E5E1] rounded-md p-2 text-[12px] resize-none h-[50px] focus:border-[#D97757] outline-none">Investigate influence of AI tools on academic performance in Indian universities.</textarea>
                    </div>
                    <div>
                        <label class="text-[10px] font-bold text-muted uppercase mb-1 block">Methods</label>
                        <textarea class="w-full border border-[#E8E5E1] rounded-md p-2 text-[12px] resize-none h-[50px] focus:border-[#D97757] outline-none">Mixed-methods, n=240 students, 3 universities, ANOVA, regression.</textarea>
                    </div>
                    <div>
                        <label class="text-[10px] font-bold text-muted uppercase mb-1 block">Findings</label>
                        <textarea class="w-full border border-[#E8E5E1] rounded-md p-2 text-[12px] resize-none h-[50px] focus:border-[#D97757] outline-none">Significant improvement (p<0.001), 31.4% higher engagement.</textarea>
                    </div>
                    
                    <div class="flex justify-between items-center mt-2">
                        <div class="flex gap-1">
                            <button class="px-2 py-1 border border-[#E8E5E1] rounded text-[10px] font-medium text-secondary hover:bg-gray-50">150w</button>
                            <button class="px-2 py-1 border border-[#E8E5E1] rounded text-[10px] font-medium text-secondary hover:bg-gray-50">200w</button>
                            <button class="px-2 py-1 border border-[#D97757] bg-[#F5E6DF] rounded text-[10px] font-medium text-[#D97757]">250w (\${STATE.config.body})</button>
                        </div>
                    </div>
                    
                    <button class="w-full h-[40px] bg-[#D97757] text-white rounded-lg font-semibold hover:bg-[#C4623E] transition-colors mt-2">📋 Generate Abstract</button>
                </div>
                
                <div class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-[#D97757] rounded-lg p-4 shadow-sm">
                    <div class="text-[13px] leading-relaxed text-primary mb-3">
                        <strong>Background:</strong> The integration of artificial intelligence in higher education has emerged as a transformative pedagogical paradigm, yet empirical evidence regarding its impact on academic performance remains limited, particularly within the Indian university context.
                        <br><br>
                        <strong>Objectives:</strong> This study investigates the influence of AI-powered learning tools on academic performance, engagement, and learning outcomes among undergraduate students in Indian private universities.
                    </div>
                    <div class="flex justify-between items-center pt-3 border-t border-[#E8E5E1]">
                        <span class="text-[11px] font-bold text-green-600">189 / 250 words ✅</span>
                        <div class="flex gap-2">
                            <button class="text-[11px] text-[#D97757] font-semibold hover:underline">Copy</button>
                            <button class="text-[11px] text-muted font-semibold hover:underline">Edit</button>
                        </div>
                    </div>
                </div>
            \`;
        default:
            return \`
                \${paperBanner}
                <div class="bg-white border border-[#E8E5E1] rounded-lg p-6 shadow-sm text-center">
                    <div class="text-[24px] mb-2">\${tool.icon}</div>
                    <h3 class="text-[14px] font-bold text-primary mb-2">\${tool.name}</h3>
                    <p class="text-[12px] text-secondary mb-4">This tool is ready to use with your current context.</p>
                    <button class="px-4 py-2 bg-[#D97757] text-white rounded-lg text-[12px] font-semibold hover:bg-[#C4623E] transition-colors">Start \${tool.name}</button>
                </div>
            \`;
    }
}

// --- Configuration Modal ---
function openConfigModal() {
    const modal = document.getElementById('config-modal');
    modal.classList.remove('hidden');
    // Small delay for transition
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        document.getElementById('config-modal-content').classList.remove('scale-95');
    }, 10);
}

function closeConfigModal() {
    const modal = document.getElementById('config-modal');
    modal.classList.add('opacity-0');
    document.getElementById('config-modal-content').classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 200);
}

function syncConfigUI() {
    document.getElementById('modal-academic-body').value = STATE.config.body;
    document.getElementById('academic-body-select').value = STATE.config.body;
    document.getElementById('toolbar-context').textContent = \`🇮🇳 \${STATE.config.body} Context\`;
    
    // Update citation pills
    const pills = document.getElementById('citation-style-pills').children;
    for (let pill of pills) {
        if (pill.textContent === STATE.config.citationStyle) {
            pill.className = "px-3 py-1.5 border border-[#D97757] bg-[#F5E6DF] text-[#D97757] rounded-full text-[12px] font-medium transition-colors";
        } else {
            pill.className = "px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors";
        }
    }
    
    // Update paper title in modal
    document.getElementById('modal-paper-title').textContent = STATE.paper.loaded ? STATE.paper.title : 'No paper loaded';
}

function changeAcademicBody(val) {
    STATE.config.body = val;
    saveState('config');
    syncConfigUI();
    
    appendUserBubble(\`Switched to \${val} guidelines.\`);
    setTimeout(() => {
        appendAIBubble(\`I'll now format all proposals, citations, and compliance checks according to **\${val}** standards.\`);
    }, 800);
}

function syncAcademicBody(val) {
    STATE.config.body = val;
    saveState('config');
    syncConfigUI();
}

function setCitationStyle(btn, style) {
    STATE.config.citationStyle = style;
    saveState('config');
    syncConfigUI();
}

// --- Utils ---
function saveState(key) {
    localStorage.setItem(\`supergpt_phd_\${key}\`, JSON.stringify(STATE[key]));
}
`;

fs.writeFileSync('src/phd-gpt.js', jsContent);
console.log('Created src/phd-gpt.js');
