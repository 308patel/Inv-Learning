import { useState, useEffect, useMemo } from "react";
import { ArrowUpRight, Plus, ArrowDownLeft, ShoppingBag } from "lucide-react";
import { useContext } from "react";
import { Context } from "./Context";
import toast from "react-hot-toast";
import { getTransactions, createTransaction } from "./api/transactions/transactionsApi";
import { getWallets } from "./api/wallets/walletsApi";

function DashboardPage() {
  const {token} = useContext(Context);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [card, setCard]=useState([]);
  const [wallets, setWallets] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: 'Food', // Default value
    amount: '',
    date: new Date().toISOString().split('T')[0], // Default today
    type: 'Expense', // Default value
    cardId: '',
  });
  
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    startDate: '',
    endDate: ''
  });

  const fetchTransactions = async (page = 1) => {
    try {
      setLoading(true);
      const response = await getTransactions(token, filters, page);
      setTransactions(response.data.data || []);
      setTotalBalance(response.data.totalBalance || 0);
      setTotalExpense(response.data.totalExpense || 0);
      setTotalIncome(response.data.totalIncome || 0);
      setTotalPages(response.data.totalPages || 1);
      setCurrentPage(response.data.currentPage || 1);
      setCard(response.data.card || []);
    } catch (error) { 
      console.log("error fetching transactions: ", error);
    } finally {
      setLoading(false);
    }
  };
  const getWllets = async () => {
    try {
      const response = await getWallets(token);
      if(response.status == 200){ 
        setWallets(response.data.wallets);
        // toast.success(response.data.message)
      }
    }catch(error){
      toast.error(error.message)
      console.log("error fetching wallets: ", error);
    }
  }

  useEffect(() => {
    fetchTransactions(1);
    getWllets();
  }, [filters]);

  useMemo(() => {
  }, [transactions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await createTransaction({
        name: form.name,
        category: form.category,
        amount: parseFloat(form.amount),
        date: form.date,
        type: form.type === 'Income' ? 'income' : 'expense',
        cardId: form.cardId
      }, token);
      if(response.status == 201){
        setForm({
          name: '',
          category: 'Food',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          type: 'Expense',
          cardId: '',
        });
        
        
        fetchTransactions(); // Refresh list
        setShowModal(false);
        toast.success(response.data.message)
      }
    } catch (error) {
      console.log("error: ", error);
      toast.error(error.response.data.message)
      console.error("Error adding transaction:", error);
    }
  };

  const handleExportCSV = () => {
    if (!transactions || transactions.length === 0) return toast.error("No transactions to export");
    
    const headers = ["Name", "Category", "Amount", "Date", "Type"];
    const csvData = transactions.map(t => [
      t.name,
      t.category,
      t.amount,
      t.date,
      t.type
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + csvData.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transactions_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV Exported successfully");
  };

  return (
    <>
      {/* Transaction Modal Inline - Outside fade-in to fix centering */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem' }}>New Transaction</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Transaction Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="form-input"
                  placeholder="e.g. Apple Store"
                  required
                />
              </div>
              <div className="form-group">
                <label>Amount ($)</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="form-input"
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="form-input"
                  >
                    <option>Food</option>
                    <option>Shopping</option>
                    <option>Travel</option>
                    <option>Others</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="form-input"
                  >
                    <option>Expense</option>
                    <option>Income</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Card</label>
                <select
                  value={form.cardId}
                  onChange={(e) => setForm({ ...form, cardId: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="" disabled>Select a card</option>
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id} onClick={() => {setForm({ ...form, cardId: w.id })}}>{w.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Save Transaction</button>
            </form>
          </div>
        </div>
      )}

      <div className="fade-in">
        <div className="stats-grid">
          <div className="glass-card stat-item">
            <span className="stat-label">Total Balance</span>
            <div className="stat-value">
              <span style={{ fontSize: '1rem', color: 'var(--text-dim)' }}>$</span>{totalBalance}
            </div>
            {/* <div className="stat-trend trend-up">
              <ArrowUpRight size={14} /> 12% from last month
            </div> */}
          </div>

          <div className="glass-card stat-item">
            <span className="stat-label">Total Income</span>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              <span style={{ fontSize: '1rem' }}>$</span>{totalIncome}
            </div>
            {/* <div className="stat-trend trend-up">
              <Plus size={14} /> New reward bonus
            </div> */}
          </div>

          <div className="glass-card stat-item">
            <span className="stat-label">Total Expense</span>
            <div className="stat-value" style={{ color: 'var(--error)' }}>
              <span style={{ fontSize: '1rem' }}>$</span>{totalExpense}
            </div>
            {/* <div className="stat-trend trend-down">
              <ArrowDownLeft size={14} /> 5% lower than average
            </div> */}
          </div>
        </div>

        <div className="transactions-section">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Recent Transactions</h2>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', background: 'var(--success)' }} onClick={handleExportCSV}>Export CSV</button>
                <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={() => setShowModal(true)}>+ New Transaction</button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.5rem', display: 'block' }}>Search</label>
                <input 
                  type="text" 
                  placeholder="Search transactions..." 
                  className="form-input" 
                  style={{ marginBottom: 0 }}
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
              </div>
              <div style={{ width: '150px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.5rem', display: 'block' }}>Category</label>
                <select 
                  className="form-input" 
                  style={{ marginBottom: 0 }}
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
                >
                  <option>All</option>
                  <option>Food</option>
                  <option>Shopping</option>
                  <option>Travel</option>
                  <option>Others</option>
                </select>
              </div>
              <div style={{ width: '150px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.5rem', display: 'block' }}>From</label>
                <input 
                  type="date" 
                  className="form-input" 
                  style={{ marginBottom: 0 }}
                  value={filters.startDate}
                  onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                />
              </div>
              <div style={{ width: '150px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.5rem', display: 'block' }}>To</label>
                <input 
                  type="date" 
                  className="form-input" 
                  style={{ marginBottom: 0 }}
                  value={filters.endDate}
                  onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                />
              </div>
              <button 
                className="btn-primary" 
                style={{ height: '42px', padding: '0 1rem' }}
                onClick={() => setFilters({ search: '', category: 'All', startDate: '', endDate: '' })}
              >
                Reset
              </button>
            </div>

            <div className="transaction-list">
              {loading ? <div>Loading...</div> : transactions?.length === 0 ? <div>No transactions</div> : transactions?.map((t) => (
                <div key={t.id} className="transaction-item">
                  <div className={`icon-box ${t.type === 'income' ? 'income-icon' : 'expense-icon'}`}>
                    <ShoppingBag size={20} />
                  </div>
                  <div className="transaction-info">
                    <span className="transaction-name">{t.name}</span>
                    <span className="transaction-category">{t.category} • {t.date}</span>
                  </div>
                  <div className="transaction-amount" style={{ color: t.type === 'income' ? 'var(--success)' : 'white' }}>
                    {t.type === 'income' ? '+' : '-'}${Math.abs(t.amount).toFixed(2)}
                  </div>
                </div>
              ))
              }
            </div>

            {/* Pagination Controls */}
            {transactions.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', marginTop: '3rem' }}>
                <button
                  className="btn-primary"
                  style={{
                    padding: '0.6rem 1.2rem',
                    fontSize: '0.8125rem',
                    opacity: currentPage === 1 ? 0.3 : 1,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    background: currentPage === 1 ? 'var(--bg-card)' : 'var(--primary)'
                  }}
                  disabled={currentPage === 1}
                  onClick={() => fetchTransactions(currentPage - 1)}
                >
                  Previous
                </button>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-dim)', fontWeight: 500 }}>
                  Page <span style={{ color: 'white', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '4px', margin: '0 0.25rem' }}>{currentPage}</span> of {totalPages}
                </div>
                <button
                  className="btn-primary"
                  style={{
                    padding: '0.6rem 1.2rem',
                    fontSize: '0.8125rem',
                    opacity: currentPage === totalPages ? 0.3 : 1,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    background: currentPage === totalPages ? 'var(--bg-card)' : 'var(--primary)'
                  }}
                  disabled={currentPage === totalPages}
                  onClick={() => fetchTransactions(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

export default DashboardPage;