import React, { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function App() {
  const [address, setAddress] = useState('')
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState(null)
  const [verifyAddress, setVerifyAddress] = useState('')

  const submitKYC = async () => {
    if (!address || !file) return alert('Address and file required')
    const form = new FormData()
    form.append('address', address)
    form.append('file', file)
    const { data } = await axios.post(`${API}/api/kyc/submit`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    alert('Submitted to IPFS: ' + data.kycHash)
  }

  const getStatus = async () => {
    if (!address) return alert('Enter address to check')
    const { data } = await axios.get(`${API}/api/kyc/${address}`)
    setStatus(data)
  }

  const verify = async () => {
    if (!verifyAddress) return alert('Enter customer address to verify')
    const { data } = await axios.post(`${API}/api/kyc/verify`, { customer: verifyAddress })
    alert('Verified. Tx: ' + data.txHash)
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Blockchain KYC — Demo</h1>

      <section style={{ padding: 16, border: '1px solid #eee', borderRadius: 12, marginBottom: 24 }}>
        <h2>1) Submit KYC (Customer)</h2>
        <input placeholder="Your EVM address" value={address} onChange={(e)=>setAddress(e.target.value)} style={{ width: '100%', padding: 8 }}/>
        <input type="file" onChange={(e)=>setFile(e.target.files[0])} style={{ marginTop: 12 }}/>
        <button onClick={submitKYC} style={{ display:'block', marginTop:12, padding:'8px 12px' }}>Submit</button>
      </section>

      <section style={{ padding: 16, border: '1px solid #eee', borderRadius: 12, marginBottom: 24 }}>
        <h2>2) Check Status</h2>
        <button onClick={getStatus} style={{ padding:'8px 12px' }}>Fetch</button>
        {status && (
          <div style={{ marginTop: 12 }}>
            <div><b>Address:</b> {status.address}</div>
            <div><b>IPFS CID:</b> {status.hash}</div>
            <div><b>Verified:</b> {status.verified ? 'Yes' : 'No'}</div>
          </div>
        )}
      </section>

      <section style={{ padding: 16, border: '1px solid #eee', borderRadius: 12 }}>
        <h2>3) Verify (Admin)</h2>
        <input placeholder="Customer address" value={verifyAddress} onChange={(e)=>setVerifyAddress(e.target.value)} style={{ width: '100%', padding: 8 }}/>
        <button onClick={verify} style={{ display:'block', marginTop:12, padding:'8px 12px' }}>Verify KYC</button>
        <p style={{ fontSize: 12, color: '#666' }}>Uses the backend wallet (PRIVATE_KEY) as admin.</p>
      </section>
    </div>
  )
}
