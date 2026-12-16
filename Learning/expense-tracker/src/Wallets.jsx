import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
    Plus,
} from 'lucide-react';
import './App.css';
import { Context } from './Context';
import toast from 'react-hot-toast';
import { getWallets, createWallet } from './api/wallets/walletsApi';

function WalletPage() {
    const {token} = useContext(Context);
    const [showWalletModal, setShowWalletModal] = useState(false);
    const [wallets, setWallets] = useState([]);
    const [walletForm, setWalletForm] = useState({
        cardType: "Visa",
        cardholderName: "",
        cardNumber: "",
        expiryDate: "",
        cvv: "",
        balance: 0
    });

    const fetchWalletData = async () => {
        try{

            const response = await getWallets(token);
            if(response.status == 200){
                setWallets(response.data.wallets);
            }
        }catch(error){
            toast.error(error.message);
        }
    }

    useEffect(() => {
        fetchWalletData();
    }, [])

    useMemo(() => {
    }, [wallets])

    const handleSubmit = async () => {
        try {
            console.log(walletForm)
            const response = await createWallet({
                type: walletForm.cardType,
                name: walletForm.cardholderName,
                number: walletForm.cardNumber,
                expires: walletForm.expiryDate,
                cvv: walletForm.cvv,
                balance: parseFloat(walletForm.balance) || 0
            }, token);
            console.log(response);
            if(response.status==201){
                setWalletForm({ cardType: "", cardholderName: "", cardNumber: "", expiryDate: "", cvv: "", balance: 0 });
                setWallets([...wallets, response.data.wallet]);
                setShowWalletModal(false);
                toast.success(response.data.message);
            }
        } catch (error) {
            console.error("Error creating wallet:", error);
            toast.error(error.response?.data?.message || error.message || "Failed to create wallet");
        }
    }
    return (
        <>
            {showWalletModal && (
                <div className="modal-overlay" onClick={() => setShowWalletModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem' }}>Add New Wallet</h2>
                            <button onClick={() => setShowWalletModal(false)} style={{ color: 'var(--text-dim)', fontSize: '1.25rem' }}>×</button>
                        </div>
                        <form onSubmit={e => { e.preventDefault(); setShowWalletModal(false); }}>
                            <div className="form-group">
                                <label>Card Type</label>
                                <select className="form-input" value={walletForm.cardType} onChange={(e) => setWalletForm({ ...walletForm, cardType: e.target.value })}>
                                    <option value="Visa">Visa</option>
                                    <option value="Mastercard">Mastercard</option>
                                    <option value="Crypto Wallet">Crypto Wallet</option>
                                    <option value="PayPal">PayPal</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Cardholder Name</label>
                                <input type="text" className="form-input" placeholder="Alex Morgan" onChange={(e) => setWalletForm({ ...walletForm, cardholderName: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Card Number / Wallet Address</label>
                                <input type="text" className="form-input" placeholder="**** **** **** ****" onChange={(e) => setWalletForm({ ...walletForm, cardNumber: e.target.value })} required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Expiry Date</label>
                                    <input type="text" className="form-input" placeholder="MM/YY" onChange={(e) => setWalletForm({ ...walletForm, expiryDate: e.target.value })} />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Initial Balance ($)</label>
                                    <input type="number" className="form-input" onChange={(e) => setWalletForm({ ...walletForm, balance: e.target.value })} placeholder="0.00" />
                                </div>
                            </div>
                            <button type="submit" onClick={(e) => { e.preventDefault(); handleSubmit() }} className="btn-primary" style={{ width: '100%' }}>Create Wallet</button>
                        </form>
                    </div>
                </div>
            )}

            <div className="fade-in">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                    {wallets.map(wallet => (
                        <div key={wallet.id} className={`credit-card ${wallet.class}`}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>{wallet.type}</span>
                                <div className="card-chip"></div>
                            </div>
                            <div>
                                <div className="card-number">{wallet.number}</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.7 }}>Balance</div>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>${wallet.balance.toLocaleString()}</div>
                                    </div>
                                    <div style={{ fontSize: '0.75rem' }}>{wallet.expires}</div>
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="glass-card" onClick={() => setShowWalletModal(true)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', opacity: 0.6, cursor: 'pointer' }}>
                        <Plus size={32} style={{ marginBottom: '0.5rem' }} />
                        <span>Add New Wallet</span>
                    </div>
                </div>

                <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Wallet Analytics</h3>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span>Monthly Limit</span>
                                <span>75% used</span>
                            </div>
                            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: '75%', height: '100%', background: 'var(--primary)' }}></div>
                            </div>
                        </div>
                        <button className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Adjust Limits</button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default WalletPage;
