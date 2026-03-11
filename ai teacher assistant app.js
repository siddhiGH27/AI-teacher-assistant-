const app = {
    API_URL: 'http://localhost:3000/api',
    isSimulationMode: false,
    state: {
        userRole: null,
        language: 'en',
        assignments: [
            { id: 3, title: 'Calculus Introduction', status: 'Pending', date: '2026-03-10' },
            { id: 1, title: 'Algebra Basics', status: 'Graded', date: '2026-03-01' },
            { id: 2, title: 'Geometry Quiz', status: 'Pending', date: '2026-03-05' }
        ],
        students: [
            { id: 101, name: 'Ayaan', score: 85, status: 'Strong' },
            { id: 102, name: 'Sanya', score: 42, status: 'Weak' },
            { id: 103, name: 'Rahul', score: 68, status: 'Medium' }
        ],
        translations: {
            en: {
                welcome: 'Welcome', teacher: 'Professor', student: 'Student', parent: 'Parent',
                dashboard: 'Dashboard', assignments: 'Assignments', analytics: 'Class Analytics',
                myWork: 'My Work', studyPlan: 'Study Plan', progress: 'Child\'s Progress',
                logout: 'Logout', create: 'Create Assignment', submissions: 'Submissions',
                avgScore: 'Average Score', atRisk: 'At Risk Students', recent: 'Recent Assignments',
                heatmap: 'Class Heatmap', hello: 'Hello', pending: 'Pending Tasks',
                badges: 'Badges Earned', latestFeedback: 'Latest Feedback', explain: 'Explain My Mistake',
                submitWork: 'Submit New Work', profile: 'My Profile'
            },
            hi: {
                welcome: 'नमस्ते', teacher: 'शिक्षक', student: 'छात्र', parent: 'अभिभावक',
                dashboard: 'डैशबोर्ड', assignments: 'असाइनमेंट', analytics: 'कक्षा विश्लेषण',
                myWork: 'मेरा कार्य', studyPlan: 'अध्ययन योजना', progress: 'बच्चे की प्रगति',
                logout: 'लॉगआउट', create: 'असाइनमेंट बनाएँ', submissions: 'सबमिशन',
                avgScore: 'औसत स्कोर', atRisk: 'जोखिम वाले छात्र', recent: 'हाल के असाइनमेंट',
                heatmap: 'कक्षा हीटमैप', hello: 'नमस्ते', pending: 'लंबित कार्य',
                badges: 'अर्जित बैज', latestFeedback: 'नवीनतम फीडबैक', explain: 'मेरी गलती समझाएं',
                submitWork: 'नया कार्य सबमिट करें', profile: 'मेरी प्रोफाइल'
            },
            mr: {
                welcome: 'नमस्कार', teacher: 'शिक्षक', student: 'विद्यार्थी', parent: 'पालक',
                dashboard: 'डॅशबोर्ड', assignments: 'असाइनमेंट', analytics: 'वर्ग विश्लेषण',
                myWork: 'माझे काम', studyPlan: 'अभ्यास योजना', progress: 'मुलाची प्रगती',
                logout: 'लॉगआउट', create: 'असाइनमेंट तयार करा', submissions: 'सबमिशन',
                avgScore: 'सरासरी गुण', atRisk: 'धोक्यात असलेले विद्यार्थी', recent: 'अलीकडील असाइनमेंट',
                heatmap: 'वर्ग हीटमॅप', hello: 'नमस्कार', pending: 'प्रलंबित कामे',
                badges: 'मिळवलेले बॅज', latestFeedback: 'नवीनतम अभिप्राय', explain: 'माझी चूक स्पष्ट करा',
                submitWork: 'नवीन काम सबमिट करा', profile: 'माझी प्रोफाइल'
            }
        },
        authMode: 'login', // 'login' or 'signup'
        signupRole: 'student'
    },

    t(key) {
        return this.state.translations[this.state.language][key] || key;
    },

    init() {
        console.log('App Initialized');
        const savedUser = localStorage.getItem('edu_ai_user');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            this.state.userRole = user.role;
            this.state.user = user;
        }
        this.fetchData();
        this.render();
    },

    async fetchData() {
        if (!this.state.userRole) return;
        try {
            const resp = await fetch(`${this.API_URL}/assignments`);
            if (!resp.ok) throw new Error('Server unreachable');
            this.state.assignments = await resp.json();

            const studResp = await fetch(`${this.API_URL}/students`);
            this.state.students = await studResp.json();
            this.isSimulationMode = false;
            this.render();
        } catch (err) {
            console.warn('Backend server not found, entering Simulation Mode (using LocalStorage)');
            this.isSimulationMode = true;
            // Fallback to local storage if available
            const localAssignments = localStorage.getItem('sim_assignments');
            if (localAssignments) {
                this.state.assignments = JSON.parse(localAssignments);
            }
            this.render();
        }
    },

    login(userData) {
        this.state.userRole = userData.role;
        this.state.user = userData;
        localStorage.setItem('edu_ai_user', JSON.stringify(userData));
        this.fetchData();
        this.render();
    },

    setLanguage(lang) {
        this.state.language = lang;
        this.render();
    },

    logout() {
        this.state.userRole = null;
        this.state.user = null;
        localStorage.removeItem('edu_ai_user');
        this.state.authMode = 'login';
        this.render();
    },

    toggleAuthMode() {
        this.state.authMode = this.state.authMode === 'login' ? 'signup' : 'login';
        this.render();
    },

    setSignupRole(role) {
        this.state.signupRole = role;
        this.render();
    },

    async handleAuth(event) {
        event.preventDefault();
        const form = event.target;
        const email = form.querySelector('input[type="email"]').value;
        const password = form.querySelector('input[type="password"]').value;
        const isLogin = this.state.authMode === 'login';

        if (this.isSimulationMode) {
            const user = isLogin ?
                { name: 'Demo User', email, role: 'teacher' } :
                { name: email.split('@')[0], email, role: this.state.signupRole };

            if (!isLogin) {
                const btn = form.querySelector('.auth-btn');
                btn.innerHTML = '<i class="fas fa-check-circle"></i> Account Created!';
                btn.style.background = '#28a745';
                btn.style.color = 'white';
                setTimeout(() => {
                    this.login(user);
                }, 1500);
            } else {
                this.login(user);
            }
            return;
        }

        const endpoint = isLogin ? '/auth/login' : '/auth/signup';
        const body = isLogin ? { email, password } : {
            name: email.split('@')[0], // Simplified
            email,
            password,
            role: this.state.signupRole
        };

        try {
            const resp = await fetch(`${this.API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await resp.json();
            if (data.success) {
                if (!isLogin) {
                    const btn = form.querySelector('.auth-btn');
                    btn.innerHTML = '<i class="fas fa-check-circle"></i> Account Created!';
                    btn.style.background = '#28a745';
                    btn.style.color = 'white';
                    setTimeout(() => {
                        this.login(data.user);
                    }, 1500);
                } else {
                    this.login(data.user);
                }
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (err) {
            console.error('Auth request failed:', err);
            alert('Cannot connect to the backend server. Please make sure to run: npm install && npm start');
        }
    },

    render() {
        const root = document.getElementById('app');

        let html = `
            <div class="lang-switcher">
                <button class="btn-lang" onclick="app.setLanguage('en')">EN</button>
                <button class="btn-lang" onclick="app.setLanguage('hi')">HI</button>
                <button class="btn-lang" onclick="app.setLanguage('mr')">MR</button>
            </div>
        `;

        if (!this.state.userRole) {
            this.renderLogin(root, html);
            return;
        }

        html += `
            <div class="dashboard-layout fade-in">
                ${this.isSimulationMode ? `
                    <div style="background: var(--accent-color); color: white; text-align: center; padding: 0.5rem; font-size: 0.8rem; font-weight: 700;">
                        <i class="fas fa-plug-circle-xmark"></i> Running in Simulation Mode (Local Storage)
                    </div>
                ` : ''}
                <aside class="sidebar glass">
                    <div class="sidebar-brand">
                        <i class="fas fa-brain"></i> EduAI
                    </div>
                    <nav>
                        <a class="nav-item active" onclick="app.renderDashboard()">
                            <i class="fas fa-th-large"></i> ${this.t('dashboard')}
                        </a>
                        ${this.state.userRole === 'teacher' ? `
                            <a class="nav-item" onclick="app.renderAssignments()">
                                <i class="fas fa-file-signature"></i> ${this.t('assignments')}
                            </a>
                            <a class="nav-item" onclick="app.renderAnalytics()">
                                <i class="fas fa-chart-line"></i> ${this.t('analytics')}
                            </a>
                        ` : ''}
                        ${this.state.userRole === 'student' ? `
                            <a class="nav-item" onclick="app.renderMyWork()">
                                <i class="fas fa-book-open"></i> ${this.t('myWork')}
                            </a>
                            <a class="nav-item" onclick="app.renderStudyPlan()">
                                <i class="fas fa-calendar-alt"></i> ${this.t('studyPlan')}
                            </a>
                        ` : ''}
                        ${this.state.userRole === 'parent' ? `
                            <a class="nav-item" onclick="app.renderStudentProgress()">
                                <i class="fas fa-child"></i> ${this.t('progress')}
                            </a>
                        ` : ''}
                        <a class="nav-item" onclick="app.renderProfile()">
                            <i class="fas fa-user-circle"></i> ${this.t('profile')}
                        </a>
                    </nav>
                    <div style="margin-top: auto;">
                        <a class="nav-item" onclick="app.logout()">
                            <i class="fas fa-sign-out-alt"></i> ${this.t('logout')}
                        </a>
                    </div>
                </aside>
                <main id="dashboard-content" class="content-area">
                    <!-- Dashboard views dynamic injection -->
                </main>
            </div>
        `;
        root.innerHTML = html;
        this.renderDashboard();
    },

    renderLogin(root, headerHtml) {
        const isLogin = this.state.authMode === 'login';

        root.innerHTML = headerHtml + `
            <div class="auth-container">
                <div class="auth-card glass fade-in">
                    <div class="auth-header">
                        <h1>EduAI Assistant</h1>
                        <p style="color: rgba(255,255,255,0.8);">${isLogin ? 'Welcome back! Please sign in.' : 'Join us! Create your educational account.'}</p>
                    </div>

                    <form class="auth-form" onsubmit="app.handleAuth(event)">
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" class="auth-input" placeholder="name@example.com" required>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" class="auth-input" placeholder="••••••••" required>
                        </div>

                        ${!isLogin ? `
                            <div class="form-group">
                                <label>Select Your Role</label>
                                <div class="role-select-custom">
                                    <div class="role-option ${this.state.signupRole === 'teacher' ? 'selected' : ''}" onclick="app.setSignupRole('teacher')">
                                        <i class="fas fa-chalkboard-teacher"></i><br>Teacher
                                    </div>
                                    <div class="role-option ${this.state.signupRole === 'student' ? 'selected' : ''}" onclick="app.setSignupRole('student')">
                                        <i class="fas fa-user-graduate"></i><br>Student
                                    </div>
                                    <div class="role-option ${this.state.signupRole === 'parent' ? 'selected' : ''}" onclick="app.setSignupRole('parent')">
                                        <i class="fas fa-user-friends"></i><br>Parent
                                    </div>
                                </div>
                            </div>
                        ` : ''}

                        <button type="submit" class="auth-btn">
                            ${isLogin ? 'Sign In' : 'Create Account'}
                        </button>
                    </form>

                    <div class="auth-toggle">
                        ${isLogin ?
                `Don't have an account? <a href="#" onclick="app.toggleAuthMode()">Sign Up</a>` :
                `Already have an account? <a href="#" onclick="app.toggleAuthMode()">Sign In</a>`
            }
                    </div>
                </div>
            </div>
        `;
    },

    renderAssignments() {
        this.updateContent(`
            <div class="header-row">
                <h1>Assignments Management</h1>
            </div>

            <div class="card glass fade-in" style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid var(--primary-color);">
                <div>
                    <h2 style="margin: 0;">Create New Assignment</h2>
                    <p class="text-muted" style="margin: 0.5rem 0 0;">Draft a new assessment or quiz for your students.</p>
                </div>
                <button class="btn btn-primary" onclick="app.showCreateAssignment()">
                    <i class="fas fa-plus"></i> New Assignment
                </button>
            </div>
            
            <div class="card glass fade-in">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="text-align: left; border-bottom: 2px solid var(--glass-border);">
                            <th style="padding: 1rem;">Title</th>
                            <th>Submissions</th>
                            <th>Avg. Grade</th>
                            <th>Deadline</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.state.assignments.map(a => `
                            <tr style="border-bottom: 1px solid var(--glass-border);">
                                <td style="padding: 1rem; font-weight: 600;">${a.title}</td>
                                <td>${Math.floor(Math.random() * 30)} / 32</td>
                                <td>${Math.floor(Math.random() * 30) + 70}%</td>
                                <td>2026-03-25</td>
                                <td><span class="badge ${a.status.toLowerCase()}">${a.status}</span></td>
                                <td>
                                    <button class="btn" style="padding: 0.3rem 0.6rem;"><i class="fas fa-edit"></i></button>
                                    <button class="btn" style="padding: 0.3rem 0.6rem;"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `);
    },

    renderAnalytics() {
        this.updateContent(`
            <div class="header-row">
                <h1>Classroom Insight Engine</h1>
                <p class="text-muted">AI-driven trends and predictive alerts</p>
            </div>

            <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                <div class="card glass fade-in">
                    <h2>${this.t('analytics')}</h2>
                    <p class="text-muted" style="margin-bottom: 1.5rem;">Identifying weak concepts across the class.</p>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>Algebraic Fractions</span>
                                <span style="color: var(--danger-color); font-weight: bold;">🔴 52% Weak</span>
                            </div>
                            <div style="height: 12px; background: #e2e8f0; border-radius: 6px; overflow: hidden;">
                                <div style="width: 52%; height: 100%; background: var(--danger-color);"></div>
                            </div>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>Word Problems</span>
                                <span style="color: var(--accent-color); font-weight: bold;">🟡 35% Struggling</span>
                            </div>
                            <div style="height: 12px; background: #e2e8f0; border-radius: 6px; overflow: hidden;">
                                <div style="width: 35%; height: 100%; background: var(--accent-color);"></div>
                            </div>
                        </div>
                         <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>Basic Geometry</span>
                                <span style="color: var(--secondary-color); font-weight: bold;">🟢 88% Strong</span>
                            </div>
                            <div style="height: 12px; background: #e2e8f0; border-radius: 6px; overflow: hidden;">
                                <div style="width: 88%; height: 100%; background: var(--secondary-color);"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card glass fade-in" style="animation-delay: 0.1s">
                    <h2>Predictive Alerts</h2>
                    <div style="margin-top: 1rem; padding: 1rem; border-radius: var(--radius-md); background: #fef2f2; border: 1px solid #fee2e2;">
                        <p style="color: #991b1b; font-weight: 700;"><i class="fas fa-exclamation-triangle"></i> Student Risk Alert</p>
                        <p style="font-size: 0.9rem; margin-top: 0.5rem;"><strong>Sanya</strong> has a 70% probability of scoring below 50% in the next test based on recent practice frequency.</p>
                        <button class="btn" onclick="app.assignRevision('Sanya')" style="margin-top: 1rem; background: white; border: 1px solid #fee2e2;">Assign Revision</button>
                    </div>
                    <div style="margin-top: 1rem; padding: 1rem; border-radius: var(--radius-md); background: #f0fdf4; border: 1px solid #dcfce7;">
                        <p style="color: #166534; font-weight: 700;"><i class="fas fa-star"></i> High Potential Alert</p>
                        <p style="font-size: 0.9rem; margin-top: 0.5rem;"><strong>Ayaan</strong> consistently masters concepts 2x faster than the class average. Recommend challenge questions.</p>
                    </div>
                </div>
            </div>

            <div class="card glass fade-in" style="animation-delay: 0.2s">
                <h2>Recommendation Engine</h2>
                <div style="margin-top: 1.5rem; display: flex; gap: 2rem; align-items: flex-start;">
                    <div style="font-size: 3rem; color: var(--primary-color);">
                        <i class="fas fa-lightbulb"></i>
                    </div>
                    <div>
                        <h3 style="margin-bottom: 0.5rem;">Conduct a Revision Class on Algebra</h3>
                        <p class="text-muted">Analysis shows 14/32 students are making the same sign errors in quadratic expansion. AI has generated a 20-minute focused revision deck for you.</p>
                        <button class="btn btn-primary" onclick="app.viewGeneratedDeck()" style="margin-top: 1rem;">View Generated Deck</button>
                    </div>
                </div>
            </div>
        `);
    },

    renderMyWork() {
        this.updateContent(`
            <div class="header-row">
                <h1>My Learning Journey</h1>
                <p class="text-muted">Track your progress and feedback</p>
            </div>
            
            <div class="card glass fade-in">
                <h2>Submitted Assignments</h2>
                <div style="margin-top: 1rem;">
                    ${this.state.assignments.map(a => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid var(--glass-border);">
                            <div>
                                <h3 style="margin: 0;">${a.title}</h3>
                                <p class="text-muted" style="font-size: 0.9rem;">Submitted on: ${a.date}</p>
                            </div>
                            <div style="display: flex; align-items: center; gap: 1rem;">
                                <span class="badge ${a.status.toLowerCase()}">${a.status}</span>
                                ${a.status === 'Graded' ? `<button class="btn btn-primary" onclick="app.viewStudentFeedback(${a.id})">View Feedback</button>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `);
    },

    renderStudyPlan() {
        this.updateContent(`
            <div class="header-row">
                <h1>${this.t('studyPlan')} Generator</h1>
                <p class="text-muted">Personalized schedule based on your learning gaps</p>
            </div>

            <div class="grid-2" style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div class="card glass fade-in">
                    <h2>Weekly Schedule</h2>
                    <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
                        <div style="padding: 1.5rem; background: #f0fdf4; border-radius: var(--radius-md); border-left: 4px solid var(--secondary-color);">
                            <p style="font-weight: 700; color: #166534;">Day 1: Concept Mastery (Fractions)</p>
                            <p style="margin: 0.5rem 0;">Focus on denominator rationalization. AI detected this as a recurring struggle.</p>
                            <button class="btn btn-primary" onclick="app.startPractice('Fractions')" style="background: var(--secondary-color);">Start Practice</button>
                        </div>
                        <div style="padding: 1.5rem; background: #fffbeb; border-radius: var(--radius-md); border-left: 4px solid var(--accent-color);">
                            <p style="font-weight: 700; color: #92400e;">Day 2: Revision (Algebra)</p>
                            <p style="margin: 0.5rem 0;">Solve 10 quadratic equations. Peer average is 85%; you are currenty at 74%.</p>
                        </div>
                        <div style="padding: 1.5rem; background: #f1f5f9; border-radius: var(--radius-md); border-left: 4px solid #475569;">
                            <p style="font-weight: 700; color: #1e293b;">Day 3: Quiz Day</p>
                            <p style="margin: 0.5rem 0;">Geometry basics assessment. AI predicts a 92% readiness score.</p>
                        </div>
                    </div>
                </div>

                <div class="card glass fade-in" style="animation-delay: 0.1s">
                    <h2>Skill Radar</h2>
                    <div style="margin-top: 1.5rem; text-align: center;">
                        <svg width="200" height="200" viewBox="0 0 200 200">
                             <polygon points="100,20 180,60 180,140 100,180 20,140 20,60" fill="none" stroke="#e2e8f0" stroke-width="2"/>
                             <polygon points="100,50 160,80 140,120 100,150 40,120 60,80" fill="var(--primary-color)" fill-opacity="0.3" stroke="var(--primary-color)" stroke-width="2"/>
                             <text x="100" y="15" text-anchor="middle" font-size="12">Algebra</text>
                             <text x="190" y="100" text-anchor="start" font-size="12">Geometry</text>
                             <text x="10" y="100" text-anchor="end" font-size="12">Logic</text>
                        </svg>
                        <p class="text-muted" style="margin-top: 1rem; font-size: 0.8rem;">Your strongest area is <strong>Geometry</strong>. Keep it up!</p>
                    </div>
                </div>
            </div>
        `);
    },

    renderProfile() {
        const role = this.state.userRole;
        const user = this.state.user || {};

        // Ensure backward compatibility with mock stats while using real user basic info
        const name = user.name || (role === 'teacher' ? 'Prof. Sayali Nale' : (role === 'student' ? 'Ayaan Raj' : 'Rajesh Raj'));
        const email = user.email || (role === 'teacher' ? 'sayali@eduai.com' : (role === 'student' ? 'ayaan@school.com' : 'rajesh@parent.com'));

        this.updateContent(`
            <div class="header-row">
                <h1>${this.t('profile')}</h1>
            </div>
            
            <div class="card glass fade-in" style="max-width: 600px; margin: 0 auto; text-align: center;">
                <div style="width: 120px; height: 120px; background: var(--primary-color); border-radius: 50%; margin: 0 auto 1.5rem; display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem; border: 4px solid var(--glass-border);">
                    <i class="fas fa-user"></i>
                </div>
                <h2 style="margin-bottom: 0.5rem;">${name}</h2>
                <p class="text-muted" style="margin-bottom: 2rem;">${this.t(role)} | ${email}</p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left; margin-top: 2rem;">
                    <div style="padding: 1rem; background: var(--bg-main); border-radius: var(--radius-md);">
                        <p style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">${role === 'teacher' ? 'Total Classes' : (role === 'student' ? 'Current Grade' : 'Linked Students')}</p>
                        <p style="font-size: 1.2rem; font-weight: 700;">${role === 'teacher' ? '12' : (role === 'student' ? '10th B' : '1')}</p>
                    </div>
                    <div style="padding: 1rem; background: var(--bg-main); border-radius: var(--radius-md);">
                        <p style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">${role === 'teacher' ? 'Experience' : (role === 'student' ? 'Attendance' : 'Parent Rating')}</p>
                        <p style="font-size: 1.2rem; font-weight: 700;">${role === 'teacher' ? '8 Years' : (role === 'student' ? '94%' : '4.8/5')}</p>
                    </div>
                </div>
                
                <div style="margin-top: 2rem; border-top: 1px solid var(--glass-border); padding-top: 2rem; text-align: left;">
                    <h3>Account Settings</h3>
                    <div style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
                        <button class="btn" style="justify-content: flex-start; background: transparent; border: 1px solid var(--glass-border); width: 100%;" onclick="app.renderEditProfile()">
                            <i class="fas fa-edit"></i> Edit Profile
                        </button>
                        <button class="btn" style="justify-content: flex-start; background: transparent; border: 1px solid var(--glass-border); width: 100%;">
                            <i class="fas fa-bell"></i> Notification Settings
                        </button>
                        <button class="btn" style="justify-content: flex-start; color: var(--danger-color); background: transparent; border: 1px solid var(--danger-color); width: 100%;">
                            <i class="fas fa-trash"></i> Deactivate Account
                        </button>
                    </div>
                </div>
            </div>
        `);
    },

    renderEditProfile() {
        const user = this.state.user || { name: '', email: '' }; // Fallback

        this.updateContent(`
            <div class="header-row">
                <button class="btn" onclick="app.renderProfile()">
                    <i class="fas fa-arrow-left"></i> Back
                </button>
                <h1>Edit Profile</h1>
            </div>
            
            <div class="card glass fade-in" style="max-width: 600px; margin: 0 auto;">
                <form id="edit-profile-form" onsubmit="app.handleEditProfile(event)">
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Display Name</label>
                        <input type="text" id="edit-name" value="${user.name}" style="width: 100%; padding: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-md); background: rgba(255,255,255,0.5);" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Email (Cannot be changed)</label>
                        <input type="email" id="edit-email" value="${user.email}" style="width: 100%; padding: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-md); background: rgba(200,200,200,0.5); cursor: not-allowed;" disabled>
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">New Password</label>
                        <input type="password" id="edit-password" placeholder="Leave blank to keep current password" style="width: 100%; padding: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-md); background: rgba(255,255,255,0.5);">
                    </div>
                    
                    <button type="submit" class="btn btn-primary" id="save-profile-btn" style="width: 100%; padding: 1rem; justify-content: center; margin-top: 1rem;">
                        Save Changes
                    </button>
                    <div id="profile-msg" style="text-align: center; margin-top: 1rem; font-weight: 600;"></div>
                </form>
            </div>
        `);
    },

    async handleEditProfile(event) {
        event.preventDefault();
        const btn = document.getElementById('save-profile-btn');
        const msg = document.getElementById('profile-msg');

        const name = document.getElementById('edit-name').value;
        const password = document.getElementById('edit-password').value;
        const email = this.state.user.email;

        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        btn.disabled = true;

        if (this.isSimulationMode) {
            // Update local state
            this.state.user.name = name;
            if (password) this.state.user.password = password; // Not truly secure but works for sim
            localStorage.setItem('edu_ai_user', JSON.stringify(this.state.user));

            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> Saved!';
                btn.style.background = '#28a745';
                setTimeout(() => {
                    this.renderProfile();
                }, 1000);
            }, 800);
            return;
        }

        try {
            const resp = await fetch(`${this.API_URL}/users/${email}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password: password || this.state.user.password })
            });

            const data = await resp.json();

            if (data.success) {
                // Update local session
                this.state.user = data.user;
                localStorage.setItem('edu_ai_user', JSON.stringify(data.user));

                btn.innerHTML = '<i class="fas fa-check"></i> Saved!';
                btn.style.background = '#28a745';

                setTimeout(() => {
                    this.renderProfile();
                }, 1000);
            } else {
                msg.textContent = `Error: ${data.message}`;
                msg.style.color = 'var(--danger-color)';
                btn.innerHTML = 'Save Changes';
                btn.disabled = false;
            }
        } catch (err) {
            console.error('Profile update failed:', err);
            msg.textContent = 'Cannot connect to server. Running in Simulation Mode?';
            msg.style.color = 'var(--danger-color)';
            btn.innerHTML = 'Save Changes';
            btn.disabled = false;
        }
    },

    renderDashboard() {
        const content = document.getElementById('dashboard-content');
        if (this.state.userRole === 'teacher') {
            this.renderTeacherDashboard(content);
        } else if (this.state.userRole === 'student') {
            this.renderStudentDashboard(content);
        } else {
            this.renderParentDashboard(content);
        }
    },

    renderTeacherDashboard(container) {
        this.updateContent(`
            <div class="header-row">
                <div>
                    <h1>${this.t('welcome')}, ${this.t('teacher')}</h1>
                    <p class="text-muted">Here is what's happening with your classes today.</p>
                </div>
                <button class="btn btn-primary" onclick="app.showCreateAssignment()">
                    <i class="fas fa-plus"></i> ${this.t('create')}
                </button>
            </div>

            <div class="stats-grid">
                <div class="stat-card glass fade-in">
                    <h3>${this.t('submissions')}</h3>
                    <div class="value">24 / 32</div>
                    <div class="trend up"><i class="fas fa-arrow-up"></i> 12% from yesterday</div>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.1s">
                    <h3>${this.t('avgScore')}</h3>
                    <div class="value">74%</div>
                    <div class="trend down"><i class="fas fa-arrow-down"></i> 3% from last test</div>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.2s">
                    <h3>${this.t('atRisk')}</h3>
                    <div class="value">4</div>
                    <div class="trend up" style="color: var(--danger-color)">Requires Attention</div>
                </div>
            </div>

            <div class="grid-2" style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div class="card glass">
                    <h2>${this.t('recent')}</h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 1rem;">
                        <thead>
                            <tr style="text-align: left; border-bottom: 2px solid var(--glass-border);">
                                <th style="padding: 1rem 0;">Assignment Name</th>
                                <th>Date Created</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.state.assignments.map(a => `
                                <tr style="border-bottom: 1px solid var(--glass-border);">
                                    <td style="padding: 1rem 0; font-weight: 600;">${a.title}</td>
                                    <td>${a.date}</td>
                                    <td><span class="badge ${a.status.toLowerCase()}">${a.status}</span></td>
                                    <td><button class="btn" onclick="app.viewAssignment(${a.id})">Review</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="card glass">
                    <h2>${this.t('heatmap')}</h2>
                    <p class="text-muted" style="margin-bottom: 1rem;">Topic-wise performance</p>
                    <div class="heatmap">
                        <div class="heat-cell heat-high" title="Algebra">Alg</div>
                        <div class="heat-cell heat-mid" title="Geometry">Geo</div>
                        <div class="heat-cell heat-low" title="Trigonometry">Tri</div>
                        <div class="heat-cell heat-high" title="Calculus">Cal</div>
                        <div class="heat-cell heat-mid" title="Statistics">Sta</div>
                        <div class="heat-cell heat-low" title="Logic">Log</div>
                    </div>
                    <div style="margin-top: 1.5rem;">
                        <p style="font-size: 0.8rem; font-weight: 600;">⚠️ Struggle Alert</p>
                        <p style="font-size: 0.8rem;" class="text-muted">35% of students are failing Trigonometry basics.</p>
                    </div>
                </div>
            </div>
        `);
    },

    renderStudentDashboard(container) {
        this.updateContent(`
            <div class="header-row">
                <div>
                    <h1>${this.t('hello')}, ${this.t('student')}!</h1>
                    <p class="text-muted">Ready to level up your knowledge?</p>
                </div>
            </div>

            <div class="stats-grid">
                <div class="stat-card glass fade-in" style="background: linear-gradient(135deg, #6366f120 0%, #a855f720 100%)">
                    <h3>Overall Progress</h3>
                    <div class="value">78%</div>
                    <p class="text-muted">Rank: Top 15%</p>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.1s">
                    <h3>${this.t('pending')}</h3>
                    <div class="value">2</div>
                    <p class="text-muted">Due this week</p>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.2s">
                    <h3>${this.t('badges')}</h3>
                    <div class="value">12</div>
                    <p class="text-muted">Next: Math Whiz</p>
                </div>
            </div>

            <div class="card glass fade-in" style="margin-top: 2rem;">
                <h2>${this.t('latestFeedback')}</h2>
                <div id="latest-feedback-container">
                    <div style="margin-top: 1rem; padding: 1.5rem; border-radius: var(--radius-md); background: #f0f9ff; border-left: 4px solid var(--primary-color);">
                        <p style="font-weight: 600; color: #0369a1;">Assignment: Algebra Basics (Score: 85/100)</p>
                        <p style="margin: 0.5rem 0;">✅ Great job on quadratic equations. <br>❌ Small mistake in step 3 of the word problem. <br>💡 Recommendation: Revise factoring methods.</p>
                        <button class="btn btn-primary" style="margin-top: 1rem;" onclick="app.explainMistake(1)">
                            <i class="fas fa-lightbulb"></i> ${this.t('explain')}
                        </button>
                    </div>
                </div>
            </div>

            <div class="card glass fade-in" style="margin-top: 2rem;">
                <h2>${this.t('submitWork')}</h2>
                <div id="ocr-simulation" style="margin-top: 1.5rem; padding: 2rem; border: 2px dashed var(--glass-border); text-align: center; border-radius: var(--radius-md);">
                    <i class="fas fa-camera fa-2x" style="color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <p>Upload a photo of your handwritten answer</p>
                    <input type="file" id="handwritten-upload" style="display: none;" onchange="app.simulateOCR()">
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="document.getElementById('handwritten-upload').click()">
                        <i class="fas fa-upload"></i> Upload Photo
                    </button>
                </div>
            </div>
        `);
    },

    renderStudentProgress() {
        this.updateContent(`
            <div class="header-row">
                <div>
                    <h1>Academic Performance Detail</h1>
                    <p class="text-muted">In-depth analysis for <strong>Ayaan</strong></p>
                </div>
            </div>
            
            <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                <div class="card glass fade-in">
                    <h2>Subject Breakdown</h2>
                    <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem;">
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>Mathematics</span>
                                <span style="font-weight: 700;">85%</span>
                            </div>
                            <div style="height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden;">
                                <div style="width: 85%; height: 100%; background: var(--secondary-color);"></div>
                            </div>
                            <p style="font-size: 0.8rem; margin-top: 0.4rem;" class="text-muted">Strong in Geometry, needs practice in Algebra.</p>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>Science</span>
                                <span style="font-weight: 700;">65%</span>
                            </div>
                            <div style="height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden;">
                                <div style="width: 65%; height: 100%; background: var(--accent-color);"></div>
                            </div>
                            <p style="font-size: 0.8rem; margin-top: 0.4rem;" class="text-muted">Improving trend in Biology lab work.</p>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>English</span>
                                <span style="font-weight: 700;">92%</span>
                            </div>
                            <div style="height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden;">
                                <div style="width: 92%; height: 100%; background: var(--primary-color);"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card glass fade-in" style="animation-delay: 0.1s">
                    <h2>Teacher's Perspective</h2>
                    <div style="margin-top: 1.5rem; padding: 1.5rem; border-radius: var(--radius-md); background: #fdf2f8; border-left: 4px solid #db2777;">
                        <p style="font-weight: 600; color: #9d174d;"><i class="fas fa-comment-alt"></i> Prof. Sayali Nale</p>
                        <p style="margin: 0.5rem 0; font-size: 0.95rem;">Ayaan is showing great curiosity. His spatial reasoning is top-tier. I've suggested some advanced Geometry kits to keep him challenged. Let's work on his Algebra speed together.</p>
                    </div>
                    <button class="btn btn-primary" onclick="app.messageTeacher()" style="margin-top: 1.5rem; width: 100%; justify-content: center;">
                        <i class="fas fa-envelope"></i> Message Teacher
                    </button>
                </div>
            </div>
        `);
    },

    renderParentDashboard(container) {
        this.updateContent(`
             <div class="header-row">
                <div>
                    <h1>Parent Dashboard</h1>
                    <p class="text-muted">Quick glance at Ayaan's status</p>
                </div>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card glass fade-in">
                    <h3>Overall GPA</h3>
                    <div class="value">3.8 / 4.0</div>
                    <div class="trend up"><i class="fas fa-arrow-up"></i> Top 5% of class</div>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.1s">
                    <h3>Attendance</h3>
                    <div class="value">94%</div>
                    <div class="trend up">Excellent</div>
                </div>
                <div class="stat-card glass fade-in" style="animation-delay: 0.2s">
                    <h3>Homework Sync</h3>
                    <div class="value">100%</div>
                    <div class="trend up">Up to date</div>
                </div>
            </div>

            <div class="card glass fade-in">
                <h2>Recent Significant Events</h2>
                <div style="margin-top: 1rem;">
                    <div style="padding: 1rem; border-bottom: 1px solid var(--glass-border); display: flex; gap: 1rem; align-items: center;">
                        <div style="width: 40px; height: 40px; border-radius: 50%; background: #dcfce7; color: #166534; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-award"></i>
                        </div>
                        <div>
                            <p style="font-weight: 600; margin: 0;">Math Whiz Badge Earned</p>
                            <p class="text-muted" style="font-size: 0.8rem; margin: 0;">2 hours ago | For Geometry excellence</p>
                        </div>
                    </div>
                    <div style="padding: 1rem; display: flex; gap: 1rem; align-items: center;">
                        <div style="width: 40px; height: 40px; border-radius: 50%; background: #fef2f2; color: #991b1b; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-exclamation-circle"></i>
                        </div>
                        <div>
                            <p style="font-weight: 600; margin: 0;">Upcoming Science Quiz</p>
                            <p class="text-muted" style="font-size: 0.8rem; margin: 0;">Tomorrow | Topic: Photosynthesis</p>
                        </div>
                    </div>
                </div>
            </div>
        `);
    },

    // Actions
    explainMistake(id) {
        alert("AI Explanation: You used a positive sign (+) where a negative sign (-) was required in the subtraction of the constant. Step 3 should result in (x-5) not (x+5).");
    },

    showCreateAssignment() {
        const content = document.getElementById('dashboard-content');
        content.innerHTML = `
            <div class="header-row">
                <button class="btn" onclick="app.renderDashboard()">
                    <i class="fas fa-arrow-left"></i> Back
                </button>
                <h1>Create New Assignment</h1>
            </div>
            <div class="card glass fade-in" style="max-width: 800px;">
                <form id="assignment-form" onsubmit="event.preventDefault(); app.saveAssignment();">
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Title</label>
                        <input type="text" id="title" style="width: 100%; padding: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-md);" placeholder="e.g. Calculus Basics">
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Instructions</label>
                        <textarea style="width: 100%; padding: 1rem; border: 1px solid var(--glass-border); border-radius: var(--radius-md); height: 100px;"></textarea>
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Upload Answer Key (PDF/Image)</label>
                        <div style="border: 2px dashed var(--glass-border); padding: 2rem; text-align: center; border-radius: var(--radius-md);">
                            <i class="fas fa-cloud-upload-alt fa-2x" style="color: var(--text-muted); margin-bottom: 1rem;"></i>
                            <p>Drag and drop or click to upload</p>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; padding: 1rem; justify-content: center;">Create Assignment</button>
                </form>
            </div>
        `;
    },

    async saveAssignment() {
        const titleInput = document.getElementById('title');
        const title = titleInput.value || "Untitled Assignment";

        const payload = {
            title: title,
            status: 'Pending',
            date: new Date().toISOString().split('T')[0],
            user_role: this.state.userRole
        };

        try {
            const resp = await fetch(`${this.API_URL}/assignments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const newAssignment = await resp.json();
            this.state.assignments.unshift(newAssignment);
            this.renderDashboard();
        } catch (err) {
            alert('Failed to save assignment');
        }
    },

    simulateOCR() {
        const container = document.getElementById('ocr-simulation');
        container.innerHTML = `
            <div class="fade-in">
                <i class="fas fa-spinner fa-spin fa-2x" style="color: var(--primary-color); margin-bottom: 1rem;"></i>
                <p>AI is reading your handwriting...</p>
                <div style="width: 100%; height: 4px; background: #e2e8f0; border-radius: 2px; margin-top: 1rem; overflow: hidden;">
                    <div id="ocr-progress" style="width: 0%; height: 100%; background: var(--primary-color); transition: width 2s linear;"></div>
                </div>
            </div>
        `;

        setTimeout(() => {
            document.getElementById('ocr-progress').style.width = '100%';
        }, 100);

        setTimeout(() => {
            this.showGradingSimulation();
        }, 2200);
    },

    showGradingSimulation() {
        const container = document.getElementById('ocr-simulation');
        container.innerHTML = `
            <div class="fade-in" style="text-align: left;">
                <h3 style="color: var(--secondary-color);"><i class="fas fa-check-circle"></i> Text Extracted!</h3>
                <div style="padding: 1rem; background: #f8fafc; border-radius: var(--radius-sm); margin: 1rem 0; font-family: monospace; border: 1px solid var(--glass-border);">
                    "The area of the triangle is 1/2 * base * height. Base is 10, height is 5. So Area = 1/2 * 10 * 5 = 25 square units."
                </div>
                <p><strong>AI Auto-Grading in progress...</strong> Comparing with teacher's answer key.</p>
                <button class="btn btn-primary" style="margin-top: 1rem;" onclick="app.finishGrading()">See Results</button>
            </div>
        `;
    },

    finishGrading() {
        const feedbackContainer = document.getElementById('latest-feedback-container');
        const newFeedback = document.createElement('div');
        newFeedback.className = 'fade-in';
        newFeedback.style = 'margin-top: 1rem; padding: 1.5rem; border-radius: var(--radius-md); background: #f0fdf4; border-left: 4px solid var(--secondary-color);';
        newFeedback.innerHTML = `
            <p style="font-weight: 600; color: #166534;">Assignment: Geometry Quiz (Score: 100/100)</p>
            <p style="margin: 0.5rem 0;">✅ Perfect calculation. <br>✅ Correct use of formula. <br>💡 Pro Tip: Always include units in your final answer.</p>
            <button class="btn btn-primary" style="margin-top: 1rem; background: var(--secondary-color);" onclick="app.explainMistake(2)">
                <i class="fas fa-lightbulb"></i> Deep Dive Explanation
            </button>
        `;
        feedbackContainer.prepend(newFeedback);

        const ocrContainer = document.getElementById('ocr-simulation');
        ocrContainer.innerHTML = `
            <i class="fas fa-check-circle fa-2x" style="color: var(--secondary-color); margin-bottom: 1rem;"></i>
            <p>Submission Successful! Check your feedback above.</p>
            <button class="btn" onclick="app.renderDashboard()">Submit Another</button>
        `;

        // Update state
        this.state.assignments.find(a => a.id === 2).status = 'Graded';
    },

    startPractice(topic) {
        this.updateContent(`
            <div class="header-row">
                <h1>AI Practice: ${topic}</h1>
                <button class="btn btn-secondary" onclick="app.renderStudyPlan()">Back to Plan</button>
            </div>
            
            <div class="card glass fade-in" style="max-width: 800px; margin: 2rem auto;">
                <p class="text-muted">Question 1 of 5</p>
                <h2 style="margin: 1rem 0;">What is the result of rationalizing the denominator of <strong>1 / √2</strong>?</h2>
                
                <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 2rem;">
                    <label class="btn" style="justify-content: flex-start; background: #fff; cursor: pointer;">
                        <input type="radio" name="practice-q" value="a" style="margin-right: 1rem;"> √2 / 1
                    </label>
                    <label class="btn" style="justify-content: flex-start; background: #fff; cursor: pointer;">
                        <input type="radio" name="practice-q" value="b" style="margin-right: 1rem;"> √2 / 2
                    </label>
                    <label class="btn" style="justify-content: flex-start; background: #fff; cursor: pointer;">
                        <input type="radio" name="practice-q" value="c" style="margin-right: 1rem;"> 2 / √2
                    </label>
                </div>
                
                <button class="btn btn-primary" style="margin-top: 2rem; width: 100%; justify-content: center;" onclick="app.submitPracticeAnswer()">
                    Submit Answer
                </button>
            </div>
        `);
    },

    submitPracticeAnswer() {
        const selected = document.querySelector('input[name="practice-q"]:checked');
        if (!selected) {
            alert("Please select an answer first!");
            return;
        }

        const isCorrect = selected.value === 'b';
        const feedback = isCorrect ?
            "✨ Brilliant! You correctly identified that multiplying by √2/√2 gives √2/2." :
            "❌ Not quite. To rationalize 1/√2, multiply both numerator and denominator by √2. Try again!";

        alert(feedback);
        if (isCorrect) app.renderStudyPlan();
    },

    assignRevision(student) {
        alert("✅ Revision materials for Fractions has been sent to " + student + "'s personalized dashboard.");
    },

    viewGeneratedDeck() {
        this.updateContent(`
            <div class="header-row">
                <h1>Algebra Revision Deck</h1>
                <button class="btn btn-secondary" onclick="app.renderAnalytics()">Close</button>
            </div>
            <div class="card glass fade-in" style="aspect-ratio: 16/9; display: flex; align-items: center; justify-content: center; text-align: center; background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white;">
                <div>
                    <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Common Sign Errors</h2>
                    <p style="font-size: 1.2rem; max-width: 600px; opacity: 0.8;">Slide 1: Why (x+5)(x-5) results in a negative constant term.</p>
                    <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: center;">
                        <button class="btn btn-primary" disabled><i class="fas fa-chevron-left"></i> Previous</button>
                        <button class="btn btn-primary">Next <i class="fas fa-chevron-right"></i></button>
                    </div>
                </div>
            </div>
        `);
    },

    messageTeacher() {
        const msg = prompt("Compose your message to Prof. Sayali Nale:");
        if (msg) {
            alert("✅ Message sent to the teacher successfully!");
        }
    },

    explainMistake(id) {
        alert("AI Explanation: You used a positive sign (+) where a negative sign (-) was required in the subtraction of the constant. Step 3 should result in (x-5) not (x+5).");
    },

    viewStudentFeedback(id) {
        const assignment = this.state.assignments.find(a => a.id === id);
        if (!assignment) return;

        this.updateContent(`
            <div class="header-row">
                <h1>Feedback: ${assignment.title}</h1>
                <button class="btn btn-secondary" onclick="app.renderMyWork()">Back to My Work</button>
            </div>
            
            <div class="card glass fade-in" style="margin-top: 2rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="margin: 0;">Score: <span style="color: var(--secondary-color);">85/100</span></h2>
                        <p class="text-muted">Graded by EduAI on ${assignment.date}</p>
                    </div>
                    <span class="badge graded">Graded</span>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                    <div>
                        <h3>AI Insights</h3>
                        <div style="margin-top: 1rem; padding: 1.5rem; border-radius: var(--radius-md); background: #f0f9ff; border-left: 4px solid var(--primary-color);">
                            <p><strong>Strength:</strong> Dynamic application of quadratic formulas.</p>
                            <p style="margin-top: 1rem;"><strong>Growth Area:</strong> Attention to detail in multi-step expansions (sign errors detected).</p>
                        </div>
                    </div>
                    <div>
                        <h3>Recommended Action</h3>
                        <div style="margin-top: 1rem; padding: 1.5rem; border-radius: var(--radius-md); background: #fffbeb; border-left: 4px solid var(--accent-color);">
                            <p>Complete the 5-minute "Sign Error Prevention" interactive drill in your Study Plan.</p>
                            <button class="btn btn-primary" style="margin-top: 1rem; background: var(--accent-color);" onclick="app.renderStudyPlan()">Go to Study Plan</button>
                        </div>
                    </div>
                </div>

                <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--glass-border);">
                    <h3>Detailed Comments</h3>
                    <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
                        <div style="padding: 1rem; background: var(--bg-main); border-radius: var(--radius-md);">
                            <p style="font-weight: 600;">Question 3: Expand (x+5)(x-5)</p>
                            <p style="font-size: 0.9rem; margin-top: 0.5rem;">"You correctly identified this as a difference of squares pattern, but made a sign error in the final step. Remember that (a+b)(a-b) = a² - b²."</p>
                            <button class="btn" style="margin-top: 1rem; font-size: 0.8rem;" onclick="app.explainMistake(${id})">
                                <i class="fas fa-lightbulb"></i> Explain This Mistake
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `);
    },

    getFooterHTML() {
        return `
            <footer class="footer">
                <div class="footer-brand">
                    <i class="fas fa-robot"></i> EduAI Assistant
                </div>
                <div class="footer-links">
                    <a href="#">Help Center</a>
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Service</a>
                    <a href="#">Contact Support</a>
                </div>
                <div>&copy; 2026 EduAI Assistant. Empowering Education.</div>
            </footer>
        `;
    },

    updateContent(html) {
        const content = document.getElementById('dashboard-content');
        if (content) {
            content.innerHTML = html + this.getFooterHTML();
            content.scrollTop = 0;
        }
    }
};

window.onload = () => app.init();
