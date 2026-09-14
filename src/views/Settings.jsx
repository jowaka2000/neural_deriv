import { useState, useEffect } from "react";
import axiosClient from "../axiosClient";
import toast from "react-hot-toast";

export default function Settings() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshingBalance, setRefreshingBalance] = useState(false); // New state for balance refresh
  const [form, setForm] = useState({
    token_name: "",
    api_token: "",
    max_daily_loss: 100,
  });

  const fetchAccounts = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) setRefreshingBalance(true);
      const { data } = await axiosClient.get("/accounts/");
      setAccounts(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch accounts.");
    } finally {
      if (showRefreshToast) setRefreshingBalance(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosClient.post("/accounts/", form);
      toast.success("Deriv accounts fetched and saved successfully!");
      setForm({ token_name: "", api_token: "", max_daily_loss: 100 });
      fetchAccounts();
    } catch (err) {
      const message = err.response?.data?.detail || "Failed to add account";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (accountId) => {
    if (window.confirm("Are you sure you want to delete this account? This will also delete all trade history for this account.")) {
      try {
        await axiosClient.delete(`/accounts/${accountId}`);
        toast.success("Account deleted successfully.");
        fetchAccounts();
      } catch (err) {
        toast.error("Failed to delete account.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">API & Account Settings</h2>
        
        {/* Refresh Button */}
        <button 
          onClick={() => fetchAccounts(true)}
          disabled={refreshingBalance}
          className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition disabled:opacity-50"
        >
          {refreshingBalance ? (
            <span>Updating...</span>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              Refresh Balances
            </>
          )}
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Connect Deriv Token</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Token Name</label>
              <input type="text" name="token_name" required value={form.token_name} onChange={handleChange} placeholder="e.g. Main Deriv Account" className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">API Token</label>
              <input type="password" name="api_token" required value={form.api_token} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900 focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Max Daily Loss ($)</label>
              <input type="number" name="max_daily_loss" required value={form.max_daily_loss} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg outline-none text-gray-900" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition disabled:opacity-50">
              {loading ? "Fetching Accounts..." : "Save & Fetch Accounts"}
            </button>
          </form>
        </div>

        {/* List Column */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Connected Accounts</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-sm font-medium text-gray-500">Name</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-500">Account No.</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-500">Balance</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.length === 0 ? (
                  <tr><td colSpan="5" className="py-6 text-center text-gray-400">No tokens connected yet.</td></tr>
                ) : (
                  accounts.map(acc => (
                    <tr key={acc.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-800 font-medium">{acc.token_name}</td>
                      <td className="py-3 px-4 text-gray-600">{acc.account_number}</td>
                      <td className="py-3 px-4 text-gray-600 font-bold">
                        ${refreshingBalance ? "..." : Number(acc.balance).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded ${acc.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button 
                          onClick={() => handleDelete(acc.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}