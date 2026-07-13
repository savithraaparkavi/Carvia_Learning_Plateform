import re
import json

with open("extarcourse.html", "r", encoding="utf-8") as f:
    content = f.read()

docs = content.split("<!DOCTYPE html>")
docs = [d for d in docs if d.strip()]

courses = []

for idx, doc in enumerate(docs):
    title_match = re.search(r"<title>(.*?)</title>", doc)
    title = title_match.group(1).replace("Premium App", "").replace("Premium", "").strip() if title_match else f"Course {idx+1}"
    
    sections = []
    
    code_match = re.search(r'<textarea id="code">(.*?)</textarea>', doc, re.DOTALL)
    code = code_match.group(1).strip() if code_match else None
    
    portfolio_match = re.search(r'function generatePortfolio\(\).*?let text = `(.*?)`;', doc, re.DOTALL)
    if not portfolio_match:
        portfolio_match = re.search(r'<pre id="portfolioText">(.*?)</pre>', doc, re.DOTALL)
    portfolio = portfolio_match.group(1).strip() if portfolio_match else None

    # Handle the Software Dev separately since it uses <li> instead of checkboxes
    if "Software Developer Mastery" in title:
        sec_blocks = re.findall(r'<div class="section">(.*?)</div>', doc, re.DOTALL)
        for sec in sec_blocks:
            sec_title_match = re.search(r"<h2>(.*?)</h2>", sec)
            sec_title = sec_title_match.group(1) if sec_title_match else "Overview"
            
            vid_match = re.search(r'href="(.*?)"', sec)
            vid = vid_match.group(1) if vid_match else None
            
            tasks = re.findall(r'<li>(.*?)</li>', sec)
            cleaned_tasks = [t.replace('✔', '').replace('🚀', '').strip() for t in tasks]
            
            sections.append({
                "title": sec_title.replace('🎥', '').replace('📚', '').replace('🔥', '').replace('💡', '').strip(),
                "video": vid,
                "tasks": cleaned_tasks
            })
    else:
        sec_blocks = re.findall(r'<div id=".*?" class="section">(.*?)</div>', doc, re.DOTALL)
        for sec in sec_blocks:
            sec_title_match = re.search(r"<h2>(.*?)</h2>", sec)
            sec_title = sec_title_match.group(1).strip() if sec_title_match else "Section"
            
            if "💻" in sec_title or "Code Lab" in sec_title or "Portfolio" in sec_title or "Idea Lab" in sec_title or "Command Lab" in sec_title or "UX Thinking Lab" in sec_title:
                continue
            
            vid_match = re.search(r"openVid\('(.*?)'\)", sec)
            vid = vid_match.group(1) if vid_match else None
            
            # Fix regex for task capturing
            tasks = re.findall(r'<div(?: class="task")?><input type="checkbox".*?>\s*(.*?)\s*</div>', sec)
            
            sections.append({
                "title": sec_title,
                "video": vid,
                "tasks": tasks
            })

    courses.append({
        "id": f"course_{idx}",
        "title": title.replace('Hub', '').strip(),
        "modules": sections,
        "code_lab": code,
        "portfolio": portfolio
    })

with open("courses_data.json", "w", encoding="utf-8") as f:
    json.dump(courses, f, indent=2)

print(f"Extracted {len(courses)} courses.")
