import React, { useEffect, useState } from 'react';
import './App.css';
import axios from 'axios';
import toast from 'react-hot-toast';
import LegendItem from './LegendItem';
import { useContext } from 'react';
import { Context } from './Context';


function StatsPage() {
  const {token} = useContext(Context);
  const [stats, setStats] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [totalStats, setTotalStats] = useState(0);
  const [cat1, setCat1] = useState(0);
  const [cat2, setCat2] = useState(0);
  const [cat3, setCat3] = useState(0);
  const [cat4, setCat4] = useState(0);


  const fetchStats = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/transactions/stats/categories",{
        headers: {
          "Authorization": `Bearer ${token}`,
          'Cache-Control': 'no-cache',
        }
      });
      const categories = response.data.data || [];
      let currentTotal = 0;
      categories.forEach((item) => {
        currentTotal += Number(item.total);
      });

      let c1 = 0, c2 = 0, c3 = 0, c4 = 0;
      categories.forEach((item) => {
        const percentage = currentTotal > 0 ? (Number(item.total) / currentTotal) * 100 : 0;
        const cat = item.category ? item.category.toLowerCase() : "";
        if (cat === "shopping") c1 = percentage;
        if (cat === "food") c2 = percentage;
        if (cat === "travel") c3 = percentage;
        if (cat === "others") c4 = percentage;
      });

      setCat1(c1);
      setCat2(c2);
      setCat3(c3);
      setCat4(c4);
      setTotalStats(currentTotal);
      setStats(categories);

      const monthRes = await axios.get('http://localhost:5001/api/transactions/stats/monthly', {
        headers: {
          "Authorization": `Bearer ${token}`,
          'Cache-Control': 'no-cache',
        }
      });
      setMonthlyStats(monthRes.data.data || []);
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error(error.response?.data?.message || "Failed to fetch statistics");
    }
  }

  // Calculate cumulative percentages for conic-gradient
  const p1 = Number(cat1);
  const p2 = p1 + Number(cat2);
  const p3 = p2 + Number(cat3);
  const p4 = p3 + Number(cat4);

  useEffect(() => {
    fetchStats();
  }, [])

  return (
    <div className="fade-in">
      <div className="page-grid">
        <div className="glass-card">
          <h3>Expense Distribution</h3>
          <div className="chart-container-premium">
            <div className="pie-chart-mock" style={{
              background: `conic-gradient(
                var(--primary) 0% ${p1}%,
                var(--success) ${p1}% ${p2}%,
                #f59e0b      ${p2}% ${p3}%,
                var(--error)   ${p3}% ${p4}%
              )`
            }}>
              <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>${totalStats}</span>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-dim)' }}>Total Spent</span>
              </div>
            </div>
            <div className="chart-legend">
              <LegendItem color="var(--primary)" label="Shopping" value={Number(cat1).toFixed(2) + "%"} />
              <LegendItem color="var(--success)" label="Food" value={Number(cat2).toFixed(2) + "%"} />
              <LegendItem color="#f59e0b" label="Travel" value={Number(cat3).toFixed(2) + "%"} />
              <LegendItem color="var(--error)" label="Others" value={Number(cat4).toFixed(2) + "%"} />
            </div>
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <h3>Monthly Comparison</h3>
            <select style={{ background: 'transparent', color: 'white', border: '1px solid var(--border)', padding: '0.25rem', borderRadius: '4px' }}>
              <option>Year 2026</option>
              <option>Year 2025</option>
              <option>Year 2024</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '200px', paddingBottom: '1rem' }}>
            {monthlyStats.length > 0 ? monthlyStats.map((stat, i) => {
              const maxVal = Math.max(...monthlyStats.map(s => Math.max(Number(s.income), Number(s.expense))), 1);
              const expenseHeight = (Number(stat.expense) / maxVal) * 100;
              const incomeHeight = (Number(stat.income) / maxVal) * 100;
              
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '14%', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <div style={{ display: 'flex', gap: '4px', height: '100%', alignItems: 'flex-end' }}>
                    <div style={{ height: `${expenseHeight}%`, flex: 1, background: 'var(--primary)', borderRadius: '2px 2px 0 0' }} title={`Expense: $${stat.expense}`}></div>
                    <div style={{ height: `${incomeHeight}%`, flex: 1, background: 'var(--success)', borderRadius: '2px 2px 0 0', opacity: 0.5 }} title={`Income: $${stat.income}`}></div>
                  </div>
                  <span style={{ fontSize: '0.7rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                    {stat.month}
                  </span>
                </div>
              );
            }) : (
              <div style={{ width: '100%', textAlign: 'center', color: 'var(--text-dim)' }}>No monthly data available</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', fontSize: '0.8125rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '2px' }}></div>
              <span>Expenses</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '2px', opacity: 0.5 }}></div>
              <span>Income</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatsPage;