import React, { useState, useEffect } from 'react';

export default function App() {
  // System configurations & Branding state
  const [appName, setAppName] = useState('Software Development Document Environment');
  const [themeMode, setThemeMode] = useState('dark'); // 'dark' or 'light'
  const [activeTab, setActiveTab] = useState(1); // Active SDLC Phase (1 to 7)

  // Auth & Roles state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ROLE_ADMIN'); // ADMIN, MAKER, CHECKER, APPROVER, AUDITOR
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(false);

  // Mock database stores
  const [documents, setDocuments] = useState([
    {
      id: 'doc-01',
      code: 'PAY-P101',
      filename: 'BusinessRequirements.pdf',
      version: '1.0',
      phase: 1,
      status: 'Indexed',
      owner: 'maker',
      summary: 'Outlines Core Card Payments integration specifications, SLA targets, and user journeys.',
      missing: 'Section 4.3 (PCI Data Retention Policies)',
      complianceScore: 82,
      improvements: 'Add digital signature requirements and PDF watermarking policies.',
      risks: 'Undocumented external settlement fallback paths.',
      similar: 'CRM-P101 (88% overlap)',
      qualityScore: 85
    },
    {
      id: 'doc-02',
      code: 'PAY-P201',
      filename: 'ArchitectureGuide.docx',
      version: '1.1',
      phase: 2,
      status: 'Pending Approval',
      owner: 'maker',
      summary: 'High-level deployment topology layout matching RabbitMQ and PostgreSQL replica setups.',
      missing: 'None. All architectural templates matched.',
      complianceScore: 100,
      improvements: 'Integrate dynamic Prometheus monitoring metrics endpoints.',
      risks: 'None.',
      similar: 'ABC-P201 (74% overlap)',
      qualityScore: 98
    }
  ]);

  const [auditLogs, setAuditLogs] = useState([
    { id: 1, timestamp: '2026-08-08 09:12:00', username: 'maker', ip: '192.168.1.10', operation: 'FILE_UPLOAD', fileName: 'ArchitectureGuide.docx' },
    { id: 2, timestamp: '2026-08-08 09:14:32', username: 'system_ai', ip: '127.0.0.1', operation: 'AI_ANALYSIS_COMPLETE', fileName: 'ArchitectureGuide.docx' }
  ]);

  // AI Interactive State
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: 'Hello! I am your offline Local RAG assistant. Ask me anything about the uploaded architecture guides or compliance files.' }
  ]);

  // Administration Controls state
  const [ldapEnabled, setLdapEnabled] = useState(false);
  const [pickupPath, setPickupPath] = useState('/tmp/sdde-pickup');
  const [activeChatModel, setActiveChatModel] = useState('llama3.2:latest');
  const [activeEmbedModel, setActiveEmbedModel] = useState('nomic-embed-text');

  // Ingestion fields
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadAppCode, setUploadAppCode] = useState('PAY');
  const [uploadVersion, setUploadVersion] = useState('1.0');
  const [uploadPhase, setUploadPhase] = useState(1);

  // Active View Tab inside workspace
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'workspace', 'admin', 'audit', 'reports'

  // Pre-select first document on load
  useEffect(() => {
    if (documents.length > 0) {
      setSelectedDoc(documents[0]);
    }
  }, [documents]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username || !password) return;

    // Auto-map roles for preview
    if (username.toLowerCase().includes('maker')) {
      setRole('ROLE_MAKER');
    } else if (username.toLowerCase().includes('checker')) {
      setRole('ROLE_CHECKER');
    } else if (username.toLowerCase().includes('approver')) {
      setRole('ROLE_APPROVER');
    } else if (username.toLowerCase().includes('auditor')) {
      setRole('ROLE_AUDITOR');
    } else {
      setRole('ROLE_ADMIN');
    }

    if (mfaEnabled) {
      setMfaStep(true);
    } else {
      setIsLoggedIn(true);
      logEvent(username, 'LOGIN_SUCCESS', 'N/A');
    }
  };

  const handleMfaVerify = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    logEvent(username, 'LOGIN_SUCCESS_MFA', 'N/A');
  };

  const handleLogout = () => {
    logEvent(username || 'user', 'LOGOUT', 'N/A');
    setIsLoggedIn(false);
    setMfaStep(false);
    setUsername('');
    setPassword('');
  };

  const logEvent = (user, operation, fileName) => {
    const newLog = {
      id: Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      username: user,
      ip: '192.168.1.15',
      operation,
      fileName
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    const newDocId = 'doc-' + Date.now();
    const cleanFilename = uploadFile.name;
    const currentCount = documents.filter(d => d.phase === Number(uploadPhase)).length;
    const docCode = `${uploadAppCode.toUpperCase()}-P${uploadPhase}${String(currentCount + 1).padStart(2, '0')}`;

    const newDoc = {
      id: newDocId,
      code: docCode,
      filename: cleanFilename,
      version: uploadVersion,
      phase: Number(uploadPhase),
      status: 'Indexed',
      owner: username || 'maker',
      summary: `Summarized contents for ingested deliverable: ${cleanFilename}. Successfully scanned for malware.`,
      missing: 'None detected. Complies with security policies.',
      complianceScore: 94,
      improvements: 'Maintain explicit OpenTelemetry monitoring setups.',
      risks: 'Low Risk: Local processing completed.',
      similar: 'PAY-P101 (15% similarity overlap)',
      qualityScore: 95
    };

    setDocuments(prev => [newDoc, ...prev]);
    logEvent(username || 'maker', 'DOCUMENT_UPLOADED', cleanFilename);
    setUploadFile(null);
    setSelectedDoc(newDoc);
  };

  const triggerWorkflowAction = (docId, action) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        let nextStatus = doc.status;
        if (action === 'CHECK') nextStatus = 'Pending Approval';
        if (action === 'APPROVE') nextStatus = 'Approved';
        if (action === 'REJECT') nextStatus = 'Rejected';
        return { ...doc, status: nextStatus };
      }
      return doc;
    }));
    const targetDoc = documents.find(d => d.id === docId);
    logEvent(username || 'user', `WORKFLOW_${action}`, targetDoc ? targetDoc.filename : 'N/A');
  };

  const handleChatSend = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = { sender: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMessage]);
    setChatInput('');

    setTimeout(() => {
      let aiText = `Analyzing matching Local RAG vector spaces... Matches document version: [${selectedDoc ? selectedDoc.code : 'PAY-P101'} v1.0]. No compliance gaps found.`;
      setChatHistory(prev => [...prev, { sender: 'ai', text: aiText }]);
    }, 800);
  };

  const triggerReportDownload = (format, type) => {
    alert(`Generating ${format.toUpperCase()} report matching ${type.replace('_', ' ').toUpperCase()}... Download started successfully.`);
    logEvent(username || 'user', `REPORT_DOWNLOAD_${format.toUpperCase()}`, 'N/A');
  };

  // UI Theme class names
  const cardStyle = themeMode === 'dark' ? 'bg-[#1e293b] border-[#334155]' : 'bg-white border-gray-200';
  const textStyle = themeMode === 'dark' ? 'text-slate-100' : 'text-slate-800';
  const labelStyle = themeMode === 'dark' ? 'text-slate-400' : 'text-slate-500';

  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${themeMode === 'dark' ? 'bg-[#0f172a]' : 'bg-[#f8fafc]'}`}>
        <div className={`w-full max-w-md p-8 rounded-xl border shadow-xl ${cardStyle}`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className={`text-xl font-bold tracking-tight ${textStyle}`}>Branding Portal</h2>
            <button
              onClick={() => setThemeMode(prev => prev === 'dark' ? 'light' : 'dark')}
              className="text-xs px-2.5 py-1 rounded-md bg-slate-700 text-slate-200 hover:bg-slate-600"
            >
              Toggle {themeMode === 'dark' ? 'Light' : 'Dark'} Theme
            </button>
          </div>

          <h1 className={`text-2xl font-extrabold mb-8 text-center ${themeMode === 'dark' ? 'text-sky-400' : 'text-sky-600'}`}>{appName}</h1>

          {!mfaStep ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelStyle}`}>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. admin, maker, checker, approver"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelStyle}`}>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={mfaEnabled}
                  onChange={e => setMfaEnabled(e.target.checked)}
                  className="h-4 w-4 rounded bg-slate-900 border-slate-600 text-sky-500"
                />
                <span className={`text-sm ${labelStyle}`}>Require MFA verification code step</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg transition"
              >
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfaVerify} className="space-y-5">
              <div className="p-4 bg-sky-950/40 rounded border border-sky-800 text-xs text-sky-300">
                MFA Required: Please submit the code sent to your registered Email or SMS.
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-slate-400">Verification Code</label>
                <input
                  type="text"
                  value={mfaCode}
                  onChange={e => setMfaCode(e.target.value)}
                  placeholder="e.g. 123456"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg transition"
              >
                Confirm Verification Code
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-slate-700/60 text-center text-xs text-slate-500">
            Enterprise Decoupled Architecture v1.0.0
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${themeMode === 'dark' ? 'bg-[#0f172a] text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>

      {/* Dynamic Upper Navbar Branding */}
      <header className={`px-6 py-4 flex items-center justify-between border-b ${themeMode === 'dark' ? 'bg-[#1e293b] border-[#334155]' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center space-x-4">
          <span className="p-2 bg-sky-600 rounded-lg text-white font-black text-xl tracking-wider">SDDE</span>
          <h1 className={`text-xl font-bold ${textStyle}`}>{appName}</h1>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-xs px-2.5 py-1.5 rounded bg-sky-950/50 text-sky-400 border border-sky-900">
            Active Role: <span className="font-bold">{role}</span>
          </span>
          <button
            onClick={() => setThemeMode(prev => prev === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-lg text-sm ${themeMode === 'dark' ? 'bg-[#334155] text-slate-200' : 'bg-slate-100 text-slate-800'}`}
          >
            {themeMode === 'dark' ? '☀️ Light' : '🌙 Dark'} Mode
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600/25 hover:bg-red-600 text-red-200 text-sm font-semibold rounded-lg transition"
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="flex flex-1">

        {/* Left Navigation Menu */}
        <aside className={`w-64 p-6 border-r ${themeMode === 'dark' ? 'bg-[#0f172a] border-[#334155]' : 'bg-slate-50 border-gray-200'}`}>
          <nav className="space-y-2">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition ${currentView === 'dashboard' ? 'bg-sky-600 text-white' : 'hover:bg-slate-800/40'}`}
            >
              📊 Core Dashboard
            </button>
            <button
              onClick={() => setCurrentView('workspace')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition ${currentView === 'workspace' ? 'bg-sky-600 text-white' : 'hover:bg-slate-800/40'}`}
            >
              📁 SDLC Workspace (Phase 1-7)
            </button>
            <button
              onClick={() => setCurrentView('reports')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition ${currentView === 'reports' ? 'bg-sky-600 text-white' : 'hover:bg-slate-800/40'}`}
            >
              📈 Reports Portal
            </button>
            <button
              onClick={() => setCurrentView('audit')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition ${currentView === 'audit' ? 'bg-sky-600 text-white' : 'hover:bg-slate-800/40'}`}
            >
              📜 Audit Trail Explorer
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition ${currentView === 'admin' ? 'bg-sky-600 text-white' : 'hover:bg-slate-800/40'}`}
            >
              ⚙️ Administrator Panel
            </button>
          </nav>
        </aside>

        {/* Primary View Router */}
        <main className="flex-1 p-8 overflow-y-auto">

          {currentView === 'dashboard' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-extrabold tracking-tight">Main Dashboard</h2>
                <span className="text-sm text-slate-400">Server Status: <span className="text-emerald-400 font-bold">● Healthy</span></span>
              </div>

              {/* KPI metrics cards row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${labelStyle}`}>Total Indexed Documents</span>
                  <p className="text-3xl font-black mt-2 text-sky-400">{documents.length}</p>
                </div>
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${labelStyle}`}>Pending Workflow Items</span>
                  <p className="text-3xl font-black mt-2 text-amber-400">
                    {documents.filter(d => d.status === 'Pending Approval').length}
                  </p>
                </div>
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${labelStyle}`}>Average AI Compliance</span>
                  <p className="text-3xl font-black mt-2 text-emerald-400">91.0%</p>
                </div>
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${labelStyle}`}>Threat Scanning Guard</span>
                  <p className="text-lg font-bold mt-3 text-emerald-400">ClamAV Enabled</p>
                </div>
              </div>

              {/* Recent Documents & AI recommendations Feed */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <h3 className="text-lg font-bold mb-4">Recent Document Activities</h3>
                  <div className="space-y-4">
                    {documents.map(doc => (
                      <div key={doc.id} className="flex justify-between items-center p-3 bg-slate-900/40 rounded border border-slate-700/50">
                        <div>
                          <span className="text-xs px-2 py-0.5 rounded bg-sky-950 text-sky-400 font-bold mr-2">{doc.code}</span>
                          <span className="font-semibold">{doc.filename}</span>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          doc.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-300' :
                          doc.status === 'Pending Approval' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'
                        }`}>{doc.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <h3 className="text-lg font-bold mb-4">Critical AI Compliance Highlights</h3>
                  <div className="space-y-4">
                    {documents.filter(d => d.complianceScore < 100).map(doc => (
                      <div key={doc.id} className="p-3 bg-red-950/20 rounded border border-red-900/40">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-red-300">{doc.filename}</span>
                          <span className="text-xs font-semibold px-2 py-0.5 bg-red-900/40 text-red-300">Score: {doc.complianceScore}%</span>
                        </div>
                        <p className="text-xs text-slate-400">Missing: {doc.missing}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentView === 'workspace' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold tracking-tight">SDLC Workspace</h2>

              {/* SDLC Phase Selector Tabs 1-7 */}
              <div className="flex overflow-x-auto space-x-2 border-b border-slate-700 pb-2">
                {[1, 2, 3, 4, 5, 6, 7].map(phase => (
                  <button
                    key={phase}
                    onClick={() => setActiveTab(phase)}
                    className={`px-5 py-3 rounded-lg text-sm font-semibold whitespace-nowrap transition ${
                      activeTab === phase ? 'bg-sky-600 text-white' : 'hover:bg-slate-800'
                    }`}
                  >
                    Phase {phase} {phase === 1 && '(Requirements)'} {phase === 2 && '(Architecture)'} {phase === 3 && '(Implementation)'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Left Side: Document list & Upload */}
                <div className="lg:col-span-7 space-y-6">

                  {/* Upload new document form */}
                  <div className={`p-6 rounded-xl border ${cardStyle}`}>
                    <h3 className="text-lg font-bold mb-4">Ingest New SDLC Document</h3>
                    <form onSubmit={handleUpload} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1">App Code</label>
                          <input
                            type="text"
                            maxLength={3}
                            value={uploadAppCode}
                            onChange={e => setUploadAppCode(e.target.value)}
                            placeholder="e.g. CRM"
                            className="w-full px-3 py-1.5 rounded border border-slate-700 bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">Version</label>
                          <input
                            type="text"
                            value={uploadVersion}
                            onChange={e => setUploadVersion(e.target.value)}
                            placeholder="e.g. 1.0"
                            className="w-full px-3 py-1.5 rounded border border-slate-700 bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">SDLC Phase</label>
                          <select
                            value={uploadPhase}
                            onChange={e => setUploadPhase(e.target.value)}
                            className="w-full px-3 py-1.5 rounded border border-slate-700 bg-slate-900"
                          >
                            {[1,2,3,4,5,6,7].map(p => <option key={p} value={p}>Phase {p}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Select Document File</label>
                        <input
                          type="file"
                          onChange={e => setUploadFile(e.target.files[0])}
                          className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-sky-600 file:text-white file:font-semibold hover:file:bg-sky-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!uploadFile}
                        className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg disabled:opacity-55"
                      >
                        Launch Processing Pipeline
                      </button>
                    </form>
                  </div>

                  {/* Active Phase Documents List */}
                  <div className={`p-6 rounded-xl border ${cardStyle}`}>
                    <h3 className="text-lg font-bold mb-4">Phase {activeTab} Deliverables</h3>
                    <div className="space-y-4">
                      {documents.filter(d => d.phase === activeTab).length === 0 ? (
                        <p className="text-sm text-slate-500">No documents indexed under this phase.</p>
                      ) : (
                        documents.filter(d => d.phase === activeTab).map(doc => (
                          <div
                            key={doc.id}
                            onClick={() => setSelectedDoc(doc)}
                            className={`p-4 rounded-lg border cursor-pointer transition ${
                              selectedDoc && selectedDoc.id === doc.id ? 'border-sky-500 bg-sky-950/20' : 'border-slate-700 hover:bg-slate-800/40'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-2">
                              <div>
                                <span className="text-xs px-2 py-0.5 rounded bg-sky-950 text-sky-400 font-bold mr-2">{doc.code}</span>
                                <span className="font-bold text-sm">{doc.filename}</span>
                              </div>
                              <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-300">v{doc.version}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-400">
                              <span>Owner: {doc.owner}</span>
                              <span className="font-semibold text-sky-400">Status: {doc.status}</span>
                            </div>

                            {/* Workflow Controls based on status */}
                            <div className="mt-4 pt-3 border-t border-slate-700/60 flex space-x-2">
                              {doc.status === 'Indexed' && (role === 'ROLE_MAKER' || role === 'ROLE_ADMIN') && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); triggerWorkflowAction(doc.id, 'CHECK'); }}
                                  className="px-3 py-1 bg-amber-600/30 text-amber-200 text-xs rounded hover:bg-amber-600 transition"
                                >
                                  Submit to Checker
                                </button>
                              )}
                              {doc.status === 'Pending Approval' && (role === 'ROLE_APPROVER' || role === 'ROLE_ADMIN') && (
                                <>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); triggerWorkflowAction(doc.id, 'APPROVE'); }}
                                    className="px-3 py-1 bg-emerald-600 text-white text-xs rounded hover:bg-emerald-500 transition"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); triggerWorkflowAction(doc.id, 'REJECT'); }}
                                    className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-500 transition"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side: Local RAG Assistant and compliance metrics */}
                <div className="lg:col-span-5 space-y-6">
                  {selectedDoc ? (
                    <>
                      {/* Document Compliance Panel */}
                      <div className={`p-6 rounded-xl border ${cardStyle}`}>
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold">AI Analytics Insights</h3>
                          <span className="text-xs px-2.5 py-1 bg-sky-950 text-sky-400 rounded-full font-bold">
                            Compliance: {selectedDoc.complianceScore}%
                          </span>
                        </div>

                        <div className="space-y-4 text-xs">
                          <div>
                            <span className="font-semibold block text-slate-400">Document Summary:</span>
                            <p className="mt-1 text-slate-300 leading-relaxed">{selectedDoc.summary}</p>
                          </div>
                          <div>
                            <span className="font-semibold block text-slate-400 text-amber-400">Missing Template Requirements:</span>
                            <p className="mt-1 text-amber-300/95 leading-relaxed">{selectedDoc.missing}</p>
                          </div>
                          <div>
                            <span className="font-semibold block text-slate-400">Risk Assessment:</span>
                            <p className="mt-1 text-slate-300 leading-relaxed">{selectedDoc.risks}</p>
                          </div>
                          <div>
                            <span className="font-semibold block text-slate-400">Actionable Suggestions:</span>
                            <p className="mt-1 text-slate-300 leading-relaxed">{selectedDoc.improvements}</p>
                          </div>
                          <div>
                            <span className="font-semibold block text-slate-400">Semantic Similar overlap:</span>
                            <p className="mt-1 text-slate-300 leading-relaxed">{selectedDoc.similar}</p>
                          </div>
                        </div>
                      </div>

                      {/* Local RAG Streaming Chat Console */}
                      <div className={`p-6 rounded-xl border ${cardStyle} flex flex-col h-[350px]`}>
                        <h3 className="text-lg font-bold mb-3">Semantic Vector Search Chat</h3>
                        <div className="flex-1 overflow-y-auto space-y-3 mb-4 text-xs pr-2">
                          {chatHistory.map((msg, idx) => (
                            <div key={idx} className={`p-2.5 rounded-lg max-w-[85%] ${
                              msg.sender === 'ai' ? 'bg-slate-800 text-slate-200 self-start' : 'bg-sky-600 text-white ml-auto'
                            }`}>
                              {msg.text}
                            </div>
                          ))}
                        </div>
                        <form onSubmit={handleChatSend} className="flex space-x-2">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={e => setChatInput(e.target.value)}
                            placeholder="Ask about this deliverable..."
                            className="flex-1 px-3 py-1.5 rounded border border-slate-700 bg-slate-900 text-xs text-white"
                          />
                          <button type="submit" className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 rounded text-xs font-bold text-white">
                            Send
                          </button>
                        </form>
                      </div>
                    </>
                  ) : (
                    <div className="p-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
                      Select a document to display AI insights.
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {currentView === 'reports' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold tracking-tight">Reports Portal</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <h3 className="text-lg font-bold mb-2">Workflow Activity</h3>
                  <p className="text-xs text-slate-400 mb-4">Export chronological reviews, signoffs, and checker metrics.</p>
                  <div className="flex space-x-2">
                    <button onClick={() => triggerReportDownload('pdf', 'workflow')} className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded">PDF</button>
                    <button onClick={() => triggerReportDownload('excel', 'workflow')} className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded">Excel</button>
                    <button onClick={() => triggerReportDownload('csv', 'workflow')} className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded">CSV</button>
                  </div>
                </div>

                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <h3 className="text-lg font-bold mb-2">System Audit Trails</h3>
                  <p className="text-xs text-slate-400 mb-4">Chronological actions log, logins, and settings updates.</p>
                  <div className="flex space-x-2">
                    <button onClick={() => triggerReportDownload('pdf', 'audit')} className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded">PDF</button>
                    <button onClick={() => triggerReportDownload('excel', 'audit')} className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded">Excel</button>
                    <button onClick={() => triggerReportDownload('csv', 'audit')} className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded">CSV</button>
                  </div>
                </div>

                <div className={`p-6 rounded-xl border ${cardStyle}`}>
                  <h3 className="text-lg font-bold mb-2">AI compliance Rating</h3>
                  <p className="text-xs text-slate-400 mb-4">AI assessments, missing segments, compliance matrices.</p>
                  <div className="flex space-x-2">
                    <button onClick={() => triggerReportDownload('pdf', 'ai')} className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded">PDF</button>
                    <button onClick={() => triggerReportDownload('excel', 'ai')} className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded">Excel</button>
                    <button onClick={() => triggerReportDownload('csv', 'ai')} className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded">CSV</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentView === 'audit' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold tracking-tight">Audit Trail Logs</h2>
              <div className={`p-6 rounded-xl border ${cardStyle}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-700/60 pb-2 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-3">Timestamp</th>
                        <th className="py-3">User</th>
                        <th className="py-3">Source IP</th>
                        <th className="py-3">Operation</th>
                        <th className="py-3">Target File</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {auditLogs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-800/20">
                          <td className="py-3 text-slate-300 font-mono">{log.timestamp}</td>
                          <td className="py-3 font-semibold text-sky-400">{log.username}</td>
                          <td className="py-3 text-slate-400 font-mono">{log.ip}</td>
                          <td className="py-3 text-emerald-400 font-bold">{log.operation}</td>
                          <td className="py-3 text-slate-300">{log.fileName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'admin' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold tracking-tight">System Settings Configuration</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Branding Panel */}
                <div className={`p-6 rounded-xl border ${cardStyle} space-y-4`}>
                  <h3 className="text-lg font-bold border-b border-slate-700/60 pb-2 text-sky-400">Application Branding</h3>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Application Custom Title Name</label>
                    <input
                      type="text"
                      value={appName}
                      onChange={e => setAppName(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Active Database Dialect</label>
                    <select className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm">
                      <option>PostgreSQL Dialect</option>
                      <option>Oracle 21c Dialect</option>
                      <option>MS SQL Server 2022 Dialect</option>
                    </select>
                  </div>
                </div>

                {/* Authentication Fallback Settings */}
                <div className={`p-6 rounded-xl border ${cardStyle} space-y-4`}>
                  <h3 className="text-lg font-bold border-b border-slate-700/60 pb-2 text-sky-400">LDAP / Active Directory Integration</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">Enable Active Directory Fallback Auths</span>
                    <input
                      type="checkbox"
                      checked={ldapEnabled}
                      onChange={e => setLdapEnabled(e.target.checked)}
                      className="h-4 w-4 bg-slate-900 rounded border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Server Connection Endpoint</label>
                    <input
                      type="text"
                      defaultValue="ldap://ldap.enterprise.com:389"
                      disabled={!ldapEnabled}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm disabled:opacity-45"
                    />
                  </div>
                </div>

                {/* Local RAG model configuration */}
                <div className={`p-6 rounded-xl border ${cardStyle} space-y-4`}>
                  <h3 className="text-lg font-bold border-b border-slate-700/60 pb-2 text-sky-400">Local LLM model selection</h3>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Ollama Chat Model</label>
                    <input
                      type="text"
                      value={activeChatModel}
                      onChange={e => setActiveChatModel(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Ollama Embedding Model</label>
                    <input
                      type="text"
                      value={activeEmbedModel}
                      onChange={e => setActiveEmbedModel(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                </div>

                {/* Polling pickup handler parameters */}
                <div className={`p-6 rounded-xl border ${cardStyle} space-y-4`}>
                  <h3 className="text-lg font-bold border-b border-slate-700/60 pb-2 text-sky-400">Automated pickup Poller</h3>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Pluggable Directory Polling Path</label>
                    <input
                      type="text"
                      value={pickupPath}
                      onChange={e => setPickupPath(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-slate-400">Inbound File Ingestion Queue</label>
                    <input
                      type="text"
                      defaultValue="sdde.inbound.queue"
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
