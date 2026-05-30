import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiGateway } from '../services/api';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [statusLine, setStatusLine] = useState('SYS_READY // STANDBY_FOR_HANDSHAKE');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setStatusLine('VALIDATING_IDENTITY_HASH... COUPLING_DATABASE');
        try {
            const data = await apiGateway.login({ email, password });
            setStatusLine('ACCESS_GRANTED // SPINNING_UP_PANTRY_TELEMETRY');
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.user.name);
            setTimeout(() => navigate('/dashboard'), 600);
        } catch (err) {
            setError(err.response?.data?.message || 'HANDSHAKE_REJECTED');
            setStatusLine('CORE_ERROR // GATEWAY_ACCESS_DENIED');
        }
    };

    return (
        <div style={sh.wrapper}>
            <div style={sh.leftPanel}>
                <div style={sh.glitch}>// GROCERY_CORE_SYSTEM_v1.0</div>
                <div style={sh.terminalBox}>
                    <p style={{color: '#00ff66'}}>&gt; MONITOR ENGINE: ACTIVE</p>
                    <p style={{color: '#38bdf8'}}>&gt; DATA CLUSTER SYNC: SECURE</p>
                    <div style={sh.termDivider}>SYSTEM: {statusLine}</div>
                </div>
            </div>
            <div style={sh.rightPanel}>
                <div style={sh.formContainer}>
                    <h2 style={sh.title}>OPERATOR_SIGN_IN</h2>
                    {error && <div style={sh.errorBlock}>[!] CRITICAL_ERR: {error}</div>}
                    <form onSubmit={handleLogin} style={sh.form}>
                        <label style={sh.lbl}>IDENTITY_EMAIL</label>
                        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} style={sh.inp} />
                        <label style={sh.lbl}>SECURITY_PASSPHRASE</label>
                        <input type="password" required value={password} onChange={e => setPassword(e.target.value)} style={sh.inp} />
                        <button type="submit" style={sh.btn}>INITIALIZE_HANDSHAKE</button>
                    </form>
                    <p style={sh.subLink}>NEW CORE ENGINE? <Link to="/register" style={{color: '#00ff66'}}>SPAWN_NEW_NODE</Link></p>
                </div>
            </div>
        </div>
    );
}

const sh = {
    wrapper: { display: 'flex', minHeight: '100vh', backgroundColor: '#05070f', fontFamily: 'monospace', color: '#e5e7eb' },
    leftPanel: { flex: 1, padding: '40px', backgroundColor: '#070b16', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRight: '1px solid #1e293b' },
    glitch: { color: '#00ff66', fontSize: '13px', fontWeight: 'bold', letterSpacing: '2px' },
    terminalBox: { backgroundColor: '#020408', padding: '20px', border: '1px solid #1e293b' },
    termDivider: { borderTop: '1px dashed #334155', marginTop: '15px', paddingTop: '10px', color: '#38bdf8', fontSize: '12px' },
    rightPanel: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' },
    formContainer: { width: '100%', maxWidth: '400px' },
    title: { fontSize: '22px', color: '#fff', marginBottom: '25px', borderBottom: '2px solid #2563eb', paddingBottom: '10px' },
    errorBlock: { backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '12px', border: '1px solid #ef4444', marginBottom: '20px', fontSize: '12px' },
    form: { display: 'flex', flexDirection: 'column', gap: '12px' },
    lbl: { color: '#64748b', fontSize: '11px' },
    inp: { padding: '12px', border: '1px solid #334155', backgroundColor: '#090d16', color: '#00ff66', fontSize: '14px', outline: 'none', fontFamily: 'monospace' },
    btn: { padding: '14px', border: '1px solid #2563eb', backgroundColor: 'rgba(37,99,235,0.1)', color: '#38bdf8', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', letterSpacing: '1px', marginTop: '10px' },
    subLink: { marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#64748b' }
};

export default Login;