import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [account, setAccount] = useState(null);
  const [amount, setAmount] = useState('');
  const [receiverEmail, setReceiverEmail] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [error, setError] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const loadAccount = async () => {
    const { data } = await api.get('/api/account/me');
    setAccount(data.user);
  };

  const submitTransfer = async () => {
    setError('');
    try {
      await api.post('/api/account/transfer', {
        receiverEmail,
        amount: Number(transferAmount)
      });
      setReceiverEmail('');
      setTransferAmount('');
      await loadAccount();
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed');
    }
  };

  useEffect(() => {
    loadAccount().catch((err) => {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      setError(err.response?.data?.message || 'Failed to load account');
    });
  }, []);

  const submitTxn = async (type) => {
    setError('');
    try {
      await api.post(`/api/account/${type}`, { amount: Number(amount) });
      setAmount('');
      await loadAccount();
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction failed');
    }
  };

  return (
    <div className="page">
      <div className="dashboard">
        {account ? (
          <>
            <div className="balance-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div>{account.name}</div>
                  <small>{account.email}</small>
                </div>
                <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
              </div>
              <p className="balance-amount">₹ {account.balance.toFixed(2)}</p>
            </div>

            <div className="panel">
              <h3>Deposit / Withdraw</h3>
              <input className="input" placeholder="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <div className="row">
                <button className="btn btn-success" onClick={() => submitTxn('deposit')}>Deposit</button>
                <button className="btn btn-danger" onClick={() => submitTxn('withdraw')}>Withdraw</button>
              </div>
            </div>

            <div className="panel">
              <h3>Transfer Money</h3>
              <input className="input" placeholder="Receiver Email" value={receiverEmail} onChange={(e) => setReceiverEmail(e.target.value)} />
              <input className="input" placeholder="Transfer Amount" type="number" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} />
              <button className="btn btn-primary" onClick={submitTransfer}>Transfer</button>
            </div>
          </>
        ) : (
          <div className="panel"><p>Loading account...</p></div>
        )}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
