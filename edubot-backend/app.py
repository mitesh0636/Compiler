from flask import Flask, request, jsonify
from flask_cors import CORS
import subprocess
import uuid
import os
import google.generativeai as genai

app = Flask(__name__)
CORS(app)

# Set your Gemini API key
genai.configure(api_key="AIzaSyDqPJ3_4xLUxpFsdGqAEUcnmY7zhCVbxwE")

# ─────────────────────────────────────────────────────────────
# 1. Endpoint: Generate Coding Question using Gemini
# ─────────────────────────────────────────────────────────────
@app.route('/generate-question', methods=['GET'])
def generate_question():
    prompt = """
    Generate a beginner to intermediate level programming question that can be solved in Python, C, C++, or Java.
    The question should be clear, concise, and require around 10–30 lines of code which does not require any input. Avoid advanced topics.
    Provide only the question statement without code or answer. 
    """

    try:
        model = genai.GenerativeModel("models/gemini-2.5-flash-lite")
        response = model.generate_content(prompt)
        question = response.text.strip()
        return jsonify({'question': question})
    except Exception as e:
        return jsonify({'error': f'Gemini error: {str(e)}'}), 500


# ─────────────────────────────────────────────────────────────
# 2. Endpoint: Run and Evaluate Code using Gemini
# ─────────────────────────────────────────────────────────────
@app.route('/run', methods=['POST'])
def run_code():
    data = request.get_json()
    code = data.get('code')
    language = data.get('language')
    question = data.get('question')

    if not code or not language or not question:
        return jsonify({'error': 'Missing code, language, or question'}), 400

    filename = ''
    run_cmd = ''
    volume_path = os.getcwd().replace("\\", "/")
    unique_id = str(uuid.uuid4())[:8]

    if language == 'python':
        filename = f'{unique_id}.py'
        run_cmd = f'python /code/{filename}'
        docker_image = 'python:3.9'
    elif language == 'c':
        filename = f'{unique_id}.c'
        run_cmd = f'/bin/sh -c "gcc /code/{filename} -o /code/a.out && /code/a.out"'
        docker_image = 'gcc'
    elif language == 'cpp':
        filename = f'{unique_id}.cpp'
        run_cmd = f'/bin/sh -c "g++ /code/{filename} -o /code/a.out && /code/a.out"'
        docker_image = 'gcc'
    elif language == 'java':
        filename = f'Main{unique_id}.java'
        run_cmd = f'/bin/sh -c "javac /code/{filename} && java -cp /code Main{unique_id}"'
        docker_image = 'openjdk'
    else:
        return jsonify({'error': 'Unsupported language'}), 400

    file_path = os.path.join(os.getcwd(), filename)
    with open(file_path, 'w') as f:
        f.write(code)

    try:
        docker_command = f'docker run --rm -v "{volume_path}:/code" {docker_image} {run_cmd}'
        result = subprocess.run(
            docker_command,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=10,
            shell=True
        )
        output = result.stdout.decode('utf-8') + result.stderr.decode('utf-8')
    except subprocess.TimeoutExpired:
        output = 'Error: Execution timed out'
    finally:
        if os.path.exists(os.path.join(os.getcwd(), 'a.out')):
            os.remove('a.out')

    # ─── Gemini Evaluation ─────────────────────────────────────
    eval_prompt = f"""
    Evaluate the following solution for a programming problem.

    **Question:**
    {question}

    **Language:** {language}

    **Code:**
    ```{language}
    {code}
    ```

    **Output:**
    {output}

    Give a clear, concise evaluation: is the code correct, are there logic flaws, what edge cases are missing, and how can it be improved?
    """

    try:
        model = genai.GenerativeModel("models/gemini-2.5-flash-lite")
        gemini_response = model.generate_content(eval_prompt)
        ai_feedback = gemini_response.text
    except Exception as e:
        ai_feedback = f"AI Evaluation Failed: {str(e)}"

    return jsonify({
        'output': output,
        'ai_feedback': ai_feedback
    })


if __name__ == '__main__':
    app.run(debug=True)
