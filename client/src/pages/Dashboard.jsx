import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGateway } from '../services/api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard() {
    const [metrics, setMetrics] = useState({ totals: { totalVolumeCount: 0, lowStockAlertCount: 0, expiredItemsCount: 0 }, categoryDistribution: {}, shoppingList: [], expiryAlerts: [] });
    const [inventory, setInventory] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');

    // Pantry Blueprint State Fields
    const [name, setName] = useState('');
    const [category, setCategory] = useState('Dairy');
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('Kg');
    const [minStockThreshold, setMinStockThreshold] = useState('');
    const [expiryDate, setExpiryDate] = useState('');

    const navigate = useNavigate();
    const activeOperator = localStorage.getItem('userName') || 'Operator';

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
            return;
        }
        syncPantryPipelines();
    }, []);

    const syncPantryPipelines = async () => {
        try {
            const resMetrics = await apiGateway.fetchMetricsHUD();
            const resInventory = await apiGateway.fetchInventory();
            setMetrics(resMetrics);
            if (resInventory.success) setInventory(resInventory.data);
        } catch (err) {
            console.error('PANTRY_SYNC_EXCEPTION', err);
        }
    };

    const handleIngestionSubmit = async (e) => {
        e.preventDefault();
        try {
            await apiGateway.addInventoryItem({ name, category, quantity, unit, minStockThreshold, expiryDate });
            setName(''); setQuantity(''); setMinStockThreshold(''); setExpiryDate('');
            syncPantryPipelines();
        } catch (err) {
            console.error('INGESTION_REJECTED', err);
        }
    };

    const modifyQuantityDelta = async (id, currentQty, amount) => {
        const targetValue = Number(currentQty) + amount;
        if (targetValue < 0) return;
        try {
            await apiGateway.updateInventoryItem(id, { quantity: targetValue });
            syncPantryPipelines();
        } catch (err) {
            console.error('QUANTITY_MUTATION_FAILURE', err);
        }
    };

    const purgeCatalogRow = async (id) => {
        try {
            await apiGateway.deleteInventoryItem(id);
            syncPantryPipelines();
        } catch (err) {
            console.error('CATALOG_PURGE_FAILURE', err);
        }
    };

    const handleDisconnect = () => {
        localStorage.clear();
        navigate('/login');
    };

    const chartLabels = Object.keys(metrics.categoryDistribution);
    const chartDataValues = Object.values(metrics.categoryDistribution);

    const piePayload = {
        labels: chartLabels.length ? chartLabels : ['NO_ITEMS_LOGGED'],
        datasets: [{
            data: chartDataValues.length ? chartDataValues : [1],
            backgroundColor: ['#10b981', '#34d399', '#6ee7b7', '#f59e0b', '#ef4444', '#3b82f6', '#6366f1'],
            borderColor: '#0b0f19',
            borderWidth: 2
        }]
    };

    const visibleItems = inventory.filter(item => {
        const textMatch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const categoryMatch = selectedCategory === 'ALL' || item.category === selectedCategory;
        return textMatch && categoryMatch;
    });

    return (
        <div style={ds.wrapper}>
            {/* Top Operational Status Header Bar */}
            <header style={ds.navBar}>
                <div>
                    <div style={{ color: '#10b981', fontSize: '11px', letterSpacing: '1px' }}>// PANTRY CONTROL PORTAL</div>
                    <h2 style={{ margin: 0, color: '#fff', fontSize: '18px', fontFamily: 'monospace' }}>STOCK_INTELLIGENCE_HUD</h2>
                </div>
                <div>
                    <span style={{ marginRight: '15px', color: '#cbd5e1', fontSize: '13px' }}>HOUSEHOLD_MEMBER: <span style={{color: '#10b981'}}>{activeOperator.toUpperCase()}</span></span>
                    <button onClick={handleDisconnect} style={ds.disconnectBtn}>[DISCONNECT_SESSION]</button>
                </div>
            </header>

            {/* Critical Expiry/Spoilage Warning Intercept Strip */}
            {metrics.expiryAlerts.map(alert => (
                <div key={alert._id} style={ds.expiryStrip}>
                    ⚠️ [SPOILAGE_WARNING]: Lot item index [**{alert.name.toUpperCase()}**] is hitting expiration limits: only {alert.remainingDays} days left! Status: {alert.status}
                </div>
            ))}

            {/* Real-Time Metrics Summary Blocks */}
            <div style={ds.summaryGrid}>
                <div style={{ ...ds.sumCard, borderLeft: '4px solid #10b981' }}>
                    <div style={ds.sumTitle}>TOTAL_PANTRY_ITEMS</div>
                    <div style={ds.sumVal}>{metrics.totals.totalVolumeCount}</div>
                </div>
                <div style={{ ...ds.sumCard, borderLeft: '4px solid #f59e0b' }}>
                    <div style={ds.sumTitle}>LOW_STOCK_DEFICITS</div>
                    <div style={{ ...ds.sumVal, color: '#f59e0b' }}>{metrics.totals.lowStockAlertCount}</div>
                </div>
                <div style={{ ...ds.sumCard, borderLeft: '4px solid #ef4444' }}>
                    <div style={ds.sumTitle}>NEAR_EXPIRY_WARNINGS</div>
                    <div style={{ ...ds.sumVal, color: '#ef4444' }}>{metrics.totals.expiredItemsCount}</div>
                </div>
            </div>

            {/* Ingestion & Automated Restock Interface Row */}
            <div style={ds.splitLayout}>
                <div style={ds.layoutCol}>
                    {/* Item Input Form Box */}
                    <div style={ds.pnl}>
                        <div style={ds.pnlHead}>[01] INGEST_NEW_PANTRY_LOT</div>
                        <form onSubmit={handleIngestionSubmit} style={ds.formElement}>
                            <input type="text" placeholder="ITEM_NAME (e.g. Fresh Eggs)" required value={name} onChange={e => setName(e.target.value)} style={ds.inputBox} />
                            <select value={category} onChange={e => setCategory(e.target.value)} style={ds.inputBox}>
                                <option value="Dairy">Dairy</option>
                                <option value="Produce">Produce</option>
                                <option value="Bakery">Bakery</option>
                                <option value="Pantry">Pantry</option>
                                <option value="Meat">Meat</option>
                                <option value="Grains">Grains</option>
                                <option value="Misc">Misc</option>
                            </select>
                            <div style={{display:'flex', gap: '10px'}}>
                                <input type="number" placeholder="QTY" required value={quantity} onChange={e => setQuantity(e.target.value)} style={{...ds.inputBox, flex: 1}} />
                                <input type="text" placeholder="UNIT (e.g. Liters, Pcs)" required value={unit} onChange={e => setUnit(e.target.value)} style={{...ds.inputBox, flex: 1}} />
                            </div>
                            <input type="number" placeholder="MINIMUM_STOCK_THRESHOLD" required value={minStockThreshold} onChange={e => setMinStockThreshold(e.target.value)} style={ds.inputBox} />
                            <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} style={ds.inputBox} />
                            <button type="submit" style={ds.submitBtn}>COMMIT_LOT_TO_INVENTORY</button>
                        </form>
                    </div>

                    {/* Auto-Compiled Missing Item Shopping List Output */}
                    <div style={ds.pnl}>
                        <div style={ds.pnlHead}>[02] AUTO_GENERATED_RESTOCK_SHOPPING_LIST</div>
                        <div style={{ padding: '15px' }}>
                            {metrics.shoppingList.length === 0 ? (
                                <p style={{color: '#64748b', fontSize: '12px', margin: 0}}>// ALL MATERIAL CORES ARE RUNNING STABLE LEVELS //</p>
                            ) : (
                                metrics.shoppingList.map(item => (
                                    <div key={item._id} style={ds.shoppingItemRow}>
                                        <span style={{color: '#fff', fontWeight: 'bold'}}>&gt; {item.name.toUpperCase()}</span>
                                        <span style={{color: '#f59e0b', fontSize: '11px'}}>DEFICIT: {item.currentStock} remaining (Threshold: {item.targetThreshold} {item.unit})</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Data Charts Section */}
                <div style={ds.layoutCol}>
                    <div style={{ ...ds.pnl, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={ds.pnlHead}>[03] CATALYZED_VOLUME_DISTRIBUTION_CHART</div>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                            <div style={{ maxWidth: '210px', width: '100%' }}><Pie data={piePayload} /></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Central Pantry Stream Catalog Data View Sheet */}
            <div style={ds.pnl}>
                <div style={{...ds.pnlHead, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px'}}>
                    <span>[04] PANTRY_STOCKS_REAL_TIME_STREAM</span>
                    <div style={{display: 'flex', gap: '10px'}}>
                        <input type="text" placeholder="FILTER_BY_NAME_STRING..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={ds.filterBox} />
                        <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} style={ds.filterBox}>
                            <option value="ALL">ALL_CATEGORIES</option>
                            <option value="Dairy">Dairy</option>
                            <option value="Produce">Produce</option>
                            <option value="Bakery">Bakery</option>
                            <option value="Pantry">Pantry</option>
                            <option value="Meat">Meat</option>
                            <option value="Grains">Grains</option>
                            <option value="Misc">Misc</option>
                        </select>
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={ds.dataGrid}>
                        <thead>
                            <tr style={{ backgroundColor: '#0f172a' }}>
                                <th style={ds.thItem}>PANTRY_ITEM_INDEX</th>
                                <th style={ds.thItem}>CATEGORY_BLUEPRINT</th>
                                <th style={ds.thItem}>CURRENT_LEVEL</th>
                                <th style={ds.thItem}>SPOILAGE_TIMESTAMP</th>
                                <th style={ds.thItem}>LOT_QUANTITY_ADJUSTMENTS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleItems.length === 0 ? (
                                <tr><td colSpan="5" style={{ ...ds.tdItem, textAlign: 'center', color: '#64748b', padding: '30px' }}>// DATA QUERY RETURNED AN EMPTY MATRIX //</td></tr>
                            ) : (
                                visibleItems.map(item => (
                                    <tr key={item._id} style={{ borderBottom: '1px solid #1e293b' }}>
                                        <td style={{ ...ds.tdItem, color: '#fff', fontWeight: 'bold' }}>{item.name}</td>
                                        <td style={ds.tdItem}><span style={ds.categoryLabel}>{item.category.toUpperCase()}</span></td>
                                        <td style={{ ...ds.tdItem, color: item.quantity <= item.minStockThreshold ? '#ef4444' : '#10b981', fontWeight: 'bold' }}>{item.quantity} {item.unit}</td>
                                        <td style={ds.tdItem}>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'STABLE_SHELF'}</td>
                                        <td style={ds.tdItem}>
                                            <button onClick={() => modifyQuantityDelta(item._id, item.quantity, 1)} style={{ ...ds.actionControlBtn, borderColor: '#10b981', color: '#10b981' }}>+ STOCK</button>
                                            <button onClick={() => modifyQuantityDelta(item._id, item.quantity, -1)} style={{ ...ds.actionControlBtn, borderColor: '#f59e0b', color: '#f59e0b' }}>- USE</button>
                                            <button onClick={() => purgeCatalogRow(item._id)} style={{ ...ds.actionControlBtn, borderColor: '#ef4444', color: '#ef4444' }}>PURGE_LOT</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

const ds = {
    wrapper: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'monospace', backgroundColor: '#0b0f19', minHeight: '100vh', color: '#cbd5e1' },
    navBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '20px', borderBottom: '1px dashed #334155', marginBottom: '25px' },
    disconnectBtn: { padding: '6px 12px', border: '1px solid #ef4444', backgroundColor: 'rgba(239,64,64,0.1)', color: '#f87171', cursor: 'pointer', fontSize: '11px', fontFamily: 'monospace' },
    expiryStrip: { backgroundColor: 'rgba(239,68,68,0.06)', border: '1px dashed #ef4444', color: '#f87171', padding: '12px 18px', fontSize: '12px', marginBottom: '20px' },
    summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '25px' },
    sumCard: { backgroundColor: '#111827', padding: '20px', border: '1px solid #1e293b' },
    sumTitle: { fontSize: '11px', color: '#64748b', marginBottom: '6px', letterSpacing: '0.5px' },
    sumVal: { fontSize: '26px', fontWeight: 'bold', color: '#10b981' },
    splitLayout: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '25px', marginBottom: '25px' },
    layoutCol: { display: 'flex', flexDirection: 'column', gap: '20px' },
    pnl: { backgroundColor: '#111827', border: '1px solid #1e293b' },
    pnlHead: { backgroundColor: '#0f172a', padding: '12px 20px', fontSize: '13px', color: '#fff', fontWeight: 'bold', borderBottom: '1px solid #1e293b' },
    formElement: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '20px' },
    inputBox: { padding: '11px', border: '1px solid #334155', backgroundColor: '#070a13', color: '#10b981', fontSize: '13px', fontFamily: 'monospace', outline: 'none' },
    submitBtn: { padding: '12px', border: '1px solid #10b981', backgroundColor: 'rgba(16,185,129,0.1)', color: '#34d399', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', fontFamily: 'monospace' },
    shoppingItemRow: { display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #1e293b', fontSize: '12px' },
    filterBox: { padding: '6px 10px', border: '1px solid #334155', backgroundColor: '#070a13', color: '#34d399', fontSize: '12px', fontFamily: 'monospace', outline: 'none' },
    dataGrid: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    thItem: { padding: '12px 20px', borderBottom: '1px solid #1e293b', fontSize: '11px', color: '#64748b' },
    tdItem: { padding: '12px 20px', fontSize: '13px', backgroundColor: '#111827', verticalAlign: 'middle' },
    categoryLabel: { backgroundColor: '#1e293b', color: '#34d399', padding: '3px 8px', fontSize: '11px', border: '1px solid #334155' },
    actionControlBtn: { padding: '4px 10px', backgroundColor: 'transparent', border: '1px solid', cursor: 'pointer', fontSize: '11px', fontFamily: 'monospace', marginRight: '5px' }
};

export default Dashboard;