import { useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function AdminPanel({ user, onLogout }) {
  const [view, setView] = useState("codes"); // codes, users, settings
  const [users, setUsers] = useState([]);
  const [codes, setCodes] = useState([]);
  const [settings, setSettings] = useState({
    email: user.email,
    name: user.name,
    password: ""
  });

  useEffect(() => {
    if (view === "users") {
      fetchUsers();
    } else if (view === "codes") {
      fetchAdminCodes();
    }
  }, [view]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/admin/users`);
      setUsers(response.data);
    } catch (error) {
      alert("فشل في تحميل المستخدمين");
    }
  };

  const fetchAdminCodes = async () => {
    try {
      const response = await axios.get(`${API}/admin/codes`);
      setCodes(response.data);
    } catch (error) {
      alert("فشل في تحميل الأكواد");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع أكواده وتذاكره.")) return;
    try {
      await axios.delete(`${API}/admin/users/${userId}`);
      alert("تم حذف المستخدم بنجاح!");
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.detail || "فشل في حذف المستخدم");
    }
  };

  const handleDeleteCode = async (codeId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الكود؟")) return;
    try {
      await axios.delete(`${API}/admin/codes/${codeId}`);
      alert("تم حذف الكود بنجاح!");
      fetchAdminCodes();
    } catch (error) {
      alert("فشل في حذف الكود");
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        email: settings.email,
        name: settings.name
      };
      if (settings.password) {
        updateData.password = settings.password;
      }
      await axios.put(`${API}/admin/profile`, updateData);
      alert("تم تحديث البيانات بنجاح!");
      setSettings({ ...settings, password: "" });
    } catch (error) {
      alert(error.response?.data?.detail || "فشل في تحديث البيانات");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">لوحة الأدمن - dari-code.com</h1>
            <p className="text-sm text-white/80">مرحباً، {user.name}</p>
          </div>
          <button
            onClick={onLogout}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg transition-all"
          >
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex gap-4">
            <button
              onClick={() => setView("codes")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "codes"
                  ? "border-b-4 border-indigo-600 text-indigo-600"
                  : "text-gray-600 hover:text-indigo-600"
              }`}
            >
              إدارة الأكواد
            </button>
            <button
              onClick={() => setView("users")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "users"
                  ? "border-b-4 border-indigo-600 text-indigo-600"
                  : "text-gray-600 hover:text-indigo-600"
              }`}
            >
              إدارة المستخدمين
            </button>
            <button
              onClick={() => setView("settings")}
              className={`px-6 py-3 font-semibold transition-all ${
                view === "settings"
                  ? "border-b-4 border-indigo-600 text-indigo-600"
                  : "text-gray-600 hover:text-indigo-600"
              }`}
            >
              الإعدادات
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {view === "codes" && (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">جميع الأكواد ({codes.length})</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                    <tr>
                      <th className="px-4 py-3 text-right">اسم الكود</th>
                      <th className="px-4 py-3 text-right">اللغة</th>
                      <th className="px-4 py-3 text-right">المنشئ</th>
                      <th className="px-4 py-3 text-right">الإيميل</th>
                      <th className="px-4 py-3 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.map((code, index) => (
                      <tr key={code.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <td className="px-4 py-3 font-semibold">{code.name}</td>
                        <td className="px-4 py-3">
                          <span className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm">
                            {code.language}
                          </span>
                        </td>
                        <td className="px-4 py-3">{code.added_by_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{code.added_by_email}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleDeleteCode(code.id)}
                            className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-1 rounded-lg hover:shadow-lg transition-all text-sm"
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {codes.length === 0 && (
                <div className="text-center py-12 text-gray-500">لا توجد أكواد</div>
              )}
            </div>
          </div>
        )}

        {view === "users" && (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">جميع المستخدمين ({users.length})</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                    <tr>
                      <th className="px-4 py-3 text-right">الاسم</th>
                      <th className="px-4 py-3 text-right">الإيميل</th>
                      <th className="px-4 py-3 text-right">تاريخ التسجيل</th>
                      <th className="px-4 py-3 text-right">النوع</th>
                      <th className="px-4 py-3 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, index) => (
                      <tr key={u.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <td className="px-4 py-3 font-semibold">{u.name}</td>
                        <td className="px-4 py-3">{u.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {new Date(u.created_at).toLocaleDateString('ar-SA')}
                        </td>
                        <td className="px-4 py-3">
                          {u.is_owner ? (
                            <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm">
                              مالك
                            </span>
                          ) : (
                            <span className="bg-gradient-to-r from-green-400 to-teal-500 text-white px-3 py-1 rounded-full text-sm">
                              مستخدم
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {!u.is_owner && (
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-1 rounded-lg hover:shadow-lg transition-all text-sm"
                            >
                              حذف
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === "settings" && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">إعدادات الحساب</h2>
            <div className="bg-white rounded-xl shadow-md p-8">
              <form onSubmit={handleUpdateSettings} className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">الاسم:</label>
                  <input
                    type="text"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">البريد الإلكتروني:</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">كلمة المرور الجديدة (اختياري):</label>
                  <input
                    type="password"
                    value={settings.password}
                    onChange={(e) => setSettings({ ...settings, password: e.target.value })}
                    placeholder="اتركه فارغاً إذا كنت لا تريد التغيير"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  حفظ التغييرات
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminPanel;
