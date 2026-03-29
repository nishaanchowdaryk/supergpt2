import fs from 'fs';

const indexHtml = fs.readFileSync('index.html', 'utf-8');

// Extract everything up to the end of the sidebar
const mainStartIdx = indexHtml.indexOf('<!-- Main Content -->');
let headerAndSidebar = indexHtml.substring(0, mainStartIdx);

// Update title
headerAndSidebar = headerAndSidebar.replace('<title>Dashboard | Super GPT</title>', '<title>PhD Assistant | Super GPT</title>');

// Deactivate index.html link
headerAndSidebar = headerAndSidebar.replace('class="sidebar-link active flex', 'class="sidebar-link flex');
headerAndSidebar = headerAndSidebar.replace('text-primary bg-primary-light', 'text-secondary hover:bg-[#F1EFEc] hover:text-primary');

// Activate phd-gpt.html link
const phdLinkTarget = '<a href="phd-gpt.html" class="sidebar-link flex items-center h-[32px] px-3 pl-8 gap-2 text-secondary hover:bg-[#F1EFEc] hover:text-primary rounded-[6px] transition-all group">';
const phdLinkActive = '<a href="phd-gpt.html" class="sidebar-link active flex items-center h-[32px] px-3 pl-8 gap-2 text-primary bg-primary-light rounded-[6px] transition-all group">';
headerAndSidebar = headerAndSidebar.replace(phdLinkTarget, phdLinkActive);

const phdContent = `
    <!-- Main Content (3 Columns) -->
    <main class="ml-[240px] pt-[56px] h-screen flex overflow-hidden">
        
        <!-- LEFT PANEL: RESEARCH WORKSPACE -->
        <div class="w-[280px] flex-shrink-0 bg-[#F9F8F7] border-r border-[#E8E5E1] flex flex-col overflow-y-auto custom-scrollbar">
            <!-- Header -->
            <div class="h-[56px] flex-shrink-0 border-b border-[#E8E5E1] flex items-center justify-between px-4 sticky top-0 bg-[#F9F8F7] z-10">
                <div class="flex items-center gap-2">
                    <span class="text-[14px] font-semibold text-[#D97757]">🎓 PhD Assistant</span>
                </div>
                <button onclick="openConfigModal()" class="text-muted hover:text-primary transition-colors" title="Configuration">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
            </div>

            <div class="p-4 flex flex-col gap-6">
                <!-- Paper Workspace -->
                <section>
                    <h2 class="text-[11px] uppercase text-muted tracking-wider font-bold mb-3">📄 Paper Workspace</h2>
                    
                    <div id="upload-state" class="border-2 border-dashed border-[#E8E5E1] rounded-lg h-[120px] flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-[#F5E6DF] hover:border-[#D97757] transition-all" ondragover="this.classList.add('scale-[1.02]', 'border-[#D97757]')" ondragleave="this.classList.remove('scale-[1.02]', 'border-[#D97757]')" ondrop="handleDrop(event)" onclick="simulateUpload()">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-muted mb-1"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v6"/><path d="m9 15 3-3 3 3"/></svg>
                        <span class="text-[13px] font-semibold text-primary">Upload your research paper</span>
                        <span class="text-[11px] text-muted">PDF, DOCX, TXT — max 20MB</span>
                    </div>
                    <div id="upload-ghost" class="text-center mt-2">
                        <a href="#" class="text-[11px] text-muted hover:text-primary transition-colors">Paste abstract text →</a>
                    </div>

                    <div id="loaded-state" class="hidden flex-col gap-3">
                        <div class="bg-white border border-[#E8E5E1] rounded-lg p-3 shadow-sm transform transition-all duration-300 translate-y-[-8px] opacity-0" id="paper-card">
                            <div class="flex gap-3">
                                <div class="text-[#D97757] mt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                                </div>
                                <div class="flex-1 min-w-0">
                                    <div class="text-[13px] font-semibold text-primary truncate" title="The Impact of AI on Academic Performance">The Impact of AI on Academic Performance</div>
                                    <div class="text-[11px] text-muted mt-0.5">Nishaan S. et al., 2024</div>
                                    <div class="text-[11px] text-muted">24 pages | 8,247 words</div>
                                </div>
                            </div>
                            <div class="flex justify-between items-center mt-3 pt-2 border-t border-[#E8E5E1]">
                                <span class="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-bold flex items-center gap-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Loaded
                                </span>
                                <button onclick="removePaper()" class="text-[11px] text-[#D97757] hover:underline">✕ Remove</button>
                            </div>
                        </div>
                        
                        <div class="flex items-center justify-between text-[11px] text-muted px-1">
                            <span class="flex items-center gap-1">📊 47 citations</span>
                            <span class="flex items-center gap-1">🔬 Quantitative</span>
                            <span class="flex items-center gap-1">📅 2024</span>
                        </div>

                        <div class="bg-[#F5E6DF] rounded-lg p-2.5 flex items-start gap-2 border border-[#E8E5E1]">
                            <span class="text-[14px]">✨</span>
                            <span class="text-[11px] text-[#D97757] italic leading-tight">All tools are now referencing this paper</span>
                        </div>
                    </div>
                </section>

                <!-- Research Journey -->
                <section>
                    <h2 class="text-[11px] uppercase text-muted tracking-wider font-bold mb-4">🗺️ Research Journey</h2>
                    <div class="relative pl-2">
                        <!-- Connecting Line -->
                        <div class="absolute left-[15px] top-[16px] bottom-[16px] w-[2px] border-l-2 border-dotted border-[#E8E5E1] z-0"></div>
                        
                        <div class="flex flex-col gap-4 relative z-10" id="journey-stages">
                            <!-- Populated by JS -->
                        </div>
                    </div>
                </section>

                <!-- Quick Tools -->
                <section>
                    <div class="flex items-baseline justify-between mb-3">
                        <h2 class="text-[11px] uppercase text-muted tracking-wider font-bold">🛠️ Quick Tools</h2>
                        <span class="text-[10px] text-muted">Click to open</span>
                    </div>
                    <div class="flex flex-col gap-2" id="quick-tools-list">
                        <!-- Populated by JS -->
                    </div>
                </section>

                <!-- Active Skills -->
                <section>
                    <h2 class="text-[11px] uppercase text-muted tracking-wider font-bold mb-3">⚡ Active Skills</h2>
                    <div class="grid grid-cols-2 gap-2" id="active-skills-list">
                        <!-- Populated by JS -->
                    </div>
                </section>

                <!-- Indian Academic Context -->
                <section>
                    <h2 class="text-[11px] uppercase text-muted tracking-wider font-bold mb-3">🇮🇳 Academic Body</h2>
                    <select id="academic-body-select" class="w-full h-[36px] px-3 border border-[#E8E5E1] rounded-lg text-[13px] bg-white outline-none focus:border-[#D97757] transition-colors" onchange="changeAcademicBody(this.value)">
                        <option value="UGC">UGC — University Grants Commission</option>
                        <option value="ICMR">ICMR — Indian Council of Medical Research</option>
                        <option value="DST">DST — Dept. of Science & Technology</option>
                        <option value="IIT">IIT Guidelines</option>
                        <option value="ICAR">ICAR — Agricultural Research</option>
                        <option value="International">International (Generic)</option>
                    </select>
                    <p class="text-[10px] text-muted italic mt-1.5 leading-tight">GPT tailors proposals, formats, and guidelines to this body</p>
                </section>
            </div>

            <!-- Footer -->
            <div class="mt-auto flex-shrink-0 border-t border-[#E8E5E1] p-3 flex items-center justify-between bg-[#F9F8F7] sticky bottom-0 z-10">
                <button class="text-[12px] text-muted hover:text-primary font-medium transition-colors flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Save Session
                </button>
                <button class="text-[12px] bg-[#D97757] text-white px-3 py-1.5 rounded-md font-semibold hover:bg-[#C4623E] transition-colors flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg> Export All
                </button>
            </div>
        </div>

        <!-- CENTER PANEL: MAIN CHAT -->
        <div class="flex-1 flex flex-col bg-white relative min-w-[400px]">
            <!-- Chat Header -->
            <div class="h-[56px] flex-shrink-0 border-b border-[#E8E5E1] flex items-center justify-between px-6 bg-white z-10">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-[#D97757] flex items-center justify-center text-white text-[16px]">🎓</div>
                    <div>
                        <div class="text-[15px] font-semibold text-primary leading-tight">PhD Research Assistant</div>
                        <div class="text-[11px] text-muted">Specialized in academic research & Indian PhD programs</div>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="px-2.5 py-1 bg-[#F5E6DF] text-[#D97757] rounded-full text-[11px] font-semibold" id="active-skills-count">5 skills active</span>
                    <span class="px-2.5 py-1 bg-[#F1EFEc] text-secondary rounded-full text-[11px] font-semibold flex items-center gap-1" id="context-badge">🇮🇳 UGC</span>
                    <button class="text-muted hover:text-primary transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                    </button>
                </div>
            </div>

            <!-- Chat Messages Area -->
            <div id="chat-messages" class="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar relative">
                <!-- Welcome State (Default) -->
                <div id="welcome-state" class="absolute inset-0 flex flex-col items-center justify-center p-6 bg-white z-0">
                    <div class="text-[48px] mb-4 animate-bounce-slight">🎓</div>
                    <h2 class="text-[22px] font-semibold text-primary mb-2 text-center">Your PhD Research Assistant</h2>
                    <p class="text-[14px] text-muted text-center max-w-[400px] mb-8 leading-relaxed">
                        Specialized in Indian academic research — UGC, ICMR, DST guidelines. Upload your paper to get started.
                    </p>

                    <div class="bg-white border border-[#E8E5E1] border-l-[3px] border-l-[#D97757] rounded-lg p-4 max-w-[400px] w-full mb-8 shadow-sm">
                        <div class="flex items-start gap-3">
                            <div class="text-[20px] mt-0.5">📄</div>
                            <div>
                                <h3 class="text-[14px] font-semibold text-primary mb-1">Upload your paper for a personalized experience</h3>
                                <p class="text-[12px] text-secondary mb-3 leading-relaxed">I'll remember it throughout our session and all tools will reference it automatically.</p>
                                <button onclick="simulateUpload()" class="text-[12px] bg-[#D97757] text-white px-4 py-1.5 rounded-md font-semibold hover:bg-[#C4623E] transition-colors">Upload Paper →</button>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3 max-w-[400px] w-full">
                        <button onclick="sendPredefinedMessage('Analyze my paper')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">🔬</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Analyze my paper</div>
                            <div class="text-[11px] text-muted">Upload PDF for deep analysis</div>
                        </button>
                        <button onclick="sendPredefinedMessage('Generate citations')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">📝</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Generate citations</div>
                            <div class="text-[11px] text-muted">APA, MLA, Harvard, IEEE, UGC</div>
                        </button>
                        <button onclick="sendPredefinedMessage('Write literature review')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">📚</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Write literature review</div>
                            <div class="text-[11px] text-muted">For any research topic</div>
                        </button>
                        <button onclick="sendPredefinedMessage('Find research gaps')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">🔍</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Find research gaps</div>
                            <div class="text-[11px] text-muted">Discover unexplored angles</div>
                        </button>
                        <button onclick="sendPredefinedMessage('Build thesis outline')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">🏗️</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Build thesis outline</div>
                            <div class="text-[11px] text-muted">Chapter by chapter structure</div>
                        </button>
                        <button onclick="sendPredefinedMessage('Write grant proposal')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
                            <div class="text-[20px] mb-1">💰</div>
                            <div class="text-[13px] font-semibold text-primary group-hover:text-[#D97757]">Write grant proposal</div>
                            <div class="text-[11px] text-muted">UGC, DST, ICMR formats</div>
                        </button>
                    </div>
                </div>
                
                <!-- Messages will be injected here -->
                <div id="messages-container" class="flex flex-col gap-6 z-10 w-full max-w-[800px] mx-auto pb-4"></div>
                
                <!-- Typing Indicator -->
                <div id="typing-indicator" class="hidden self-start bg-white border border-[#E8E5E1] shadow-sm rounded-lg px-4 py-3 max-w-[82%] relative z-10 ml-8">
                    <div class="w-6 h-6 rounded-full bg-[#D97757] flex items-center justify-center text-white text-[12px] absolute -left-10 top-0 shadow-sm">🎓</div>
                    <div class="flex items-center gap-1.5 h-5">
                        <div class="w-2 h-2 bg-[#D97757] rounded-full animate-typing-1"></div>
                        <div class="w-2 h-2 bg-[#D97757] rounded-full animate-typing-2"></div>
                        <div class="w-2 h-2 bg-[#D97757] rounded-full animate-typing-3"></div>
                    </div>
                </div>
            </div>

            <!-- Chat Input Area -->
            <div class="flex-shrink-0 bg-white border-t border-[#E8E5E1] p-4 z-20">
                <div class="max-w-[800px] mx-auto">
                    <!-- Extensions Toolbar -->
                    <div class="flex items-center gap-2 mb-2 overflow-x-auto no-scrollbar" id="extensions-toolbar">
                        <span class="px-2.5 py-1 bg-[#F5E6DF] text-[#D97757] rounded-full text-[11px] font-semibold whitespace-nowrap">🎓 Academic Tone — ON</span>
                        <span class="px-2.5 py-1 bg-[#F5E6DF] text-[#D97757] rounded-full text-[11px] font-semibold whitespace-nowrap">📖 APA Format — ON</span>
                        <span class="px-2.5 py-1 bg-[#F5E6DF] text-[#D97757] rounded-full text-[11px] font-semibold whitespace-nowrap">🔬 Research Mode — ON</span>
                        <span class="px-2.5 py-1 bg-[#F1EFEc] text-secondary rounded-full text-[11px] font-semibold whitespace-nowrap" id="toolbar-context">🇮🇳 UGC Context</span>
                        <button onclick="openConfigModal()" class="px-2.5 py-1 border border-dashed border-[#E8E5E1] text-muted hover:text-primary hover:border-primary rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors">+ Skills</button>
                    </div>

                    <!-- Input Box -->
                    <div class="relative bg-white border border-[#E8E5E1] rounded-xl shadow-sm focus-within:border-[#D97757] focus-within:ring-2 focus-within:ring-[#D97757]/10 transition-all">
                        <div class="flex items-end p-2 gap-2">
                            <div class="flex items-center gap-1 pb-1 pl-1">
                                <button class="p-1.5 text-muted hover:text-primary rounded-md transition-colors" title="Attach file">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                                </button>
                                <button class="p-1.5 text-muted hover:text-primary rounded-md transition-colors" title="Voice input">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                                </button>
                                <button class="p-1.5 text-muted hover:text-primary rounded-md transition-colors" title="Slash commands" onclick="toggleSlashMenu()">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                                </button>
                            </div>
                            
                            <textarea id="chat-input" rows="1" class="flex-1 bg-transparent border-none outline-none resize-none py-2.5 text-[14px] min-h-[44px] max-h-[200px] custom-scrollbar" placeholder="Ask your PhD Assistant… e.g. 'Help me strengthen my methodology section'" oninput="handleInput(this)" onkeydown="handleKeyDown(event)"></textarea>
                            
                            <button onclick="handleSend()" class="w-9 h-9 rounded-full bg-[#D97757] text-white flex items-center justify-center hover:bg-[#C4623E] transition-colors flex-shrink-0 mb-1 mr-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                            </button>
                        </div>

                        <!-- Slash Command Menu -->
                        <div id="slash-menu" class="hidden absolute bottom-full left-0 w-64 bg-white border border-[#E8E5E1] rounded-lg shadow-lg mb-2 overflow-hidden z-30 animate-slideUpFade">
                            <div class="max-h-[240px] overflow-y-auto custom-scrollbar" id="slash-menu-items">
                                <!-- Populated by JS -->
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-center mt-2">
                        <p class="text-[11px] text-muted">🎓 Specialized in UGC · ICMR · DST · IIT guidelines · APA · MLA · Harvard · IEEE citation formats</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- RIGHT PANEL: ACTIVE TOOL -->
        <div id="right-panel-container" class="w-[340px] flex-shrink-0 bg-white border-l border-[#E8E5E1] flex flex-col transform transition-transform duration-300 translate-x-full absolute right-0 top-0 bottom-0 z-20 shadow-[-4px_0_15px_rgba(0,0,0,0.05)]">
            <!-- Tool Header -->
            <div class="h-[56px] flex-shrink-0 border-b border-[#E8E5E1] flex items-center justify-between px-4 bg-white sticky top-0 z-10">
                <button onclick="closeToolPanel()" class="p-1.5 text-muted hover:text-primary rounded-md transition-colors" title="Close Tool">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
                </button>
                <div class="flex items-center gap-2 font-semibold text-[14px] text-primary" id="tool-header-title">
                    <!-- Tool Title -->
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-[10px] font-bold text-[#D97757] bg-[#F5E6DF] px-1.5 py-0.5 rounded uppercase tracking-wider">✨ AI Assist</span>
                    <button class="text-muted hover:text-primary transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                    </button>
                </div>
            </div>

            <!-- Tool Content -->
            <div id="tool-content" class="flex-1 overflow-y-auto p-4 custom-scrollbar bg-[#F9F8F7]">
                <!-- Default State -->
                <div id="tool-default-state" class="h-full flex flex-col items-center justify-center text-center">
                    <div class="text-[32px] text-muted mb-3">🛠️</div>
                    <p class="text-[14px] text-secondary font-medium mb-1">Select a tool from the left panel</p>
                    <p class="text-[12px] text-muted mb-6">or ask the assistant to open one</p>
                    
                    <div class="w-full max-w-[260px] flex flex-col gap-2">
                        <button onclick="openTool('literature-review')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3">
                            <span class="text-[18px]">📚</span>
                            <span class="text-[13px] font-semibold text-primary">Continue Literature Review</span>
                        </button>
                        <button onclick="openTool('gap-finder')" class="bg-white border border-[#E8E5E1] rounded-lg p-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3">
                            <span class="text-[18px]">🔍</span>
                            <span class="text-[13px] font-semibold text-primary">Find Research Gaps</span>
                        </button>
                    </div>
                </div>
                
                <!-- Dynamic Tool Container -->
                <div id="dynamic-tool-container" class="hidden flex flex-col gap-4">
                    <!-- Injected by JS -->
                </div>
            </div>
        </div>

    </main>

    <!-- Configuration Modal -->
    <div id="config-modal" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center backdrop-blur-sm opacity-0 transition-opacity duration-200">
        <div class="bg-white w-full max-w-[520px] rounded-xl shadow-2xl transform scale-95 transition-transform duration-200 flex flex-col max-h-[90vh]" id="config-modal-content">
            <div class="flex items-center justify-between p-4 border-b border-[#E8E5E1]">
                <h2 class="text-[16px] font-bold text-primary flex items-center gap-2">⚙️ PhD Assistant Configuration</h2>
                <button onclick="closeConfigModal()" class="text-muted hover:text-primary transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
            </div>
            
            <div class="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6">
                <!-- Academic Body -->
                <div>
                    <label class="text-[11px] uppercase text-muted tracking-wider font-bold block mb-2">Academic Body</label>
                    <select id="modal-academic-body" class="w-full h-[40px] px-3 border border-[#E8E5E1] rounded-lg text-[14px] bg-white outline-none focus:border-[#D97757] transition-colors" onchange="syncAcademicBody(this.value)">
                        <option value="UGC">UGC — University Grants Commission</option>
                        <option value="ICMR">ICMR — Indian Council of Medical Research</option>
                        <option value="DST">DST — Dept. of Science & Technology</option>
                        <option value="IIT">IIT Guidelines</option>
                        <option value="ICAR">ICAR — Agricultural Research</option>
                        <option value="International">International (Generic)</option>
                    </select>
                    <p class="text-[11px] text-muted italic mt-1.5">Affects proposal formats, citation styles, compliance checks</p>
                </div>

                <!-- Citation Style -->
                <div>
                    <label class="text-[11px] uppercase text-muted tracking-wider font-bold block mb-2">Citation Style</label>
                    <div class="flex flex-wrap gap-2" id="citation-style-pills">
                        <button class="px-3 py-1.5 border border-[#D97757] bg-[#F5E6DF] text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'APA 7th')">APA 7th</button>
                        <button class="px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'MLA 9th')">MLA 9th</button>
                        <button class="px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'Harvard')">Harvard</button>
                        <button class="px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'IEEE')">IEEE</button>
                        <button class="px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'UGC')">UGC</button>
                        <button class="px-3 py-1.5 border border-[#E8E5E1] text-secondary hover:border-[#D97757] hover:text-[#D97757] rounded-full text-[12px] font-medium transition-colors" onclick="setCitationStyle(this, 'Chicago')">Chicago</button>
                    </div>
                </div>

                <!-- Language Preference -->
                <div>
                    <label class="text-[11px] uppercase text-muted tracking-wider font-bold block mb-2">Language Preference</label>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <span class="text-[12px] text-secondary block mb-1">Primary</span>
                            <select class="w-full h-[36px] px-3 border border-[#E8E5E1] rounded-lg text-[13px] bg-white outline-none">
                                <option>English</option>
                            </select>
                        </div>
                        <div>
                            <span class="text-[12px] text-secondary block mb-1">Regional</span>
                            <select class="w-full h-[36px] px-3 border border-[#E8E5E1] rounded-lg text-[13px] bg-white outline-none focus:border-[#D97757]">
                                <option>None</option>
                                <option>Hindi</option>
                                <option>Tamil</option>
                                <option>Telugu</option>
                                <option>Bengali</option>
                                <option>Kannada</option>
                            </select>
                        </div>
                    </div>
                    <p class="text-[11px] text-muted italic mt-1.5">AI responds in selected language when relevant</p>
                </div>

                <!-- Active Skills -->
                <div>
                    <label class="text-[11px] uppercase text-muted tracking-wider font-bold block mb-2">Active Skills</label>
                    <div class="flex flex-col gap-2 border border-[#E8E5E1] rounded-lg p-2" id="modal-skills-list">
                        <!-- Populated by JS -->
                    </div>
                </div>

                <!-- Paper Workspace -->
                <div>
                    <label class="text-[11px] uppercase text-muted tracking-wider font-bold block mb-2">Paper Workspace</label>
                    <div class="border border-[#E8E5E1] rounded-lg p-3 bg-[#F9F8F7]">
                        <div class="flex justify-between items-center mb-3 pb-3 border-b border-[#E8E5E1]">
                            <span class="text-[13px] font-medium text-primary truncate max-w-[300px]" id="modal-paper-title">No paper loaded</span>
                            <button class="text-[11px] text-[#D97757] hover:underline" onclick="removePaper()">Remove</button>
                        </div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[13px] text-secondary">Auto-reference in tools</span>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer" checked>
                                <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D97757]"></div>
                            </label>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="text-[13px] text-secondary">Auto-suggest tools</span>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer" checked>
                                <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D97757]"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="p-4 border-t border-[#E8E5E1] flex justify-between items-center bg-[#F9F8F7] rounded-b-xl">
                <button class="text-[13px] text-muted hover:text-primary font-medium transition-colors">Reset to Defaults</button>
                <button onclick="closeConfigModal()" class="bg-[#D97757] text-white px-5 py-2 rounded-lg font-semibold hover:bg-[#C4623E] transition-colors text-[13px]">Save Configuration</button>
            </div>
        </div>
    </div>

    <style>
        /* Custom Scrollbar */
        .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: #E8E5E1;
            border-radius: 10px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
            background-color: #D1D1D1;
        }
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }

        /* Animations */
        @keyframes slideUpFade {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideUpFade {
            animation: slideUpFade 0.2s ease-out forwards;
        }
        
        @keyframes bounce-slight {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
        }
        .animate-bounce-slight {
            animation: bounce-slight 2s ease-in-out infinite;
        }

        @keyframes typing {
            0%, 60%, 100% { opacity: 0.2; transform: translateY(0); }
            30% { opacity: 1; transform: translateY(-2px); }
        }
        .animate-typing-1 { animation: typing 1.4s infinite 0s; }
        .animate-typing-2 { animation: typing 1.4s infinite 0.2s; }
        .animate-typing-3 { animation: typing 1.4s infinite 0.4s; }

        @keyframes pulse-dot {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(1.5); }
        }
        .animate-pulse-dot {
            animation: pulse-dot 1.5s ease-in-out infinite;
        }

        @keyframes drawCheck {
            0% { stroke-dashoffset: 20; }
            100% { stroke-dashoffset: 0; }
        }
        .animate-draw-check {
            stroke-dasharray: 20;
            animation: drawCheck 0.3s ease-out forwards;
        }

        /* Markdown Styles */
        .prose p { margin-bottom: 0.75em; }
        .prose strong { font-weight: 600; color: var(--primary); }
        .prose ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 0.75em; }
        .prose ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 0.75em; }
        .prose li { margin-bottom: 0.25em; }
        .prose h3 { font-size: 1.1em; font-weight: 600; margin-top: 1em; margin-bottom: 0.5em; color: var(--text-primary); }
        .prose hr { border-color: var(--border); margin: 1em 0; }
    </style>

    <script type="module" src="/src/phd-gpt.js"></script>
</body>
</html>
`;

fs.writeFileSync('phd-gpt.html', headerAndSidebar + phdContent);
console.log('Created phd-gpt.html');
