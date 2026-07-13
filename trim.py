import json
import re

file_path = r"c:\Users\savit\OneDrive\Desktop\CARVIA PROJECT 1\quizz.html"

with open(file_path, "r", encoding="utf-8") as f:
    text = f.read()

# Extract questionBank block
start_idx = text.find("const questionBank = {")
end_idx = text.find("};\n\n        const subjectNames") + 1

if start_idx != -1 and end_idx != -1:
    qb_text = text[start_idx:end_idx]
    json_str = qb_text.replace("const questionBank = ", "").strip()
    if json_str.endswith(";"):
        json_str = json_str[:-1]

    try:
        qb = json.loads(json_str)
        keys_to_remove = ["css", "html", "js", "ml", "ds", "cyber", "fullstack", "cloud", "iot"]
        for k in keys_to_remove:
            if k in qb:
                del qb[k]
        
        # We indent by 4 spaces
        new_qb_text = "const questionBank = " + json.dumps(qb, indent=4) + ";"
        
        # Replace questionBank
        text = text.replace(qb_text, new_qb_text)
        
        # Update subjectNames
        sn_start = text.find("const subjectNames = {")
        sn_end = text.find("};", sn_start) + 2
        
        new_sn_text = """const subjectNames = {
            "c": "C Programming",
            "cpp": "C++",
            "java": "Java",
            "python": "Python",
            "sql": "SQL Database"
        };"""
        
        text = text[:sn_start] + new_sn_text + text[sn_end:]
        
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(text)
        print("Successfully trimmed quizz.html")
    except Exception as e:
        print("JSON parse error:", e)
else:
    print("Could not find questionBank block")
