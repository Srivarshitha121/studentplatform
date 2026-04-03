import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Code2, RefreshCw } from 'lucide-react';

const Playground = () => {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('// Write your JavaScript code here\nconsole.log("Hello, World!");');
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  const defaultTemplates = {
    javascript: '// Write your JavaScript code here\nconsole.log("Hello, World!");',
    python: '# Write your Python code here\nprint("Hello, World!")',
    java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, World!");\n  }\n}',
    cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello, World!" << endl;\n  return 0;\n}'
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    setCode(defaultTemplates[newLang]);
    setOutput('');
  };

  const runCode = () => {
    setIsExecuting(true);
    setOutput('');
    
    if (language === 'javascript') {
      const originalLog = console.log;
      let logs = [];
      console.log = (...args) => {
        logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' '));
      };

      try {
        // eslint-disable-next-line no-eval
        eval(code);
        setOutput(logs.join('\n') || 'Code executed successfully (no output).');
      } catch (err) {
        setOutput(`Error: ${err.message}`);
      } finally {
        console.log = originalLog;
        setIsExecuting(false);
      }
    } else {
      // Simulate network delay for other languages
      setTimeout(() => {
        setIsExecuting(false);
        setOutput(`[Simulation] ${language.toUpperCase()} execution successful.\n\nOutput: Hello from the adaptive compiler!\n(Real compilation for non-JS languages requires a backend sandbox).`);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center">
              <Code2 className="mr-3 text-indigo-600" /> Interactive Playground
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Write, compile, and execute code in the browser.</p>
          </div>
          
          <div className="flex space-x-4 items-center">
            <select 
              value={language} 
              onChange={handleLanguageChange}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="javascript">JavaScript (Node.js)</option>
              <option value="python">Python 3</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
            <button 
              onClick={runCode}
              disabled={isExecuting}
              className="flex items-center px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isExecuting ? <RefreshCw className="mr-2 animate-spin" size={18} /> : <Play className="mr-2" size={18} />}
              Run Code
            </button>
          </div>
        </div>

        <div className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 h-[600px]">
          {/* Editor Area */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <span className="font-semibold text-gray-700 dark:text-gray-300">Code Editor</span>
              <span className="text-xs text-gray-500">Monaco Engine</span>
            </div>
            <div className="flex-grow">
              <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value)}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  padding: { top: 16 }
                }}
              />
            </div>
          </div>

          {/* Output Area */}
          <div className="bg-[#1e1e1e] rounded-2xl overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <span className="font-semibold text-gray-700 dark:text-gray-300">Terminal Output</span>
            </div>
            <div className="flex-grow p-4 overflow-auto">
              {output ? (
                <pre className="text-gray-300 font-mono text-sm whitespace-pre-wrap">{output}</pre>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-600 font-mono text-sm">
                  Run your code to see the output here...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playground;
