import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Calendar,
  CreditCard,
  ShoppingBag,
  Home,
  Coffee,
  Car,
  Utensils,
  X,
  Loader2,
  Check,
  Equal,
  Split,
  HandCoins,
  Info,
  User,
  Clock
} from 'lucide-react';
import { Context } from './Context';

const categoryIcons = {
  Food: <Utensils size={18} />,
  Transport: <Car size={18} />,
  Housing: <Home size={18} />,
  Entertainment: <ShoppingBag size={18} />,
  Shopping: <ShoppingBag size={18} />,
  Coffee: <Coffee size={18} />,
  Settlement: <HandCoins size={18} />,
  Other: <CreditCard size={18} />
};

const GroupDetails = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { setPage, token } = useContext(Context);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [groupInfo, setGroupInfo] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [balances, setBalances] = useState([]);
  const [stats, setStats] = useState({ totalSpent: 0 });

  const [formData, setFormData] = useState({
    name: '',
    category: 'Food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    group_id: groupId,
    split_type: 'equal',
    involved_members: []
  });

  const [settleData, setSettleData] = useState({
    recipientId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [memberAmounts, setMemberAmounts] = useState({});

  useEffect(() => {
    setPage('Group Details');
    fetchData();
  }, [groupId]);

  // Equal split: recalculate whenever amount, members, or split type changes
  useEffect(() => {
    const totalNum = parseFloat(formData.amount);
    const memberCount = formData.involved_members.length;

    if (formData.split_type === 'equal' && totalNum > 0 && memberCount > 0) {
      const equalShare = (totalNum / memberCount).toFixed(2);
      const newAmounts = {};
      formData.involved_members.forEach(id => { newAmounts[id] = equalShare; });
      setMemberAmounts(newAmounts);
    }
  }, [formData.amount, formData.involved_members, formData.split_type]);

  // Unequal split: when the TOTAL AMOUNT changes, redistribute equally across selected members
  useEffect(() => {
    const totalNum = parseFloat(formData.amount);
    const memberCount = formData.involved_members.length;

    if (formData.split_type === 'unequal' && totalNum > 0 && memberCount > 0) {
      const equalShare = (totalNum / memberCount).toFixed(2);
      const newAmounts = {};
      formData.involved_members.forEach(id => { newAmounts[id] = equalShare; });
      setMemberAmounts(newAmounts);
    }
  }, [formData.amount]); // eslint-disable-line react-hooks/exhaustive-deps

  // Unequal split: when MEMBERS change, redistribute total equally among all selected members
  useEffect(() => {
    if (formData.split_type !== 'unequal') return;
    const totalNum = parseFloat(formData.amount);
    const memberCount = formData.involved_members.length;
    if (totalNum > 0 && memberCount > 0) {
      const equalShare = (totalNum / memberCount).toFixed(2);
      const newAmounts = {};
      formData.involved_members.forEach(id => { newAmounts[id] = equalShare; });
      setMemberAmounts(newAmounts);
    } else {
      // No amount yet — just clear removed members
      setMemberAmounts(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(id => {
          if (!formData.involved_members.includes(parseInt(id))) delete updated[id];
        });
        return updated;
      });
    }
  }, [formData.involved_members]); // eslint-disable-line react-hooks/exhaustive-deps

  // Derived: real-time split validation for unequal mode
  const totalNum = parseFloat(formData.amount) || 0;
  const splitSum = formData.split_type === 'unequal'
    ? formData.involved_members.reduce((acc, id) => acc + (parseFloat(memberAmounts[id]) || 0), 0)
    : totalNum;
  const splitError = formData.split_type === 'unequal' && totalNum > 0 && formData.involved_members.length > 0
    ? Math.abs(splitSum - totalNum) > 0.01
    : false;

  const fetchData = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [groupRes, transRes, balanceRes] = await Promise.all([
        axios.get(`http://localhost:5001/api/groups/${groupId}`, config),
        axios.get(`http://localhost:5001/api/group-transactions/group/${groupId}`, config),
        axios.get(`http://localhost:5001/api/group-transactions/balances/${groupId}`, config)
      ]);

      if (groupRes.data.status === 200) setGroupInfo(groupRes.data.group);
      if (transRes.data.status === 200) setTransactions(transRes.data.data);
      if (balanceRes.data.status === 200) {
        setBalances(balanceRes.data.data.balances);
        setStats({ totalSpent: balanceRes.data.data.totalSpent });
      }
    } catch (error) {
      console.error("Error fetching group data:", error);
      toast.error("Failed to load group details");
      if (error.response?.status === 401) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    if (groupInfo?.members) {
      setFormData({
        name: '',
        category: 'Food',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        type: 'expense',
        group_id: groupId,
        split_type: 'equal',
        involved_members: groupInfo.members.map(m => m.id)
      });
      setMemberAmounts({});
    }
    setShowModal(true);
  };

  const handleOpenSettleModal = () => {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const currentMemberId = groupInfo?.members?.find(m => m.email === currentUser?.email)?.id;
    const userBalanceObj = balances.find(b => b.user_id === currentMemberId) || { balance: 0 };
    
    const recipient = balances.find(b => b.balance > 0 && b.user_id !== currentMemberId);
    
    setSettleData({
      recipientId: recipient ? recipient.user_id : '',
      amount: userBalanceObj.balance < 0 ? Math.abs(userBalanceObj.balance).toString() : '',
      date: new Date().toISOString().split('T')[0]
    });
    setShowSettleModal(true);
  };

  const handleExportCSV = () => {
    const transactionsToExport = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    if (!transactionsToExport || transactionsToExport.length === 0) return toast.error("No transactions to export");
    
    const headers = ["Name", "Amount", "Payer", "Date", "Category"];
    const csvData = transactionsToExport.map(t => [
      t.name,
      t.amount,
      t.payer?.name || 'Unknown',
      new Date(t.date || t.createdAt).toLocaleDateString(),
      t.category
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + csvData.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `group_${groupInfo?.groupname || 'expenses'}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV Exported successfully");
  };

  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailsModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSettleChange = (e) => {
    const { name, value } = e.target;
    setSettleData(prev => ({ ...prev, [name]: value }));
  };

  const toggleMember = (memberId) => {
    setFormData(prev => {
      const isSelected = prev.involved_members.includes(memberId);
      const newMembers = isSelected
        ? prev.involved_members.filter(id => id !== memberId)
        : [...prev.involved_members, memberId];

      // In unequal mode: clear the toggled member's amount and redistribute remaining budget
      if (prev.split_type === 'unequal') {
        const total = parseFloat(prev.amount) || 0;
        setMemberAmounts(prevAmounts => {
          const updated = { ...prevAmounts };
          if (isSelected) {
            // Member removed — delete their amount
            delete updated[memberId];
            // Redistribute remaining evenly among still-selected members who have no custom amount yet
            const remaining = newMembers.filter(id => !updated[id] || updated[id] === '');
            if (remaining.length > 0) {
              const fixedSum = newMembers
                .filter(id => updated[id] && updated[id] !== '')
                .reduce((s, id) => s + parseFloat(updated[id]), 0);
              const leftover = parseFloat((total - fixedSum).toFixed(2));
              const share = parseFloat((leftover / remaining.length).toFixed(2));
              remaining.forEach(id => { updated[id] = share > 0 ? share : ''; });
            }
          } else {
            // New member added — leave their amount empty so user fills it
            updated[memberId] = '';
          }
          return updated;
        });
      }

      return { ...prev, involved_members: newMembers };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amountNum = parseFloat(formData.amount);
    if (!formData.name || isNaN(amountNum)) return toast.error("Invalid name or amount");
    if (formData.involved_members.length === 0) return toast.error("Select at least 2 members to split the expense");
    if (formData.involved_members.length < 2) return toast.error("A group expense must be split between at least 2 members");

    if (formData.split_type === 'unequal') {
      const sum = formData.involved_members.reduce((acc, id) => acc + (parseFloat(memberAmounts[id]) || 0), 0);
      if (Math.abs(sum - amountNum) > 0.01) return toast.error(`Shares total $${sum.toFixed(2)} must equal $${amountNum.toFixed(2)}`);
    }

    setSubmitting(true);
    const involvedMembersData = formData.involved_members.map(userId => ({
      user_id: userId,
      amount: formData.split_type === 'unequal' ? parseFloat(memberAmounts[userId]) : (amountNum / formData.involved_members.length)
    }));

    try {
      await axios.post('http://localhost:5001/api/group-transactions', {
        ...formData,
        amount: amountNum,
        involved_members: involvedMembersData
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Transaction added");
      setShowModal(false);
      
      fetchData();
    } catch (error) {
      console.error("Error adding group transaction:", error);
      toast.error(error.response?.data?.message || "Failed to add transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSettleSubmit = async (e) => {
    e.preventDefault();
    const amountNum = parseFloat(settleData.amount);
    if (!settleData.recipientId || isNaN(amountNum)) return toast.error("Invalid recipient or amount");

    setSubmitting(true);
    const recipient = groupInfo.members.find(m => m.id === parseInt(settleData.recipientId));
    
    try {
      await axios.post('http://localhost:5001/api/group-transactions', {
        name: `Settlement to ${recipient?.name}`,
        category: 'Settlement',
        amount: amountNum,
        date: settleData.date,
        type: 'expense',
        group_id: groupId,
        split_type: 'unequal',
        involved_members: [{ user_id: parseInt(settleData.recipientId), amount: amountNum }]
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      toast.success("Settled up successfully");
      setShowSettleModal(false);
      
      fetchData();
    } catch (error) {
      console.error("Error settling up:", error);
      toast.error(error.response?.data?.message || "Failed to settle up");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTransactions = transactions.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const budgetProgress = (stats.totalSpent / 2000) * 100;

  if (loading && !groupInfo) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Loader2 className="animate-spin" size={48} color="var(--primary)" />
      </div>
    );
  }

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentMember = groupInfo?.members?.find(m => m.email === currentUser?.email);
  const userBalanceObj = balances.find(b => b.user_id === currentMember?.id) || { balance: 0 };
  const userBalance = userBalanceObj.balance;

  return (
    <>
      <div className="fade-in">
        {/* Header and Stats */}
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={() => navigate('/groups')} className="glass-card" style={{ padding: '0.5rem', borderRadius: '0.75rem' }}><ArrowLeft size={20} /></button>
          <div>
            <h2 className="heading-font" style={{ fontSize: '2rem', margin: 0 }}>{groupInfo?.groupname}</h2>
            <p style={{ color: 'var(--text-dim)', margin: 0 }}>{groupInfo?.description}</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(13, 17, 23, 0.6) 100%)' }}>
            <div className="stat-label">Total Group Expenses</div>
            <div className="stat-value"><span style={{ fontSize: '1rem', color: 'var(--text-dim)' }}>$</span>{parseFloat(stats.totalSpent).toLocaleString()}</div>
            <div className="stat-trend trend-up"><TrendingUp size={14} /> Overall Activity</div>
          </div>

          <div className="glass-card">
            <div className="stat-label">Your Balance</div>
            <div className="stat-value" style={{ color: userBalance >= 0 ? 'var(--success)' : 'var(--error)' }}><span style={{ fontSize: '1rem', opacity: 0.7 }}>$</span>{Math.abs(userBalance).toLocaleString()}</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>{userBalance >= 0 ? 'You are owed' : 'You owe the group'}</p>
          </div>

          <div className="glass-card">
            <div className="stat-label">Budget Progress</div>
            <div className="stat-value">{Math.round(budgetProgress)}%</div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(budgetProgress, 100)}%`, height: '100%', background: 'var(--primary)', borderRadius: '4px' }}></div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Members</h3>
              {/* <button className="icon-box" style={{ width: '32px', height: '32px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}><Plus size={18} /></button> */}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {groupInfo?.members?.map(member => (
                <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="avatar" style={{ background: 'var(--primary)', width: '40px', height: '40px' }}>{member.name.charAt(0).toUpperCase()}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{member.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{member.email}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '2rem' }}>
              {groupInfo?.members?.length < 2 ? (
                <div title="A group expense needs at least 2 members to split between.">
                  <button
                    disabled
                    className="btn-primary"
                    style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: 0.4, cursor: 'not-allowed' }}
                  >
                    <Plus size={18} /> Add New Transaction
                  </button>
                  <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.5rem' }}>
                    Invite at least one more member to add a group expense.
                  </p>
                </div>
              ) : (
                <button onClick={handleOpenModal} className="btn-primary" style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <Plus size={18} /> Add New Transaction
                </button>
              )}
            </div>
          </div>

          <div className="glass-card" style={{ border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Balances</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {balances.map((member) => (
                <div key={member.user_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="avatar" style={{ background: 'var(--border)', width: '32px', height: '32px' }}>{member.username.charAt(0).toUpperCase()}</div>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>{member.username}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.9rem', color: member.balance >= 0 ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>{member.balance >= 0 ? '+' : ''}${Math.abs(member.balance).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
            {userBalance < 0 && (
              <button onClick={handleOpenSettleModal} className="btn-primary" style={{ width: '100%', marginTop: '1.5rem', background: 'var(--success)' }}>Settle Up Now</button>
            )}
          </div>
        </div>

        {/* Transactions List */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Group Transactions</h3>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input type="text" placeholder="Search..." className="form-input" style={{ paddingLeft: '2.5rem', width: '250px', marginBottom: 0 }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <button className="btn-primary" style={{ background: 'var(--success)', padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={handleExportCSV}>
                Export CSV
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 40px', paddingBottom: '1rem', borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
            <div>Transaction</div><div>Date</div><div>Paid By</div><div style={{ textAlign: 'right' }}>Amount</div><div></div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            {filteredTransactions.map(transaction => (
              <div 
                key={transaction.id} 
                onClick={() => handleViewDetails(transaction)}
                className="transaction-item"
                style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 40px', alignItems: 'center', padding: '1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.02)', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="icon-box" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', width: '40px', height: '40px' }}>{categoryIcons[transaction.category] || <CreditCard size={18} />}</div>
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>{transaction.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{transaction.category}</span>
                  </div>
                </div>
                <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{new Date(transaction.date || transaction.createdAt).toLocaleDateString()}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>{transaction.payer?.name?.charAt(0).toUpperCase()}</div>
                  <span style={{ fontSize: '0.85rem' }}>{transaction.payer?.name}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700 }}>${parseFloat(transaction.amount).toFixed(2)}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="icon-box" style={{ width: '30px', height: '30px', background: 'transparent' }}>
                    <MoreVertical size={18} style={{ color: 'var(--text-dim)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {showDetailsModal && selectedTransaction && (
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <button onClick={() => setShowDetailsModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--text-dim)', background: 'none', border: 'none' }}><X size={24} /></button>
            
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div className="icon-box" style={{ margin: '0 auto 1rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', width: '60px', height: '60px' }}>
                {categoryIcons[selectedTransaction.category] || <CreditCard size={30} />}
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{selectedTransaction.name}</h3>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>${parseFloat(selectedTransaction.amount).toFixed(2)}</div>
              <div style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Added on {new Date(selectedTransaction.createdAt).toLocaleDateString()}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem' }}>
                <div className="avatar" style={{ background: 'var(--primary)', width: '40px', height: '40px' }}>{selectedTransaction.payer?.name?.charAt(0).toUpperCase()}</div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Paid by</div>
                  <div style={{ fontWeight: 600 }}>{selectedTransaction.payer?.name}</div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={16} color="var(--primary)" /> Split between {selectedTransaction.involvedMembers?.length} members
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedTransaction.involvedMembers?.map(member => (
                    <div key={member.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '0.6rem' }}>{member.name.charAt(0).toUpperCase()}</div>
                        <span style={{ fontSize: '0.9rem' }}>{member.name}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        ${parseFloat(member.GroupTransactionMember?.amount || (selectedTransaction.amount / selectedTransaction.involvedMembers.length)).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button onClick={() => setShowDetailsModal(false)} className="btn-primary" style={{ width: '100%', marginTop: '2rem' }}>Close</button>
          </div>
        </div>
      )}

      {/* Settle Up Modal */}
      {showSettleModal && (
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <button onClick={() => setShowSettleModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--text-dim)', background: 'none', border: 'none' }}><X size={24} /></button>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div className="icon-box" style={{ margin: '0 auto 1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', width: '60px', height: '60px' }}><HandCoins size={30} /></div>
              <h3>Settle Up</h3>
              <p style={{ color: 'var(--text-dim)' }}>Record a payment to another member</p>
            </div>
            <form onSubmit={handleSettleSubmit}>
              <div className="form-group">
                <label>Pay To</label>
                <select name="recipientId" className="form-input" value={settleData.recipientId} onChange={handleSettleChange} required>
                  <option value="">Select Member</option>
                  {groupInfo?.members?.filter(m => m.id !== currentMember?.id).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Amount Paid</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>$</span>
                  <input type="number" name="amount" className="form-input" style={{ paddingLeft: '2rem' }} value={settleData.amount} onChange={handleSettleChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" name="date" className="form-input" value={settleData.date} onChange={handleSettleChange} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', background: 'var(--success)', height: '50px' }} disabled={submitting}>{submitting ? <Loader2 className="animate-spin" /> : 'Confirm Payment'}</button>
            </form>
          </div>
        </div>
      )}

      {/* Standard Transaction Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--text-dim)', background: 'none', border: 'none' }}><X size={24} /></button>
            <h3 style={{ textAlign: 'center', marginBottom: '2rem' }}>Add Transaction</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Name</label><input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} required /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group"><label>Amount</label><input type="number" name="amount" className="form-input" value={formData.amount} onChange={handleInputChange} required /></div>
                <div className="form-group"><label>Category</label><select name="category" className="form-input" value={formData.category} onChange={handleInputChange}>{Object.keys(categoryIcons).map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div>
              </div>
              <div className="form-group">
                <label>Split Type</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" onClick={() => setFormData(p => ({ ...p, split_type: 'equal' }))} style={{ flex: 1, padding: '0.75rem', borderRadius: '0.75rem', border: formData.split_type === 'equal' ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)', background: formData.split_type === 'equal' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: formData.split_type === 'equal' ? 'var(--primary)' : 'var(--text-dim)' }}>Equal</button>
                  <button type="button" onClick={() => setFormData(p => ({ ...p, split_type: 'unequal' }))} style={{ flex: 1, padding: '0.75rem', borderRadius: '0.75rem', border: formData.split_type === 'unequal' ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)', background: formData.split_type === 'unequal' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: formData.split_type === 'unequal' ? 'var(--primary)' : 'var(--text-dim)' }}>Unequal</button>
                </div>
              </div>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ margin: 0 }}>Involved Members</label>
                  {formData.involved_members.length === 1 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--error)', fontWeight: 600 }}>⚠ Select at least 2 members</span>
                  )}
                </div>
                <div style={{ maxHeight: '180px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '0.75rem' }}>
                  {groupInfo?.members?.map(m => (
                    <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderRadius: '0.5rem', transition: 'background 0.15s', background: formData.involved_members.includes(m.id) ? 'rgba(99,102,241,0.07)' : 'transparent' }}>
                      <div onClick={() => toggleMember(m.id)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '4px', border: '1px solid var(--primary)', background: formData.involved_members.includes(m.id) ? 'var(--primary)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {formData.involved_members.includes(m.id) && <Check size={12} color="white" />}
                        </div>
                        <span style={{ fontSize: '0.9rem' }}>{m.name}</span>
                      </div>
                      {formData.split_type === 'unequal' && formData.involved_members.includes(m.id) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>$</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="form-input"
                            style={{ width: '90px', height: '32px', marginBottom: 0, borderColor: memberAmounts[m.id] === '' || memberAmounts[m.id] === undefined ? 'rgba(239,68,68,0.5)' : 'var(--border)' }}
                            value={memberAmounts[m.id] ?? ''}
                            placeholder="0.00"
                            onChange={(e) => setMemberAmounts(p => ({ ...p, [m.id]: e.target.value }))}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Unequal split live total indicator */}
                {formData.split_type === 'unequal' && formData.involved_members.length > 0 && totalNum > 0 && (
                  <div style={{ marginTop: '0.6rem', padding: '0.6rem 0.9rem', borderRadius: '0.6rem', background: splitError ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${splitError ? 'rgba(239,68,68,0.35)' : 'rgba(16,185,129,0.35)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-dim)' }}>
                      Allocated: <strong style={{ color: splitError ? 'var(--error)' : 'var(--success)' }}>${splitSum.toFixed(2)}</strong>
                      &nbsp;/&nbsp;Total: <strong>${totalNum.toFixed(2)}</strong>
                    </span>
                    {splitError
                      ? <span style={{ color: 'var(--error)', fontWeight: 600 }}>⚠ ${Math.abs(splitSum - totalNum).toFixed(2)} {splitSum > totalNum ? 'over' : 'remaining'}</span>
                      : <span style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Balanced</span>
                    }
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', marginTop: '1rem', opacity: (submitting || splitError) ? 0.5 : 1, cursor: (submitting || splitError) ? 'not-allowed' : 'pointer' }}
                disabled={submitting || splitError}
              >
                {submitting ? <Loader2 className="animate-spin" size={18} /> : 'Add Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default GroupDetails;



