import { useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
export default function Messages() {
  const [message,setMessage] = useState('')
  const [sent,setSent] = useState([])
  return <section className="section-wrap page-section"><div className="page-intro"><div className="eyebrow">COLLECTOR TO COLLECTOR</div><h1>Good finds start <em>with a hello.</em></h1><p>Ask a question, request more photos or make an offer.</p></div><div className="message-placeholder"><MessageCircle size={30}/><h2>Your conversations</h2><p>Sign in and open a product conversation to start messaging. Socket.IO server foundations are included; authenticated conversation persistence is a next-step integration.</p><div className="demo-chat">{sent.map((m,i)=><div className="chat-bubble" key={i}>{m}</div>)}</div><form onSubmit={e=>{e.preventDefault();if(message.trim()){setSent([...sent,message.trim()]);setMessage('')}}} className="message-compose"><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write a demo message..."/><button className="button button-primary" aria-label="Send"><Send size={16}/></button></form></div></section>
}
