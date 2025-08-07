import React, { useState } from 'react';
import axios from 'axios';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';

function App() {
  const [code, setCode] = useState('// Write your code here');
  const [output, setOutput] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [language, setLanguage] = useState('python');
  const [question, setQuestion] = useState('');
  const [loadingQuestion, setLoadingQuestion] = useState(false);

  const getLanguageExtension = () => {
    switch (language) {
      case 'python': return python();
      case 'c':
      case 'cpp': return cpp();
      case 'java': return java();
      default: return python();
    }
  };

  const handleGenerateQuestion = async () => {
    setLoadingQuestion(true);
    setQuestion('Generating...');
    try {
      const res = await axios.get('http://127.0.0.1:5000/generate-question');
      setQuestion(res.data.question || 'Failed to generate question.');
    } catch (err) {
      setQuestion('❌ Error generating question');
    } finally {
      setLoadingQuestion(false);
    }
  };

  const handleRun = async () => {
    setOutput('⏳ Running...');
    setAiFeedback('');
    try {
      const response = await axios.post('http://127.0.0.1:5000/run', {
        code,
        language,
        question,
      });
      setOutput(response.data.output);
      setAiFeedback(response.data.ai_feedback || '');
    } catch (error) {
      setOutput('⚠️ Error connecting to server or running code');
      setAiFeedback('');
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#0d0d1f',
        color: '#ffffff',
        fontFamily: "'JetBrains Mono', monospace",
        minHeight: '100vh',
        padding: '20px',
        boxSizing: 'border-box',
      }}
    >
      <h1 style={{ color: '#66fcf1', marginBottom: '15px' }}>
        EduBot Code Runner + AI Evaluator
      </h1>

      <div style={{ marginBottom: '15px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontWeight: 'bold', color: '#f1fa8c' }}>
            Select Language:
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              marginLeft: '10px',
              backgroundColor: '#1e1e2e',
              color: '#ffffff',
              border: '1px solid #444',
              padding: '10px',
              borderRadius: '6px',
            }}
          >
            <option value="python">Python</option>
            <option value="c">C</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </div>

        <button
          onClick={handleGenerateQuestion}
          disabled={loadingQuestion}
          style={{
            backgroundColor: '#00bcd4',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            fontWeight: 'bold',
            borderRadius: '8px',
            cursor: 'pointer',
            marginTop: '5px',
          }}
        >
          🔄 Generate Question
        </button>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: 'bold', color: '#f1fa8c' }}>
          AI-Generated Question:
        </label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={4}
          disabled
          style={{
            width: '100%',
            padding: '10px',
            marginTop: '8px',
            backgroundColor: '#1e1e2e',
            color: '#ffffff',
            border: '1px solid #444',
            borderRadius: '6px',
            resize: 'none',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {/* Editor */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <CodeMirror
            value={code}
            height="500px"
            extensions={[getLanguageExtension()]}
            onChange={(value) => setCode(value)}
            theme="dark"
            basicSetup={{
              lineNumbers: true,
              highlightActiveLine: true,
              foldGutter: true,
            }}
            style={{
              backgroundColor: '#1b1b2f',
              fontSize: '14px',
              color: '#ffffff',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid #444',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
        </div>

        {/* Output & AI Feedback */}
        <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column' }}>
          <button
            onClick={handleRun}
            style={{
              marginBottom: '15px',
              padding: '12px',
              fontSize: '16px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #00feba, #5b548a)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              boxShadow: '0 0 10px rgba(0,255,255,0.4)',
              alignSelf: 'flex-start',
            }}
          >
            ▶️ Run Code
          </button>

          <h3 style={{ color: '#50fa7b', marginBottom: '5px' }}>🖥 Output:</h3>
          <pre
            style={{
              backgroundColor: '#121212',
              padding: '15px',
              borderRadius: '8px',
              border: '1px solid #444',
              color: '#f8f8f2',
              maxHeight: '180px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              fontSize: '14px',
            }}
          >
            {output}
          </pre>

          {aiFeedback && (
            <>
              <h3 style={{ color: '#f1fa8c', marginTop: '20px' }}>🧠 AI Feedback:</h3>
              <pre
                style={{
                  backgroundColor: '#121212',
                  padding: '15px',
                  borderRadius: '8px',
                  border: '1px solid #444',
                  color: '#f8f8f2',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontSize: '14px',
                }}
              >
                {aiFeedback}
              </pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
