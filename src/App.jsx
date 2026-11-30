import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Check,
  CheckCircle2, ChevronDown, CircleHelp, Clock3, Code2, Copy, CreditCard,
  Download, Eye, EyeOff, FileText, Gauge, KeyRound, LayoutDashboard,
  LockKeyhole, Menu, MessageSquare, MoreHorizontal, Plus, RefreshCw,
  Search, Send, Settings, ShieldCheck, Smartphone, Terminal, Trash2,
  TrendingUp, X, Zap, AlertTriangle, Globe2, Sparkles
} from "lucide-react";

const STORE = {
  messages: "numora.messages.v1",
  otps: "numora.otps.v1",
  keys: "numora.keys.v1",
  settings: "numora.settings.v1"
};

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function formatDate(value) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  });
}

function shortPhone(value) {
  if (!value) return "—";
  return value.length > 7 ? value.slice(0, 4) + "••••" + value.slice(-3) : value;
}

function Button({ children, variant = "primary", size = "normal", className = "", ...props }) {
  return <button className={"btn btn-" + variant + " btn-" + size + " " + className} {...props}>{children}</button>;
}

function Pill({ children, tone = "neutral" }) {
  return <span className={"pill pill-" + tone}><span className="pill-dot" />{children}</span>;
}

function StatCard({ icon: Icon, label, value, helper, tone = "teal" }) {
  return (
    <article className="stat-card">
      <div className={"stat-icon stat-" + tone}><Icon size={19} /></div>
      <div className="stat-copy">
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
        <span className="stat-helper">{helper}</span>
      </div>
      <span className="stat-corner"><ArrowUpRight size={16} /></span>
    </article>
  );
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon = Activity, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={22} /></div>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [messages, setMessages] = useState(() => readStore(STORE.messages, []));
  const [otpEntries, setOtpEntries] = useState(() => readStore(STORE.otps, []));
  const [apiKeys, setApiKeys] = useState(() => readStore(STORE.keys, []));
  const [settings, setSettings] = useState(() => readStore(STORE.settings, {
    workspace: "Meu espaço NUMORA",
    email: "",
    environment: "Demonstração"
  }));
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [smsForm, setSmsForm] = useState({ phone: "", sender: "NUMORA", message: "" });
  const [otpPhone, setOtpPhone] = useState("");
  const [verifyValue, setVerifyValue] = useState("");
  const [currentOtp, setCurrentOtp] = useState(null);
  const [revealedKey, setRevealedKey] = useState("");
  const [newKeyName, setNewKeyName] = useState("Integração principal");

  useEffect(() => localStorage.setItem(STORE.messages, JSON.stringify(messages)), [messages]);
  useEffect(() => localStorage.setItem(STORE.otps, JSON.stringify(otpEntries)), [otpEntries]);
  useEffect(() => localStorage.setItem(STORE.keys, JSON.stringify(apiKeys)), [apiKeys]);
  useEffect(() => localStorage.setItem(STORE.settings, JSON.stringify(settings)), [settings]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navGroups = [
    {
      label: "VISÃO GERAL",
      items: [{ id: "dashboard", label: "Painel", icon: LayoutDashboard }]
    },
    {
      label: "COMUNICAÇÃO",
      items: [
        { id: "sms", label: "Envios de SMS", icon: Send },
        { id: "otp", label: "OTP / Verificação", icon: ShieldCheck }
      ]
    },
    {
      label: "DESENVOLVEDORES",
      items: [
        { id: "api", label: "API e integrações", icon: Code2 },
        { id: "reports", label: "Relatórios", icon: TrendingUp }
      ]
    },
    {
      label: "PREFERÊNCIAS",
      items: [{ id: "settings", label: "Configurações", icon: Settings }]
    }
  ];

  const viewTitles = {
    dashboard: "Painel",
    sms: "Envios de SMS",
    otp: "OTP / Verificação",
    api: "API e integrações",
    reports: "Relatórios",
    settings: "Configurações"
  };

  const visibleMessages = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return messages;
    return messages.filter((item) =>
      (item.phone || "").toLowerCase().includes(term) ||
      (item.message || "").toLowerCase().includes(term) ||
      (item.sender || "").toLowerCase().includes(term)
    );
  }, [messages, search]);

  const totalCharacters = messages.reduce((sum, item) => sum + (item.message || "").length, 0);
  const todayMessages = messages.filter((item) => new Date(item.createdAt).toDateString() === new Date().toDateString()).length;
  const dashboardStats = [
    { label: "Mensagens registradas", value: messages.length.toLocaleString("pt-BR"), helper: todayMessages + " hoje", icon: Send, tone: "teal" },
    { label: "OTPs gerados", value: otpEntries.length.toLocaleString("pt-BR"), helper: "Códigos de demonstração", icon: LockKeyhole, tone: "blue" },
    { label: "Chaves de API", value: apiKeys.length.toLocaleString("pt-BR"), helper: "Neste espaço", icon: KeyRound, tone: "violet" },
    { label: "Caracteres processados", value: totalCharacters.toLocaleString("pt-BR"), helper: "Em modo demonstração", icon: Activity, tone: "amber" }
  ];

  function navigate(id) {
    setActiveView(id);
    setMobileMenu(false);
    setSearch("");
  }

  function notify(message) {
    setToast(message);
  }

  async function copyText(value, successMessage = "Copiado para a área de transferência") {
    try {
      await navigator.clipboard.writeText(value);
      notify(successMessage);
    } catch {
      notify("Não foi possível copiar automaticamente neste navegador");
    }
  }

  function submitSms(event) {
    event.preventDefault();
    const phone = smsForm.phone.trim();
    const message = smsForm.message.trim();
    if (phone.replace(/\D/g, "").length < 10) {
      notify("Informe um número de telefone válido");
      return;
    }
    if (!message) {
      notify("Escreva o conteúdo da mensagem");
      return;
    }
    const item = {
      id: Date.now(),
      phone,
      sender: smsForm.sender.trim() || "NUMORA",
      message,
      status: "Simulado",
      createdAt: new Date().toISOString()
    };
    setMessages((current) => [item, ...current]);
    setSmsForm({ phone: "", sender: "NUMORA", message: "" });
    notify("Registro criado no ambiente de demonstração");
  }

  function generateOtp(event) {
    event.preventDefault();
    if (otpPhone.replace(/\D/g, "").length < 10) {
      notify("Informe um telefone válido para gerar o OTP");
      return;
    }
    const bytes = new Uint32Array(1);
    window.crypto.getRandomValues(bytes);
    const code = String(bytes[0] % 1000000).padStart(6, "0");
    const createdAt = Date.now();
    const entry = {
      id: createdAt,
      phone: otpPhone.trim(),
      code,
      createdAt: new Date(createdAt).toISOString(),
      expiresAt: createdAt + 5 * 60 * 1000,
      status: "Aguardando verificação"
    };
    setCurrentOtp(entry);
    setOtpEntries((current) => [entry, ...current]);
    setVerifyValue("");
    notify("OTP de demonstração gerado. Nenhum SMS foi enviado.");
  }

  function verifyOtp(event) {
    event.preventDefault();
    if (!currentOtp) {
      notify("Gere um código primeiro");
      return;
    }
    if (Date.now() > currentOtp.expiresAt) {
      notify("Este código expirou. Gere um novo OTP.");
      setOtpEntries((current) => current.map((item) => item.id === currentOtp.id ? { ...item, status: "Expirado" } : item));
      return;
    }
    if (verifyValue.trim() === currentOtp.code) {
      setOtpEntries((current) => current.map((item) => item.id === currentOtp.id ? { ...item, status: "Verificado" } : item));
      setCurrentOtp({ ...currentOtp, status: "Verificado" });
      notify("Código validado com sucesso no modo demonstração");
    } else {
      notify("Código incorreto. Confira e tente novamente.");
    }
  }

  function createApiKey(event) {
    event.preventDefault();
    const random = new Uint8Array(24);
    window.crypto.getRandomValues(random);
    const token = "num_demo_" + Array.from(random).map((n) => n.toString(16).padStart(2, "0")).join("");
    const key = {
      id: Date.now(),
      name: newKeyName.trim() || "Nova integração",
      token,
      createdAt: new Date().toISOString()
    };
    setApiKeys((current) => [key, ...current]);
    setRevealedKey(key.id);
    notify("Chave de demonstração criada");
  }

  function deleteApiKey(id) {
    setApiKeys((current) => current.filter((key) => key.id !== id));
    if (revealedKey === id) setRevealedKey("");
    notify("Chave removida deste navegador");
  }

  function clearDemoData() {
    setMessages([]);
    setOtpEntries([]);
    setApiKeys([]);
    setCurrentOtp(null);
    setRevealedKey("");
    notify("Dados locais de demonstração limpos");
  }

  function exportMessages() {
    const header = "Data,Telefone,Remetente,Mensagem,Status";
    const rows = messages.map((item) => [
      new Date(item.createdAt).toISOString(),
      item.phone,
      item.sender,
      item.message,
      item.status
    ].map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(","));
    const blob = new Blob(["\uFEFF" + [header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "numora-mensagens-demo.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("Relatório CSV exportado");
  }

  const recentMessages = messages.slice(0, 5);
  const chartValues = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const count = messages.filter((item) => new Date(item.createdAt).toDateString() === date.toDateString()).length;
    return { label: date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""), value: count };
  });
  const chartMax = Math.max(1, ...chartValues.map((item) => item.value));

  function renderDashboard() {
    return (
      <>
        <div className="welcome-panel">
          <div className="welcome-grid" />
          <div className="welcome-content">
            <div className="welcome-kicker"><Sparkles size={14} /> CENTRAL DE COMUNICAÇÃO</div>
            <h2>Comunicação inteligente.<br /><span>Controle em um só lugar.</span></h2>
            <p>Gerencie mensagens, valide códigos OTP e prepare suas integrações com a NUMORA.</p>
            <div className="welcome-actions">
              <Button onClick={() => navigate("sms")}><Send size={16} /> Criar envio</Button>
              <Button variant="glass" onClick={() => navigate("api")}>Explorar API <ArrowRight size={16} /></Button>
            </div>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="signal-card"><MessageSquare size={29} /><span>NUMORA</span><small>Conectando possibilidades</small></div>
            <div className="signal-node node-one"><Send size={16} /></div>
            <div className="signal-node node-two"><ShieldCheck size={17} /></div>
            <div className="signal-node node-three"><Code2 size={17} /></div>
          </div>
        </div>

        <div className="demo-notice"><span className="notice-icon"><AlertTriangle size={15} /></span><span><strong>Ambiente de demonstração.</strong> Os registros são salvos apenas neste navegador. SMS, OTP e API ainda não estão conectados a um provedor real.</span><button onClick={() => navigate("settings")}>Saiba mais <ArrowRight size={13} /></button></div>

        <div className="stats-grid">
          {dashboardStats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </div>

        <div className="dashboard-grid">
          <section className="panel chart-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">ATIVIDADE</span><h3>Volume de mensagens</h3><p>Registros criados nos últimos 7 dias</p></div>
              <Pill tone="teal">Demonstração</Pill>
            </div>
            <div className="chart-total"><strong>{messages.length.toLocaleString("pt-BR")}</strong><span>registros no total</span></div>
            <div className="bar-chart">
              {chartValues.map((item, index) => (
                <div className="bar-column" key={item.label + index}>
                  <span className="bar-value">{item.value || ""}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ height: Math.max(4, (item.value / chartMax) * 100) + "%" }} /></div>
                  <span className="bar-label">{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel quick-panel">
            <div className="panel-heading"><div><span className="eyebrow">ATALHOS</span><h3>Comece por aqui</h3><p>Acesse as principais ferramentas</p></div></div>
            <button className="quick-link" onClick={() => navigate("sms")}><span className="quick-icon teal-bg"><Send size={18} /></span><span><strong>Enviar SMS</strong><small>Monte uma mensagem de teste</small></span><ArrowUpRight size={17} /></button>
            <button className="quick-link" onClick={() => navigate("otp")}><span className="quick-icon blue-bg"><ShieldCheck size={18} /></span><span><strong>Testar OTP</strong><small>Gere e valide um código local</small></span><ArrowUpRight size={17} /></button>
            <button className="quick-link" onClick={() => navigate("api")}><span className="quick-icon violet-bg"><Code2 size={18} /></span><span><strong>Configurar API</strong><small>Crie uma chave de demonstração</small></span><ArrowUpRight size={17} /></button>
          </section>
        </div>

        <section className="panel activity-panel">
          <div className="panel-heading panel-heading-row">
            <div><span className="eyebrow">REGISTROS RECENTES</span><h3>Últimas atividades</h3><p>Movimentações realizadas neste navegador</p></div>
            <Button variant="outline" size="small" onClick={() => navigate("sms")}>Ver mensagens <ArrowRight size={14} /></Button>
          </div>
          {recentMessages.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>DESTINATÁRIO</th><th>REMETENTE</th><th>MENSAGEM</th><th>DATA</th><th>STATUS</th></tr></thead>
                <tbody>{recentMessages.map((item) => <tr key={item.id}><td className="strong-cell">{shortPhone(item.phone)}</td><td>{item.sender}</td><td className="message-cell">{item.message}</td><td>{formatDate(item.createdAt)}</td><td><Pill tone="amber">Simulado</Pill></td></tr>)}</tbody>
              </table>
            </div>
          ) : <EmptyState icon={MessageSquare} title="Nenhuma atividade ainda" description="Crie seu primeiro registro de SMS para começar a explorar o painel." action={<Button size="small" onClick={() => navigate("sms")}><Plus size={15} /> Criar primeiro envio</Button>} />}
        </section>
      </>
    );
  }

  function renderSms() {
    const segments = Math.max(1, Math.ceil(smsForm.message.length / 160));
    return (
      <>
        <SectionTitle eyebrow="COMUNICAÇÃO / SMS" title="Envios de SMS" description="Prepare mensagens e acompanhe os registros do seu ambiente." action={<Button variant="outline" onClick={exportMessages}><Download size={16} /> Exportar CSV</Button>} />
        <div className="demo-notice"><span className="notice-icon"><AlertTriangle size={15} /></span><span><strong>Modo demonstração:</strong> este formulário registra a mensagem localmente, mas não envia SMS para telefones reais.</span></div>
        <div className="sms-layout">
          <section className="panel form-panel">
            <div className="panel-heading"><div><span className="eyebrow">NOVA MENSAGEM</span><h3>Compor SMS</h3><p>Preencha os campos para criar um registro de teste.</p></div><span className="round-icon"><Send size={18} /></span></div>
            <form onSubmit={submitSms} className="stack-form">
              <label>Telefone de destino<input value={smsForm.phone} onChange={(e) => setSmsForm({ ...smsForm, phone: e.target.value })} placeholder="+55 11 99999-9999" inputMode="tel" /></label>
              <label>Identificação do remetente<input value={smsForm.sender} onChange={(e) => setSmsForm({ ...smsForm, sender: e.target.value })} placeholder="NUMORA" maxLength={11} /></label>
              <label>Conteúdo da mensagem<textarea value={smsForm.message} onChange={(e) => setSmsForm({ ...smsForm, message: e.target.value })} placeholder="Digite o conteúdo da sua mensagem..." rows={5} maxLength={1000} /></label>
              <div className="textarea-meta"><span>{smsForm.message.length} / 1000 caracteres</span><span>{segments} segmento{segments > 1 ? "s" : ""} estimado{segments > 1 ? "s" : ""}</span></div>
              <Button type="submit"><Send size={16} /> Registrar mensagem</Button>
            </form>
          </section>
          <aside className="panel info-panel">
            <div className="info-icon"><Zap size={20} /></div><h3>Pronto para integrar?</h3><p>Quando um provedor de SMS estiver configurado, este fluxo poderá enviar mensagens reais com rastreamento de entrega.</p>
            <button className="text-link" onClick={() => navigate("api")}>Ver integrações <ArrowRight size={15} /></button>
            <div className="info-divider" />
            <div className="mini-info"><span>Remetente</span><strong>{smsForm.sender || "NUMORA"}</strong></div>
            <div className="mini-info"><span>Caracteres</span><strong>{smsForm.message.length}</strong></div>
            <div className="mini-info"><span>Segmentos estimados</span><strong>{segments}</strong></div>
          </aside>
        </div>
        <section className="panel activity-panel">
          <div className="panel-heading panel-heading-row"><div><span className="eyebrow">HISTÓRICO</span><h3>Mensagens registradas</h3><p>{messages.length} registro(s) no ambiente local</p></div><div className="table-tools"><div className="table-search"><Search size={15} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar telefone ou texto" /></div></div></div>
          {visibleMessages.length ? <div className="table-wrap"><table><thead><tr><th>DESTINATÁRIO</th><th>REMETENTE</th><th>MENSAGEM</th><th>DATA</th><th>STATUS</th></tr></thead><tbody>{visibleMessages.map((item) => <tr key={item.id}><td className="strong-cell">{shortPhone(item.phone)}</td><td>{item.sender}</td><td className="message-cell">{item.message}</td><td>{formatDate(item.createdAt)}</td><td><Pill tone="amber">Simulado</Pill></td></tr>)}</tbody></table></div> : <EmptyState icon={Search} title="Nenhuma mensagem encontrada" description={search ? "Tente buscar por outro telefone ou trecho da mensagem." : "As mensagens criadas aparecerão aqui."} /> }
        </section>
      </>
    );
  }

  function renderOtp() {
    const expired = currentOtp && Date.now() > currentOtp.expiresAt;
    return (
      <>
        <SectionTitle eyebrow="SEGURANÇA / AUTENTICAÇÃO" title="OTP e verificação" description="Gere códigos temporários e teste o fluxo de validação." />
        <div className="demo-notice"><span className="notice-icon"><AlertTriangle size={15} /></span><span><strong>Simulação local:</strong> os códigos são gerados e validados no navegador. Nenhum SMS ou chamada é disparado.</span></div>
        <div className="otp-layout">
          <section className="panel form-panel">
            <div className="panel-heading"><div><span className="eyebrow">AUTENTICAÇÃO</span><h3>Gerar código OTP</h3><p>Crie um código numérico de 6 dígitos com validade de 5 minutos.</p></div><span className="round-icon blue-round"><ShieldCheck size={18} /></span></div>
            <form className="stack-form" onSubmit={generateOtp}>
              <label>Telefone do usuário<input value={otpPhone} onChange={(e) => setOtpPhone(e.target.value)} placeholder="+55 11 99999-9999" inputMode="tel" /></label>
              <Button type="submit"><LockKeyhole size={16} /> Gerar OTP</Button>
            </form>
            {currentOtp && (
              <div className={"otp-result " + (currentOtp.status === "Verificado" ? "otp-success" : "")}>
                <div className="otp-result-head"><span>{currentOtp.status === "Verificado" ? "CÓDIGO VALIDADO" : "CÓDIGO DE DEMONSTRAÇÃO"}</span><Pill tone={currentOtp.status === "Verificado" ? "teal" : expired ? "red" : "amber"}>{currentOtp.status === "Verificado" ? "Verificado" : expired ? "Expirado" : "Ativo"}</Pill></div>
                <div className="otp-code">{currentOtp.code.split("").map((digit, index) => <span key={index}>{digit}</span>)}</div>
                <div className="otp-result-foot"><span><Clock3 size={14} /> Validade: 5 minutos</span><button onClick={() => copyText(currentOtp.code, "Código copiado")}><Copy size={14} /> Copiar código</button></div>
                {currentOtp.status !== "Verificado" && !expired && <form className="verify-form" onSubmit={verifyOtp}><label>Digite o código para validar<input value={verifyValue} onChange={(e) => setVerifyValue(e.target.value)} placeholder="000000" inputMode="numeric" maxLength={6} /></label><Button type="submit" variant="outline">Validar código <Check size={15} /></Button></form>}
              </div>
            )}
          </section>
          <aside className="panel info-panel security-info">
            <div className="info-icon blue-bg"><ShieldCheck size={20} /></div><h3>Verificação segura</h3><p>O OTP (One-Time Password) é um código de uso único que ajuda a confirmar a identidade de um usuário.</p>
            <div className="security-points"><div><CheckCircle2 size={16} /><span>Código numérico de 6 dígitos</span></div><div><CheckCircle2 size={16} /><span>Validade de 5 minutos</span></div><div><CheckCircle2 size={16} /><span>Validação de código no fluxo local</span></div></div>
          </aside>
        </div>
        <section className="panel activity-panel"><div className="panel-heading"><div><span className="eyebrow">LOG DE AUTENTICAÇÃO</span><h3>Últimos códigos</h3><p>Histórico salvo neste navegador</p></div></div>
          {otpEntries.length ? <div className="table-wrap"><table><thead><tr><th>TELEFONE</th><th>DATA</th><th>VALIDADE</th><th>STATUS</th></tr></thead><tbody>{otpEntries.slice(0, 10).map((item) => <tr key={item.id}><td className="strong-cell">{shortPhone(item.phone)}</td><td>{formatDate(item.createdAt)}</td><td>{new Date(item.expiresAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</td><td><Pill tone={item.status === "Verificado" ? "teal" : item.status === "Expirado" ? "red" : "amber"}>{item.status}</Pill></td></tr>)}</tbody></table></div> : <EmptyState icon={ShieldCheck} title="Nenhum OTP gerado" description="Gere um código para ver o histórico de autenticação." />}
        </section>
      </>
    );
  }

  function renderApi() {
    return (
      <>
        <SectionTitle eyebrow="DESENVOLVEDORES" title="API e integrações" description="Gerencie chaves de teste e prepare suas aplicações para conectar à NUMORA." action={<Pill tone="amber">Ambiente demo</Pill>} />
        <div className="demo-notice"><span className="notice-icon"><AlertTriangle size={15} /></span><span><strong>Atenção:</strong> as chaves abaixo são identificadores de demonstração, não autenticam requisições e não devem ser usadas em produção.</span></div>
        <div className="api-layout">
          <section className="panel form-panel">
            <div className="panel-heading"><div><span className="eyebrow">CREDENCIAIS</span><h3>Chaves de API</h3><p>Crie chaves locais para organizar suas integrações de teste.</p></div><span className="round-icon violet-round"><KeyRound size={18} /></span></div>
            <form className="create-key-form" onSubmit={createApiKey}><label>Nome da integração<input value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="Ex.: Aplicativo web" /></label><Button type="submit"><Plus size={16} /> Criar chave demo</Button></form>
            <div className="key-list">
              {apiKeys.length ? apiKeys.map((key) => <div className="key-item" key={key.id}><div className="key-item-icon"><KeyRound size={17} /></div><div className="key-item-copy"><strong>{key.name}</strong><small>Criada em {formatDate(key.createdAt)}</small><code>{revealedKey === key.id ? key.token : "num_demo_••••••••••••••••••••••••"}</code></div><div className="key-actions"><button title={revealedKey === key.id ? "Ocultar chave" : "Mostrar chave"} onClick={() => setRevealedKey(revealedKey === key.id ? "" : key.id)}>{revealedKey === key.id ? <EyeOff size={16} /> : <Eye size={16} />}</button><button title="Copiar chave" onClick={() => copyText(key.token, "Chave copiada")}><Copy size={16} /></button><button title="Remover chave" className="danger-icon" onClick={() => deleteApiKey(key.id)}><Trash2 size={16} /></button></div></div>) : <EmptyState icon={KeyRound} title="Nenhuma chave criada" description="Crie uma chave de demonstração para visualizar como as credenciais serão organizadas." />}
            </div>
          </section>
          <aside className="panel info-panel">
            <div className="info-icon violet-bg"><Terminal size={20} /></div><h3>Comece pela API</h3><p>Uma integração real deverá autenticar as chamadas no servidor e nunca expor segredos no navegador.</p>
            <div className="api-feature"><Code2 size={16} /><span>REST API</span><Pill tone="neutral">Planejado</Pill></div>
            <div className="api-feature"><ShieldCheck size={16} /><span>Autenticação segura</span><Pill tone="neutral">Planejado</Pill></div>
            <div className="api-feature"><Activity size={16} /><span>Logs e métricas</span><Pill tone="neutral">Planejado</Pill></div>
          </aside>
        </div>
        <section className="panel docs-panel"><div className="panel-heading panel-heading-row"><div><span className="eyebrow">DOCUMENTAÇÃO</span><h3>Exemplo de integração futura</h3><p>Estrutura ilustrativa — endpoint ainda não está ativo.</p></div><Button variant="outline" size="small" onClick={() => copyText("curl -X POST https://api.numora.com/v1/messages \\\\\n  -H 'Authorization: Bearer SUA_CHAVE' \\\\\n  -H 'Content-Type: application/json' \\\\\n  -d '{\\"to\\": \\"+5511999999999\\", \\"message\\": \\"Olá!\\"}'", "Exemplo copiado")}><Copy size={14} /> Copiar exemplo</Button></div><pre className="code-block"><span className="code-muted"># Exemplo ilustrativo. A API ainda não está publicada.</span>{"\n"}<span className="code-purple">curl</span> -X POST https://api.numora.com/v1/messages \{"\n"}  -H <span className="code-green">"Authorization: Bearer SUA_CHAVE"</span> \{"\n"}  -H <span className="code-green">"Content-Type: application/json"</span> \{"\n"}  -d <span className="code-yellow">'{"{"}"to": "+5511999999999", "message": "Olá!"{"}"}'</span></pre></section>
      </>
    );
  }

  function renderReports() {
    const verified = otpEntries.filter((item) => item.status === "Verificado").length;
    const pending = otpEntries.filter((item) => item.status === "Aguardando verificação").length;
    const simulated = messages.length;
    return (
      <>
        <SectionTitle eyebrow="ANÁLISE" title="Relatórios" description="Acompanhe os dados registrados no ambiente de demonstração." action={<Button variant="outline" onClick={exportMessages}><Download size={16} /> Exportar CSV</Button>} />
        <div className="demo-notice"><span className="notice-icon"><AlertTriangle size={15} /></span><span>Indicadores calculados somente a partir dos dados locais deste navegador. Não representam tráfego real.</span></div>
        <div className="stats-grid report-stats">
          <StatCard icon={MessageSquare} label="Mensagens registradas" value={simulated.toLocaleString("pt-BR")} helper="Total no período local" />
          <StatCard icon={ShieldCheck} label="OTPs verificados" value={verified.toLocaleString("pt-BR")} helper="Validados neste navegador" tone="blue" />
          <StatCard icon={Clock3} label="OTPs pendentes" value={pending.toLocaleString("pt-BR")} helper="Aguardando validação" tone="amber" />
          <StatCard icon={KeyRound} label="Integrações criadas" value={apiKeys.length.toLocaleString("pt-BR")} helper="Chaves de demonstração" tone="violet" />
        </div>
        <div className="dashboard-grid report-grid">
          <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">SMS</span><h3>Atividade nos últimos 7 dias</h3><p>Quantidade de registros por dia</p></div></div><div className="chart-total"><strong>{simulated}</strong><span>mensagens registradas</span></div><div className="bar-chart tall-chart">{chartValues.map((item, index) => <div className="bar-column" key={item.label + index}><span className="bar-value">{item.value || ""}</span><div className="bar-track"><div className="bar-fill" style={{ height: Math.max(4, (item.value / chartMax) * 100) + "%" }} /></div><span className="bar-label">{item.label}</span></div>)}</div></section>
          <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">OTP</span><h3>Resultado das verificações</h3><p>Distribuição dos códigos gerados</p></div></div><div className="donut-wrap"><div className="donut" style={{ background: "conic-gradient(#14B8A6 " + (otpEntries.length ? verified / otpEntries.length * 100 : 0) + "%, #e5a64b 0)" }}><div><strong>{otpEntries.length ? Math.round(verified / otpEntries.length * 100) : 0}%</strong><span>verificados</span></div></div></div><div className="legend-list"><span><i className="legend-teal" /> Verificados <strong>{verified}</strong></span><span><i className="legend-amber" /> Pendentes / outros <strong>{otpEntries.length - verified}</strong></span></div></section>
        </div>
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <SectionTitle eyebrow="PREFERÊNCIAS" title="Configurações" description="Personalize o espaço de trabalho e gerencie os dados locais." />
        <div className="settings-layout">
          <section className="panel form-panel"><div className="panel-heading"><div><span className="eyebrow">ESPAÇO DE TRABALHO</span><h3>Informações gerais</h3><p>Defina como seu ambiente aparece no painel.</p></div><span className="round-icon"><Settings size={18} /></span></div>
            <form className="stack-form" onSubmit={(event) => { event.preventDefault(); notify("Configurações salvas neste navegador"); }}>
              <label>Nome do espaço<input value={settings.workspace} onChange={(e) => setSettings({ ...settings, workspace: e.target.value })} placeholder="Meu espaço NUMORA" /></label>
              <label>E-mail de contato<input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} placeholder="voce@empresa.com" type="email" /></label>
              <label>Ambiente<select value={settings.environment} onChange={(e) => setSettings({ ...settings, environment: e.target.value })}><option>Demonstração</option><option>Desenvolvimento</option><option>Produção (não configurado)</option></select></label>
              <Button type="submit"><Check size={16} /> Salvar configurações</Button>
            </form>
          </section>
          <section className="panel danger-panel"><div className="danger-heading"><span className="danger-mark"><AlertTriangle size={18} /></span><div><h3>Dados de demonstração</h3><p>Apague os registros salvos localmente neste navegador. Esta ação não pode ser desfeita.</p></div></div><div className="data-summary"><span>Mensagens <strong>{messages.length}</strong></span><span>OTPs <strong>{otpEntries.length}</strong></span><span>Chaves demo <strong>{apiKeys.length}</strong></span></div><Button variant="danger" onClick={clearDemoData}><Trash2 size={16} /> Limpar dados locais</Button></section>
        </div>
        <section className="panel about-panel"><div className="about-logo"><img src="/numora-logo.svg" alt="NUMORA" /></div><div><h3>NUMORA</h3><p>Infraestrutura inteligente para SMS e OTP.</p><span>Versão 0.1.0 · MVP em desenvolvimento</span></div><Pill tone="teal">Prévia do produto</Pill></section>
      </>
    );
  }

  const renderView = {
    dashboard: renderDashboard,
    sms: renderSms,
    otp: renderOtp,
    api: renderApi,
    reports: renderReports,
    settings: renderSettings
  }[activeView];

  return (
    <div className="app-shell">
      {mobileMenu && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileMenu(false)} />}
      <aside className={"sidebar " + (mobileMenu ? "sidebar-open" : "")}>
        <div className="brand-wrap"><img src="/numora-logo.svg" alt="NUMORA" className="brand-logo" /><button className="mobile-close" onClick={() => setMobileMenu(false)} aria-label="Fechar menu"><X size={19} /></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">N</div><div><strong>{settings.workspace || "Meu espaço NUMORA"}</strong><small>Plano de demonstração</small></div><ChevronDown size={15} /></div>
        <nav className="side-nav">
          {navGroups.map((group) => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map((item) => { const Icon = item.icon; return <button key={item.id} className={"nav-item " + (activeView === item.id ? "nav-active" : "")} onClick={() => navigate(item.id)}><Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{activeView === item.id && <span className="active-indicator" />}</button>; })}</div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><strong>Precisa de ajuda?</strong><p>Veja o que já está disponível no MVP.</p><button onClick={() => navigate("settings")}>Sobre a NUMORA <ArrowRight size={13} /></button></div>
          <div className="profile-row"><div className="profile-avatar">JD</div><div><strong>Administrador</strong><small>Conta proprietária</small></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="menu-toggle" onClick={() => setMobileMenu(true)} aria-label="Abrir menu"><Menu size={21} /></button><div className="breadcrumb"><span>NUMORA</span><span className="breadcrumb-sep">/</span><strong>{viewTitles[activeView]}</strong></div></div>
          <div className="topbar-right"><div className="global-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} onFocus={() => { if (activeView !== "sms") setActiveView("sms"); }} placeholder="Buscar mensagens..." /><kbd>⌘ K</kbd></div><span className="topbar-divider" /><button className="icon-button notification-button" aria-label="Notificações" onClick={() => notify("Você está em um ambiente de demonstração")}><Bell size={18} /><i /></button><div className="topbar-user"><div className="profile-avatar small-avatar">JD</div><ChevronDown size={14} /></div></div>
        </header>
        <div className="content-area">
          <div className="page-content" key={activeView}>{renderView()}</div>
          <footer className="app-footer"><span>© {new Date().getFullYear()} NUMORA. Todos os direitos reservados.</span><span><i className="footer-status" /> Ambiente de demonstração <span className="footer-dot">·</span> Feito para conectar</span></footer>
        </div>
      </main>
      {toast && <div className="toast"><span className="toast-check"><Check size={15} /></span>{toast}<button onClick={() => setToast("")} aria-label="Fechar aviso"><X size={15} /></button></div>}
    </div>
  );
}
