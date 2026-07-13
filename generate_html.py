import json

with open("courses_data.json", "r", encoding="utf-8") as f:
    courses = json.load(f)

html = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Advanced Courses | Carvia</title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-dark: #020617;
            --bg-card: rgba(30, 41, 59, 0.7);
            --primary: #38bdf8;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
        }

        body {
            margin: 0;
            padding: 0;
            font-family: 'Poppins', sans-serif;
            background: linear-gradient(135deg, var(--bg-dark), #0f172a);
            color: var(--text-main);
            display: flex;
            min-height: 100vh;
        }

        /* Sidebar Standard */
        .sidebar {
            width: 250px;
            background: rgba(15, 23, 42, 0.9);
            padding: 20px;
            border-right: 1px solid rgba(255, 255, 255, 0.1);
            position: fixed;
            height: 100vh;
            backdrop-filter: blur(10px);
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .sidebar .logo {
            font-size: 24px;
            font-weight: bold;
            color: var(--primary);
            text-align: center;
            margin-bottom: 20px;
            letter-spacing: 2px;
        }

        .sidebar a {
            display: block;
            color: var(--text-muted);
            text-decoration: none;
            padding: 12px 15px;
            border-radius: 8px;
            transition: all 0.3s ease;
        }

        .sidebar a:hover, .sidebar a.active {
            background: var(--primary);
            color: var(--bg-dark);
            font-weight: 600;
        }

        /* Main Content */
        .main-content {
            margin-left: 290px;
            padding: 40px;
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 30px;
        }

        .header h1 {
            margin: 0 0 10px 0;
            font-size: 32px;
        }

        .header p {
            color: var(--text-muted);
            margin: 0;
        }

        /* Glassmorphism Cards layout (Vertical) */
        .course-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .course-card {
            background: var(--bg-card);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 15px;
            padding: 25px;
            backdrop-filter: blur(10px);
            transition: transform 0.3s ease, border-color 0.3s ease;
            cursor: pointer;
        }

        .course-card:hover {
            transform: translateY(-5px);
            border-color: var(--primary);
            box-shadow: 0 10px 20px rgba(0,0,0,0.5);
        }

        .course-card h3 {
            margin: 0 0 10px 0;
            color: var(--primary);
            font-size: 22px;
        }

        .course-card p {
            color: var(--text-muted);
            margin: 0;
            font-size: 14px;
        }

        /* Detail View */
        #detail-view {
            display: none;
        }

        .back-btn {
            background: rgba(255,255,255,0.1);
            border: none;
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            cursor: pointer;
            margin-bottom: 20px;
            font-family: 'Poppins', sans-serif;
            transition: all 0.3s;
        }

        .back-btn:hover {
            background: var(--primary);
            color: black;
        }

        .module-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .module-card {
            background: rgba(30, 41, 59, 0.5);
            border-left: 4px solid var(--primary);
            border-radius: 10px;
            padding: 20px;
        }

        .module-card h4 {
            margin: 0 0 15px 0;
            font-size: 18px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .btn-video {
            background: #ef4444;
            color: white;
            text-decoration: none;
            padding: 8px 15px;
            border-radius: 5px;
            font-size: 13px;
        }

        .btn-video:hover {
            background: #dc2626;
        }

        .task-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .task-item {
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            color: var(--text-muted);
        }

        .lab-card {
            background: #000;
            padding: 20px;
            border-radius: 10px;
            border: 1px solid #333;
            margin-top: 20px;
        }
        
        .progress-container {
            margin-bottom: 25px;
            background: rgba(0,0,0,0.3);
            border-radius: 10px;
            padding: 15px;
        }
        
        .progress-bar {
            height: 10px;
            background: rgba(255,255,255,0.1);
            border-radius: 5px;
            margin-top: 10px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: var(--primary);
            width: 0%;
            transition: width 0.3s;
        }
    </style>
</head>
<body>

    <!-- Unified Sidebar -->
    <nav class="sidebar">
        <div class="logo">Carvia</div>
        <a href="dashboardcollege.html" class="active">&#8592; Back to Dashboard</a>
    </nav>

    <div class="main-content">
        <!-- List View -->
        <div id="list-view">
            <div class="header">
                <h1>Advanced Premium Courses</h1>
                <p>Select a track to start mastering your skills. (Stacked vertically as requested!)</p>
            </div>
            
            <div class="course-list" id="course-container">
            </div>
        </div>

        <!-- Detail View -->
        <div id="detail-view">
            <button class="back-btn" onclick="goBack()">&#8592; All Courses</button>
            <div class="header">
                <h1 id="course-title">Course Title</h1>
                <p>Track your progress and access premium resources.</p>
            </div>
            
            <div class="progress-container">
                <div>Course Progress</div>
                <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill"></div>
                </div>
            </div>

            <div class="module-list" id="module-container">
                <!-- Modules injected here -->
            </div>
        </div>
    </div>

    <script>
        const coursesData = """ + json.dumps(courses) + """;

        function renderList() {
            const container = document.getElementById('course-container');
            container.innerHTML = '';
            
            coursesData.forEach((course) => {
                const card = document.createElement('div');
                card.className = 'course-card';
                card.onclick = () => showCourse(course.id);
                
                let numModules = course.modules ? course.modules.length : 0;
                
                card.innerHTML = `
                    <h3>${course.title}</h3>
                    <p>${numModules} Modules available</p>
                `;
                container.appendChild(card);
            });
        }

        function showCourse(id) {
            document.getElementById('list-view').style.display = 'none';
            document.getElementById('detail-view').style.display = 'block';
            
            const course = coursesData.find(c => c.id === id);
            document.getElementById('course-title').innerText = course.title;
            
            const container = document.getElementById('module-container');
            container.innerHTML = '';
            
            if (course.modules) {
                course.modules.forEach((mod, modIdx) => {
                    const card = document.createElement('div');
                    card.className = 'module-card';
                    
                    let vidHtml = '';
                    if (mod.video) {
                        vidHtml = `<a href="${mod.video}" target="_blank" class="btn-video">▶ Watch Video</a>`;
                    }
                    
                    let tasksHtml = '';
                    if (mod.tasks && mod.tasks.length > 0) {
                        mod.tasks.forEach((task, taskIdx) => {
                            const taskId = `${course.id}_${modIdx}_${taskIdx}`;
                            let checked = localStorage.getItem(taskId) === 'true' ? 'checked' : '';
                            tasksHtml += `
                                <div class="task-item">
                                    <input type="checkbox" id="${taskId}" onchange="updateProgress('${course.id}')" ${checked}>
                                    <label for="${taskId}">${task}</label>
                                </div>
                            `;
                        });
                    } else {
                        tasksHtml = `<div class="task-item">No tasks for this module.</div>`;
                    }
                    
                    card.innerHTML = `
                        <h4>${mod.title} ${vidHtml}</h4>
                        <div class="task-list">${tasksHtml}</div>
                    `;
                    container.appendChild(card);
                });
            }
            
            if (course.code_lab || course.portfolio) {
                const extra = document.createElement('div');
                extra.className = 'lab-card';
                
                let extraHtml = '<h4>Tools</h4>';
                if (course.code_lab) {
                    extraHtml += `<p style="color:var(--text-muted)"><strong>Code Lab:</strong> ${course.code_lab}</p>`;
                }
                if (course.portfolio) {
                    // Truncate portfolio for display 
                    extraHtml += `<p style="color:var(--text-muted)"><strong>Portfolio template available</strong></p>`;
                }
                extra.innerHTML = extraHtml;
                container.appendChild(extra);
            }
            
            updateProgress(course.id);
        }

        function updateProgress(courseId) {
            const course = coursesData.find(c => c.id === courseId);
            let totalTasks = 0;
            let completedTasks = 0;
            
            if (!course.modules) return;
            
            course.modules.forEach((mod, modIdx) => {
                if (mod.tasks) {
                    mod.tasks.forEach((task, taskIdx) => {
                        totalTasks++;
                        const taskId = `${course.id}_${modIdx}_${taskIdx}`;
                        const checkbox = document.getElementById(taskId);
                        if (checkbox) {
                            localStorage.setItem(taskId, checkbox.checked);
                            if (checkbox.checked) completedTasks++;
                        } else {
                            if (localStorage.getItem(taskId) === 'true') completedTasks++;
                        }
                    });
                }
            });
            
            const percent = totalTasks === 0 ? 100 : (completedTasks / totalTasks) * 100;
            document.getElementById('progress-fill').style.width = percent + '%';
        }

        function goBack() {
            document.getElementById('list-view').style.display = 'block';
            document.getElementById('detail-view').style.display = 'none';
        }

        // Init
        renderList();
    </script>
</body>
</html>
"""

with open("extarcourse.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Successfully transformed extarcourse.html")
