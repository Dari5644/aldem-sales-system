import { useState, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import AdminPanel from "./AdminPanel";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [view, setView] = useState("codes"); // codes, support, addCode, admin
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  
  // Auth form
  const [authForm, setAuthForm] = useState({ email: "", password: "", name: "" });
  
  // Codes
  const [codes, setCodes] = useState([]);
  const [selectedLang, setSelectedLang] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCode, setExpandedCode] = useState(null);
  
  // Add code form
  const [codeForm, setCodeForm] = useState({
    name: "",
    description: "",
    code: "",
    language: "Python"
  });
  
  // Tickets
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [newTicketForm, setNewTicketForm] = useState({ subject: "", message: "" });
  const [replyMessage, setReplyMessage] = useState("");
  const [showNewTicket, setShowNewTicket] = useState(false);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      if (view === "codes") {
        fetchCodes();
      } else if (view === "support") {
        fetchTickets();
      }
    }
  }, [user, view, selectedLang, searchQuery]);

  const fetchUser = async () => {
    try {
      // Token is already validated on backend
      // We just need to confirm it works
    } catch (error) {
      console.error("Token invalid", error);
      logout();
    }
  };

  const fetchCodes = async () => {
    try {
      let url = `${API}/codes?`;
      if (selectedLang !== "all") {
        url += `language=${selectedLang}&`;
      }
      if (searchQuery) {
        url += `search=${searchQuery}`;
      }
      const response = await axios.get(url);
      setCodes(response.data);
    } catch (error) {
      console.error("Error fetching codes", error);
    }
  };

  const fetchTickets = async () => {
    try {
      const response = await axios.get(`${API}/tickets`);
      setTickets(response.data);
    } catch (error) {
      console.error("Error fetching tickets", error);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? "/login" : "/register";
      const response = await axios.post(`${API}${endpoint}`, authForm);
      setToken(response.data.token);
      setUser(response.data.user);
      localStorage.setItem("token", response.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      setShowAuth(false);
      setAuthForm({ email: "", password: "", name: "" });
    } catch (error) {
      alert(error.response?.data?.detail || "حدث خطأ");
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    delete axios.defaults.headers.common['Authorization'];
  };

  const handleAddCode = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/codes`, codeForm);
      alert("تم إضافة الكود بنجاح!");
      setCodeForm({ name: "", description: "", code: "", language: "Python" });
      setView("codes");
      fetchCodes();
    } catch (error) {
      alert("فشل في إضافة الكود");
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert("تم نسخ الكود!");
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tickets`, newTicketForm);
      alert("تم إنشاء التذكرة بنجاح!");
      setNewTicketForm({ subject: "", message: "" });
      setShowNewTicket(false);
      fetchTickets();
    } catch (error) {
      alert("فشل في إنشاء التذكرة");
    }
  };

  const handleReply = async (ticketId) => {
    try {
      await axios.post(`${API}/tickets/${ticketId}/message`, { message: replyMessage });
      setReplyMessage("");
      fetchTickets();
      // Update selected ticket
      const updated = await axios.get(`${API}/tickets`);
      const ticket = updated.data.find(t => t.id === ticketId);
      setSelectedTicket(ticket);
    } catch (error) {
      alert("فشل في إرسال الرسالة");
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه التذكرة؟")) return;
    try {
      await axios.delete(`${API}/tickets/${ticketId}`);
      alert("تم حذف التذكرة بنجاح!");
      setSelectedTicket(null);
      fetchTickets();
    } catch (error) {
      alert("فشل في حذف التذكرة");
    }
  };

  const handleCloseTicket = async (ticketId) => {
    try {
      await axios.put(`${API}/tickets/${ticketId}/close`);
      alert("تم إغلاق التذكرة!");
      fetchTickets();
      const updated = await axios.get(`${API}/tickets`);
      const ticket = updated.data.find(t => t.id === ticketId);
      setSelectedTicket(ticket);
    } catch (error) {
      alert("فشل في إغلاق التذكرة");
    }
  };

  // If not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
              dari-code.com
            </h1>
            <p className="text-xl text-gray-600">مكتبة أكواد برمجية شاملة لجميع اللغات</p>
          </div>
          
          {!showAuth ? (
            <div className="text-center">
              <button
                onClick={() => setShowAuth(true)}
                className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:shadow-xl transition-all transform hover:scale-105"
              >
                تسجيل الدخول / إنشاء حساب
              </button>
            </div>
          ) : (
            <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    isLogin
                      ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    !isLogin
                      ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  إنشاء حساب
                </button>
              </div>
              
              <form onSubmit={handleAuth} className="space-y-4">
                {!isLogin && (
                  <input
                    type="text"
                    placeholder="الاسم"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required={!isLogin}
                  />
                )}
                <input
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
                <input
                  type="password"
                  placeholder="كلمة المرور"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-xl transition-all"
                >
                  {isLogin ? "دخول" : "إنشاء حساب"}
                </button>
              </form>
              
              <button
                onClick={() => setShowAuth(false)}
                className="w-full mt-4 text-gray-600 hover:text-gray-800"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin Panel
  if (user && user.is_owner && view === "admin") {
    return <AdminPanel user={user} onLogout={logout} />;
  }

  // Logged in
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            dari-code.com
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">مرحباً، {user.name}</span>
            {user.is_owner && <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">المالك</span>}
            <button
              onClick={logout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm mt-2">
        <div className="container mx-auto px-4">
          <div className="flex gap-4">
            <button
              onClick={() => setView("codes")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "codes"
                  ? "border-b-4 border-purple-600 text-purple-600"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              الأكواد
            </button>
            <button
              onClick={() => setView("support")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "support"
                  ? "border-b-4 border-purple-600 text-purple-600"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              الدعم الفني
            </button>
            <button
              onClick={() => setView("addCode")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "addCode"
                  ? "border-b-4 border-purple-600 text-purple-600"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              إضافة كود
            </button>
            {user.is_owner && (
              <button
                onClick={() => setView("admin")}
                className={`px-6 py-3 font-semibold transition-all ${
                  view === "admin"
                    ? "border-b-4 border-purple-600 text-purple-600"
                    : "text-gray-600 hover:text-purple-600"
                }`}
              >
                ⚙️ لوحة الأدمن
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {view === "codes" && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">اللغة البرمجية:</label>
                  <select
                    value={selectedLang}
                    onChange={(e) => setSelectedLang(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="all">جميع اللغات</option>
                    <option value="Python">Python</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="HTML">HTML</option>
                    <option value="CSS">CSS</option>
                    <option value="Java">Java</option>
                    <option value="SQL">SQL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">البحث:</label>
                  <input
                    type="text"
                    placeholder="ابحث في الأكواد..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Codes Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {codes.map((code) => (
                <div key={code.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-800">{code.name}</h3>
                    <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {code.language}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4">{code.description}</p>
                  
                  {expandedCode === code.id && (
                    <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto mb-4 text-sm">
                      <code>{code.code}</code>
                    </pre>
                  )}
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setExpandedCode(expandedCode === code.id ? null : code.id)}
                      className="flex-1 bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all"
                    >
                      {expandedCode === code.id ? "إخفاء" : "عرض الكود"}
                    </button>
                    <button
                      onClick={() => copyCode(code.code)}
                      className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all"
                    >
                      نسخ
                    </button>
                  </div>
                  
                  <div className="mt-3 text-sm text-gray-500">
                    أضيف بواسطة: {code.added_by_name}
                  </div>
                </div>
              ))}
            </div>

            {codes.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                لا توجد أكواد متاحة
              </div>
            )}
          </div>
        )}

        {view === "addCode" && (
          <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">إضافة كود جديد</h2>
            <form onSubmit={handleAddCode} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">اسم الكود (بالعربي):</label>
                <input
                  type="text"
                  value={codeForm.name}
                  onChange={(e) => setCodeForm({ ...codeForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-700 font-semibold mb-2">اللغة البرمجية:</label>
                <select
                  value={codeForm.language}
                  onChange={(e) => setCodeForm({ ...codeForm, language: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="HTML">HTML</option>
                  <option value="CSS">CSS</option>
                  <option value="Java">Java</option>
                  <option value="SQL">SQL</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 font-semibold mb-2">الوصف:</label>
                <textarea
                  value={codeForm.description}
                  onChange={(e) => setCodeForm({ ...codeForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows="3"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-700 font-semibold mb-2">الكود:</label>
                <textarea
                  value={codeForm.code}
                  onChange={(e) => setCodeForm({ ...codeForm, code: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono"
                  rows="10"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                إضافة الكود
              </button>
            </form>
          </div>
        )}

        {view === "support" && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Tickets List */}
            <div className="md:col-span-1 bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">التذاكر</h2>
                <button
                  onClick={() => setShowNewTicket(true)}
                  className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  + جديد
                </button>
              </div>
              
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket)}
                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                      selectedTicket?.id === ticket.id
                        ? "bg-gradient-to-r from-purple-100 to-blue-100 border-2 border-purple-500"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-800">{ticket.subject}</h3>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          ticket.status === "open"
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-200 text-gray-800"
                        }`}
                      >
                        {ticket.status === "open" ? "مفتوح" : "مغلق"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{ticket.user_name}</p>
                    <p className="text-xs text-gray-500 mt-1">{ticket.messages.length} رسالة</p>
                  </div>
                ))}
                
                {tickets.length === 0 && (
                  <p className="text-center text-gray-500 py-8">لا توجد تذاكر</p>
                )}
              </div>
            </div>

            {/* Ticket Detail */}
            <div className="md:col-span-2">
              {showNewTicket ? (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-xl font-bold mb-4 text-gray-800">تذكرة جديدة</h2>
                  <form onSubmit={handleCreateTicket} className="space-y-4">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">الموضوع:</label>
                      <input
                        type="text"
                        value={newTicketForm.subject}
                        onChange={(e) => setNewTicketForm({ ...newTicketForm, subject: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">الرسالة:</label>
                      <textarea
                        value={newTicketForm.message}
                        onChange={(e) => setNewTicketForm({ ...newTicketForm, message: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                        rows="5"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition-all"
                      >
                        إنشاء التذكرة
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNewTicket(false)}
                        className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-all"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                </div>
              ) : selectedTicket ? (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 mb-2">{selectedTicket.subject}</h2>
                      <p className="text-sm text-gray-600">من: {selectedTicket.user_name} ({selectedTicket.user_email})</p>
                    </div>
                    <div className="flex gap-2">
                      {user.is_owner && selectedTicket.status === "open" && (
                        <button
                          onClick={() => handleCloseTicket(selectedTicket.id)}
                          className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm"
                        >
                          إغلاق
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteTicket(selectedTicket.id)}
                        className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm"
                      >
                        🗑️ حذف
                      </button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto">
                    {selectedTicket.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-4 rounded-lg ${
                          msg.sender_id === user.id
                            ? "bg-gradient-to-r from-purple-100 to-blue-100 ml-12"
                            : "bg-gradient-to-r from-gray-100 to-gray-200 mr-12"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-gray-800">{msg.sender_name}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(msg.timestamp).toLocaleString('ar-SA')}
                          </span>
                        </div>
                        <p className="text-gray-700">{msg.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply */}
                  {selectedTicket.status === "open" && (
                    <div className="border-t pt-4">
                      <textarea
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        placeholder="اكتب ردك هنا..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 mb-2"
                        rows="3"
                      />
                      <button
                        onClick={() => handleReply(selectedTicket.id)}
                        disabled={!replyMessage.trim()}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                      >
                        إرسال الرد
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-md p-6 text-center text-gray-500">
                  اختر تذكرة لعرض التفاصيل
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
