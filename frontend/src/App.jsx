import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useParams,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  UserPlus,
  LogOut,
  Pencil,
  Trash2,
  Eye,
  CalendarDays,
  Search,
  Plus,
  ArrowLeft
} from "lucide-react";

import api from "./api";
import "./style.css";

function Protected({ children }) {
  return localStorage.getItem("crm_token")
    ? children
    : <Navigate to="/login" />;
}


function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");
    navigate("/login");
  };

  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/leads", "All Leads", Users],
    ["/followups", "Follow-ups", CalendarDays]
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">NEXUS<span>CRM</span></h2>

        <p className="nav-heading">MENU</p>

        {links.map(([path, label, Icon]) => (
          <Link
            key={path}
            to={path}
            className={`nav-link ${location.pathname === path ? "active" : ""}`}
          >
            <Icon size={19} />
            {label}
          </Link>
        ))}

        <button className="logout" onClick={logout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p>Workspace</p>
            <h3>Customer Relationship Management</h3>
          </div>

          <div className="avatar">
            {(JSON.parse(localStorage.getItem("crm_user") || "{}").name || "A")[0]}
          </div>
        </header>

        <section className="content">{children}</section>
      </main>
    </div>
  );
}


function Login() {
  const [email, setEmail] = useState("admin@crm.com");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();

    try {
      const { data } = await api.post("/auth/login", { email, password });

      localStorage.setItem("crm_token", data.token);
      localStorage.setItem("crm_user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <h1>NEXUS<span>CRM</span></h1>
        <p>Welcome back. Sign in to your workspace.</p>

        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        {error && <p className="error">{error}</p>}

        <button className="primary full">Sign In</button>
      </form>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({
    total: 0, new: 0, converted: 0, lost: 0
  });

  useEffect(() => {
    api.get("/leads/dashboard").then(res => setStats(res.data));
  }, []);

  const cards = [
    ["Total Leads", stats.total, "total"],
    ["New Leads", stats.new, "new"],
    ["Converted Leads", stats.converted, "converted"],
    ["Lost Leads", stats.lost, "lost"]
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's what's happening with your leads.</p>
        </div>
        <Link className="primary button-link" to="/add-lead">
          <Plus size={17} /> Add New Lead
        </Link>
      </div>

      <div className="stats-grid">
        {cards.map(([name, count, type]) => (
          <div className="stat-card" key={name}>
            <div className="stat-top">
              <span>{name}</span>
              <span className={`stat-icon ${type}`}>●</span>
            </div>
            <h2>{count}</h2>
            <p>Current records</p>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3>Lead pipeline</h3>
        {["New", "Contacted", "Interested", "Converted", "Lost"].map(status => (
          <div className="pipeline-row" key={status}>
            <span>{status}</span>
            <strong>{stats[status.toLowerCase()] || 0}</strong>
          </div>
        ))}
      </div>
    </>
  );
}


function Leads() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");

  const load = () => api.get("/leads").then(res => setLeads(res.data));

  useEffect(() => {
    load();
  }, []);

  const remove = async id => {
    if (!window.confirm("Delete this lead?")) return;

    await api.delete(`/leads/${id}`);
    load();
  };

  const filtered = leads.filter(lead =>
    [
      lead.customerName,
      lead.company,
      lead.email,
      lead.mobile,
      lead.interestedService
    ].some(value =>
      value?.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>All Leads</h1>
          <p>Manage and track your customer relationships.</p>
        </div>

        <Link className="primary button-link" to="/add-lead">
          <Plus size={17} /> Add Lead
        </Link>
      </div>

      <div className="panel">
        <div className="table-toolbar">
          <h3>Lead Directory ({filtered.length})</h3>

          <div className="search">
            <Search size={17} />
            <input
              placeholder="Search leads..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Company</th>
                <th>Email</th>
                <th>Contact Number</th>
                <th>Service</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(lead => (
                <tr key={lead._id}>
                  <td>
                    <strong>{lead.customerName}</strong>
                  </td>

                  <td>{lead.company || "-"}</td>

                  <td>{lead.email || "-"}</td>

                  <td>{lead.mobile || "-"}</td>

                  <td>{lead.interestedService || "-"}</td>

                  <td>
                    <Status status={lead.status} />
                  </td>

                  <td>
                    <div className="actions">
                      <Link to={`/leads/${lead._id}`} title="View">
                        <Eye size={17} />
                      </Link>

                      <Link to={`/edit-lead/${lead._id}`} title="Edit">
                        <Pencil size={17} />
                      </Link>

                      <button
                        onClick={() => remove(lead._id)}
                        title="Delete"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td colSpan="7" className="empty">
                    No leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}


function Status({ status }) {
  return <span className={`status ${status.toLowerCase()}`}>{status}</span>;
}

function LeadForm({ edit = false }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: "",
    company: "",
    email: "",
    mobile: "",
    interestedService: "",
    status: "New"
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (edit) {
      api.get(`/leads/${id}`).then(res => {
        setForm({
          ...form,
          ...res.data
        });
      }).catch(() => setError("Could not load lead"));
    }
  }, [id]);

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();

    try {
      if (edit) {
        await api.put(`/leads/${id}`, form);
      } else {
        await api.post("/leads", form);
      }

      navigate("/leads");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      <button className="back" onClick={() => navigate(-1)}>
        <ArrowLeft size={17} /> Back
      </button>

      <div className="page-heading">
        <div>
          <h1>{edit ? "Edit Lead" : "Add New Lead"}</h1>
          <p>{edit ? "Update customer information." : "Enter the details of your new customer."}</p>
        </div>
      </div>

      <form className="panel lead-form" onSubmit={submit}>
        <h3>Customer Information</h3>

        <div className="form-grid">
          {[
            ["customerName", "Customer Name", "text"],
            ["company", "Company", "text"],
            ["email", "Email Address", "email"],
            ["mobile", "Mobile Number", "tel"],
            ["interestedService", "Interested Service", "text"]
          ].map(([name, label, type]) => (
            <div className="field" key={name}>
              <label>{label}</label>
              <input
                type={type}
                name={name}
                value={form[name] || ""}
                onChange={change}
                required={name === "customerName"}
              />
            </div>
          ))}

          <div className="field">
            <label>Lead Status</label>
            <select name="status" value={form.status} onChange={change}>
              {["New", "Contacted", "Interested", "Converted", "Lost"].map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button className="primary">
            {edit ? "Save Changes" : "Create Lead"}
          </button>
        </div>
      </form>
    </>
  );
}

function LeadDetails() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/leads/${id}`).then(res => setLead(res.data));
  }, [id]);

  if (!lead) return <p>Loading lead...</p>;

  return (
    <>
      <button className="back" onClick={() => navigate("/leads")}>
        <ArrowLeft size={17} /> Back to Leads
      </button>

      <div className="page-heading">
        <div>
          <h1>{lead.customerName}</h1>
          <p>Complete customer information.</p>
        </div>
        <Link className="primary button-link" to={`/edit-lead/${id}`}>
          <Pencil size={17} /> Edit Lead
        </Link>
      </div>

      <div className="panel">
        <div className="details-grid">
          {[
            ["Customer Name", lead.customerName],
            ["Company", lead.company],
            ["Email", lead.email],
            ["Mobile Number", lead.mobile],
            ["Interested Service", lead.interestedService],
            ["Created", new Date(lead.createdAt).toLocaleDateString()]
          ].map(([label, value]) => (
            <div className="detail" key={label}>
              <span>{label}</span>
              <strong>{value || "-"}</strong>
            </div>
          ))}
        </div>
        <div className="detail">
          <span>Current Status</span>
          <Status status={lead.status} />
        </div>
      </div>

      <div className="panel">
        <h3>Follow-up History</h3>
        {lead.followUps?.length ? lead.followUps.map((item, index) => (
          <div className="follow-row" key={index}>
            <strong>{new Date(item.date).toLocaleDateString()}</strong>
            <span>{item.note}</span>
          </div>
        )) : <p className="muted">No follow-ups added yet.</p>}
      </div>
    </>
  );
}

function FollowUps() {
  const [leads, setLeads] = useState([]);
  const [id, setId] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const load = () => api.get("/leads").then(res => setLeads(res.data));

  useEffect(() => {
    load();
  }, []);

  const submit = async e => {
    e.preventDefault();

    if (!id) return setMessage("Please select a lead.");

    try {
      await api.post(`/leads/${id}/followups`, {
        date,
        note
      });

      setMessage("Follow-up added successfully!");
      setDate("");
      setNote("");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not add follow-up");
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Follow-ups</h1>
          <p>Schedule and manage customer follow-ups.</p>
        </div>
      </div>

      <form className="panel lead-form" onSubmit={submit}>
        <h3>Schedule a Follow-up</h3>

        <div className="field">
          <label>Select Customer</label>
          <select value={id} onChange={e => setId(e.target.value)} required>
            <option value="">Choose a lead</option>
            {leads.map(lead => (
              <option key={lead._id} value={lead._id}>
                {lead.customerName} - {lead.company}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Follow-up Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label>Notes</label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Enter follow-up details..."
            required
          />
        </div>

        {message && <p className="message">{message}</p>}

        <button className="primary">Save Follow-up</button>
      </form>

      <div className="panel">
        <h3>Upcoming and Previous Follow-ups</h3>
        {leads.flatMap(lead =>
          (lead.followUps || []).map((item, index) => ({
            ...item,
            customerName: lead.customerName,
            id: `${lead._id}-${index}`
          }))
        ).sort((a, b) => new Date(a.date) - new Date(b.date)).map(item => (
          <div className="follow-row" key={item.id}>
            <div>
              <strong>{item.customerName}</strong>
              <p>{item.note}</p>
            </div>
            <span>{new Date(item.date).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<Navigate to="/dashboard" />} />

        <Route path="/dashboard" element={
          <Protected><Layout><Dashboard /></Layout></Protected>
        } />

        <Route path="/leads" element={
          <Protected><Layout><Leads /></Layout></Protected>
        } />

        <Route path="/add-lead" element={
          <Protected><Layout><LeadForm /></Layout></Protected>
        } />

        <Route path="/edit-lead/:id" element={
          <Protected><Layout><LeadForm edit /></Layout></Protected>
        } />

        <Route path="/leads/:id" element={
          <Protected><Layout><LeadDetails /></Layout></Protected>
        } />

        <Route path="/followups" element={
          <Protected><Layout><FollowUps /></Layout></Protected>
        } />

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
