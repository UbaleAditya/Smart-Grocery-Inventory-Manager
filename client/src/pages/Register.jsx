import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiGateway } from '../services/api';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [statusLine, setStatusLine] = useState('MEM_ALLOCATION_READY');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setStatusLine('COMPILING_VECTORS... REALLOCATING_BUFFER_NODES');
        try {
            const data = await apiGateway.register({ name, email, password });
            setStatusLine('COMPILATION_SUCCESSFUL // INITIALIZING_SESSION');
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.user.name);
            setTimeout(() => navigate('/dashboard'), 600);
        } catch (err) {
            setError(err.response?.data?.message || 'REGISTRATION_ABORTED');
            setStatusLine('COMPILE_ERROR // MATRIX_SPAWN_FAILED');
        }
    };

    return (
        <div style={sh.wrapper}>
            <div style={sh.leftPanel}>
                <div style={sh.glitch}>// IDENTITY_INITIALIZATION_MATRIX</div>
                <div style={sh.terminalBox}>
                    <p style={{color: '#38bdf8'}}>&gt; ENCRYPTION BLOCKS: ALIGNED</p>
                    <p style={{color: '#a855f7'}}>&gt; PROTOCOL PROFILE: AES_JWT</p>
                    <div style={sh.termDivider}>TELEMETRY: {statusLine}</div>
                </div>
            </div>
            <div style={sh.rightPanel}>
                <div style={sh.formContainer}>
                    <h2 style={sh.title}>SPAWN_OPERATOR_NODE</h2>
                    {error && <div style={sh.errorBlock}>[!] EXCEPTION: {error}</div>}
                    <form onSubmit={handleRegister} style={sh.form}>
                        <label style={sh.lbl}>OPERATOR_FULL_NAME</label>
                        <input type="text" required value={name} onChange={e => setName(e.target.value)} style={sh.inp} />
                        <label style={sh.lbl}>GATEWAY_EMAIL</label>
                        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} style={sh.inp} />
                        <label style={sh.lbl}>SECURE_PASSPHRASE</label>
                        <input type="password" required value={password} onChange={e => setPassword(e.target.value)} style={sh.inp} />
                        <button type="submit" style={{ ...sh.btn, borderColor: '#059669', color: '#00ff66', backgroundColor: 'rgba(5,150,105,0.1)' }}>COMPILE_AND_MOUNT</button>
                    </form>
                    <p style={sh.subLink}>CONNECTED PROFILES LISTED? <Link to="/login" style={{color: '#38bdf8'}}>RETURN_TO_GATE</Link></p>
                </div>
            </div>
        </div>
    );
}

const sh = {
    wrapper: { display: 'flex', minHeight: '100vh', backgroundColor: '#05070f', fontFamily: 'monospace', color: '#e5e7eb' },
    leftPanel: { flex: 1, padding: '40px', backgroundColor: '#070b16', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRight: '1px solid #1e293b' },
    glitch: { color: '#38bdf8', fontSize: '13px', fontWeight: 'bold', letterSpacing: '2px' },
    terminalBox: { backgroundColor: '#020408', padding: '20px', border: '1px solid #1e293b' },
    termDivider: { borderTop: '1px dashed #334155', marginTop: '15px', paddingTop: '10px', color: '#00ff66', fontSize: '12px' },
    rightPanel: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' },
    formContainer: { width: '100%', maxWidth: '400px' },
    title: { fontSize: '22px', color: '#fff', marginBottom: '25px', borderBottom: '2px solid #059669', paddingBottom: '10px' },
    errorBlock: { backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '12px', border: '1px solid #ef4444', marginBottom: '20px', fontSize: '12px' },
    form: { display: 'flex', flexDirection: 'column', gap: '12px' },
    lbl: { color: '#64748b', fontSize: '11px' },
    inp: { padding: '12px', border: '1px solid #334155', backgroundColor: '#090d16', color: '#38bdf8', fontSize: '14px', outline: 'none', fontFamily: 'monospace' },
    btn: { padding: '14px', border: '1px solid #2563eb', backgroundColor: 'rgba(37,99,235,0.1)', color: '#38bdf8', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', letterSpacing: '1px', marginTop: '10px' },
    subLink: { marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#64748b' }
};

export default Register;