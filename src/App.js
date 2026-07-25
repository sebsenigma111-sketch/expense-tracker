import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Trash2, Edit2 } from 'lucide-react';

const supabase = createClient(
  'https://sijjytddcdgpksxvqyvh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpamp5dGRkY2RncGtzeHZxeXZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NzYzNTIsImV4cCI6MjEwMDQ1MjM1Mn0.kUab2WoOFUJ_bk5ShFQ4yAcjDhPw_bOHC3m4E5Vv5LA'
);

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [desc, setDesc] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const { data } = await supabase.from('expenses').select('*').order('date', { ascending: false });
      setExpenses(data || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!amount || !date) return alert('Fill amount and date');

    try {
      if (editId) {
        await supabase.from('expenses').update({ amount: parseFloat(amount), category, description: desc, date }).eq('id', editId);
        setEditId(null);
      } else {
        await supabase.from('expenses').insert([{ amount: parseFloat(amount), category, description: desc, date }]);
      }
      setAmount('');
      setDesc('');
      setCategory('Food');
      setDate(new Date().toISOString().split('T')[0]);
      loadExpenses();
    } catch (e) {
      alert('Error saving');
    }
  };

  const edit = (exp) => {
    setAmount(exp.amount);
    setCategory(exp.category);
    setDesc(exp.description || '');
    setDate(exp.date);
    setEditId(exp.id);
  };

  const del = async (id) => {
    try {
      await supabase.from('expenses').delete().eq('id', id);
      loadExpenses();
    } catch (e) {
      alert('Error deleting');
    }
  };

  const cancel = () => {
    setEditId(null);
    setAmount('');
    setDesc('');
    setCategory('Food');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const total = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  return (
    <div style={{ padding: '2rem', background: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>💰 Expense Tracker</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>{editId ? 'Edit' : 'Add'} Expense</h2>
            <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="number" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }} />
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}>
                <option>Food</option>
                <option>Transport</option>
                <option>Entertainment</option>
                <option>Utilities</option>
                <option>Shopping</option>
                <option>Health</option>
                <option>Other</option>
              </select>
              <input type="text" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} style={{ padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }} />
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }} />
              {editId ? (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" style={{ flex: 1, background: '#2563eb', color: 'white', padding: '0.75rem', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Update</button>
                  <button type="button" onClick={cancel} style={{ flex: 1, background: '#ef4444', color: 'white', padding: '0.75rem', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                </div>
              ) : (
                <button type="submit" style={{ background: '#2563eb', color: 'white', padding: '0.75rem', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Add</button>
              )}
            </form>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginTop: '2rem', marginBottom: '0.5rem' }}>Total</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>KES {total.toFixed(2)}</p>
          </div>

          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Expenses</h2>
            {loading ? <p>Loading...</p> : expenses.length === 0 ? <p>No expenses</p> : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Desc</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Cat</th>
                    <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: '600' }}>Amount</th>
                    <th style={{ textAlign: 'center', padding: '0.75rem', fontWeight: '600' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '0.75rem' }}>{new Date(e.date).toLocaleDateString()}</td>
                      <td style={{ padding: '0.75rem' }}>{e.description || '—'}</td>
                      <td style={{ padding: '0.75rem' }}><span style={{ background: '#dbeafe', color: '#0c4a6e', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>{e.category}</span></td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: '600' }}>KES {parseFloat(e.amount).toFixed(2)}</td>
                      <td style={{ padding: '0.75rem', textAlign: 'center', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button onClick={() => edit(e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb' }}><Edit2 size={16} /></button>
                        <button onClick={() => del(e.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}